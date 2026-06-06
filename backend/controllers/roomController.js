const db = require('../config/db');

// Add new room type category
async function addRoomType(req, res, next) {
  const { name, base_price, capacity, description, amenities, images } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO room_types (name, base_price, capacity, description, amenities, images) VALUES (?, ?, ?, ?, ?, ?)',
      [name, base_price, capacity, description, amenities, images]
    );
    res.status(201).json({ message: 'Room type added successfully!', roomTypeId: result.insertId });
  } catch (err) {
    next(err);
  }
}

// Get all room types
async function getRoomTypes(req, res, next) {
  try {
    const types = await db.query('SELECT * FROM room_types');
    res.json(types);
  } catch (err) {
    next(err);
  }
}

// Add a single room unit
async function addRoom(req, res, next) {
  const { room_number, room_type_id, status } = req.body;
  try {
    // Check if room number already exists
    const existing = await db.query('SELECT id FROM rooms WHERE room_number = ?', [room_number]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Room number already exists.' });
    }

    const result = await db.query(
      'INSERT INTO rooms (room_number, room_type_id, status) VALUES (?, ?, ?)',
      [room_number, room_type_id, status || 'Available']
    );
    res.status(201).json({ message: 'Room added successfully!', roomId: result.insertId });
  } catch (err) {
    next(err);
  }
}

// Update room details or status
async function updateRoom(req, res, next) {
  const { id } = req.params;
  const { room_number, room_type_id, status } = req.body;
  try {
    // Check if room exists
    const room = await db.query('SELECT id FROM rooms WHERE id = ?', [id]);
    if (room.length === 0) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    await db.query(
      'UPDATE rooms SET room_number = ?, room_type_id = ?, status = ? WHERE id = ?',
      [room_number, room_type_id, status, id]
    );
    res.json({ message: 'Room updated successfully!' });
  } catch (err) {
    next(err);
  }
}

// Delete room unit
async function deleteRoom(req, res, next) {
  const { id } = req.params;
  try {
    const room = await db.query('SELECT id FROM rooms WHERE id = ?', [id]);
    if (room.length === 0) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    // Check if there are active bookings
    const activeBookings = await db.query(
      "SELECT id FROM bookings WHERE room_id = ? AND status IN ('Pending', 'Confirmed', 'CheckedIn')",
      [id]
    );
    if (activeBookings.length > 0) {
      return res.status(400).json({ message: 'Cannot delete room with active or pending bookings.' });
    }

    await db.query('DELETE FROM rooms WHERE id = ?', [id]);
    res.json({ message: 'Room deleted successfully!' });
  } catch (err) {
    next(err);
  }
}

// Get all rooms list with details and filtering
async function getRooms(req, res, next) {
  const { status, room_type_id } = req.query;
  try {
    let sql = `
      SELECT r.id, r.room_number, r.status, rt.name as room_type, rt.base_price, rt.capacity, rt.amenities, rt.id as room_type_id
      FROM rooms r
      JOIN room_types rt ON r.room_type_id = rt.id
    `;
    const params = [];

    if (status || room_type_id) {
      sql += ' WHERE ';
      const conditions = [];
      if (status) {
        conditions.push('r.status = ?');
        params.push(status);
      }
      if (room_type_id) {
        conditions.push('r.room_type_id = ?');
        params.push(room_type_id);
      }
      sql += conditions.join(' AND ');
    }

    sql += ' ORDER BY r.room_number ASC';

    const rooms = await db.query(sql, params);
    res.json(rooms);
  } catch (err) {
    next(err);
  }
}

// Search for available rooms given dates and capacity requirements
async function searchAvailableRooms(req, res, next) {
  const { check_in, check_out, capacity } = req.query;

  if (!check_in || !check_out) {
    return res.status(400).json({ message: 'Check-in and check-out dates are required.' });
  }

  try {
    let sql = `
      SELECT r.id, r.room_number, r.status, rt.name as room_type, rt.base_price, rt.capacity, rt.amenities, rt.description, rt.images, rt.id as room_type_id
      FROM rooms r
      JOIN room_types rt ON r.room_type_id = rt.id
      WHERE r.status != 'Maintenance'
      AND r.id NOT IN (
        SELECT room_id 
        FROM bookings 
        WHERE status NOT IN ('Cancelled', 'CheckedOut')
        AND (
          (check_in_date < ? AND check_out_date > ?)
        )
      )
    `;
    const params = [check_out, check_in];

    if (capacity) {
      sql += ' AND rt.capacity >= ?';
      params.push(parseInt(capacity));
    }

    sql += ' ORDER BY rt.base_price ASC';

    const availableRooms = await db.query(sql, params);
    res.json(availableRooms);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  addRoomType,
  getRoomTypes,
  addRoom,
  updateRoom,
  deleteRoom,
  getRooms,
  searchAvailableRooms
};
