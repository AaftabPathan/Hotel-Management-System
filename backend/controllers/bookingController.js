const db = require('../config/db');

// Create a booking
async function createBooking(req, res, next) {
  const { room_id, check_in_date, check_out_date, coupon_code } = req.body;
  
  try {
    // 1. Get customer ID associated with user
    const customers = await db.query('SELECT id, loyalty_points FROM customers WHERE user_id = ?', [req.user.id]);
    if (customers.length === 0) {
      return res.status(400).json({ message: 'Customer profile not found. Complete your registration first.' });
    }
    const customer = customers[0];

    // 2. Verify Room exists and get details
    const rooms = await db.query(
      'SELECT r.id, r.status, rt.base_price FROM rooms r JOIN room_types rt ON r.room_type_id = rt.id WHERE r.id = ?',
      [room_id]
    );
    if (rooms.length === 0) {
      return res.status(404).json({ message: 'Room not found.' });
    }
    const room = rooms[0];

    // 3. Double check room availability for specified dates
    const overlaps = await db.query(
      `SELECT id FROM bookings 
       WHERE room_id = ? 
       AND status NOT IN ('Cancelled', 'CheckedOut')
       AND (check_in_date < ? AND check_out_date > ?)`,
      [room_id, check_out_date, check_in_date]
    );

    if (overlaps.length > 0) {
      return res.status(400).json({ message: 'Room is already booked for these dates.' });
    }

    // 4. Calculate total price based on dates
    const date1 = new Date(check_in_date);
    const date2 = new Date(check_out_date);
    const diffTime = Math.abs(date2 - date1);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    let totalPrice = diffDays * room.base_price;

    // 5. Apply coupon if provided
    let discountApplied = 0.00;
    let couponId = null;
    if (coupon_code) {
      const coupons = await db.query(
        'SELECT * FROM coupons WHERE code = ? AND status = "active" AND expiry_date >= CURDATE()',
        [coupon_code]
      );
      if (coupons.length > 0) {
        const coupon = coupons[0];
        if (totalPrice >= coupon.min_booking_amount) {
          couponId = coupon.id;
          if (coupon.discount_type === 'percentage') {
            discountApplied = (totalPrice * coupon.discount_value) / 100;
            if (coupon.max_discount && discountApplied > coupon.max_discount) {
              discountApplied = coupon.max_discount;
            }
          } else {
            discountApplied = coupon.discount_value;
          }
          totalPrice = totalPrice - discountApplied;
        }
      }
    }

    // 6. Generate QR Code token
    const qrToken = 'QR_' + Math.random().toString(36).substring(2, 15).toUpperCase();

    // 7. Insert booking
    const result = await db.query(
      `INSERT INTO bookings 
       (customer_id, room_id, check_in_date, check_out_date, status, total_price, coupon_id, discount_applied, qr_code_token) 
       VALUES (?, ?, ?, ?, 'Pending', ?, ?, ?, ?)`,
      [customer.id, room_id, check_in_date, check_out_date, totalPrice, couponId, discountApplied, qrToken]
    );

    const bookingId = result.insertId;

    // Create Notification
    await db.query(
      'INSERT INTO notifications (user_id, title, message) VALUES (?, "Booking Placed", ?)',
      [req.user.id, `Booking request for room check-in ${check_in_date} was received. Pending payment.`]
    );

    res.status(201).json({
      message: 'Booking created successfully!',
      bookingId,
      totalPrice,
      discountApplied,
      qrToken
    });
  } catch (err) {
    next(err);
  }
}

// Get Logged In User's Booking History
async function getUserBookings(req, res, next) {
  try {
    const bookings = await db.query(
      `SELECT b.*, r.room_number, rt.name as room_type, p.payment_status, p.transaction_id, p.payment_method
       FROM bookings b
       JOIN rooms r ON b.room_id = r.id
       JOIN room_types rt ON r.room_type_id = rt.id
       JOIN customers c ON b.customer_id = c.id
       LEFT JOIN payments p ON b.id = p.booking_id
       WHERE c.user_id = ?
       ORDER BY b.check_in_date DESC`,
      [req.user.id]
    );
    res.json(bookings);
  } catch (err) {
    next(err);
  }
}

// Get All Bookings (Admin/Staff)
async function getAllBookings(req, res, next) {
  const { status } = req.query;
  try {
    let sql = `
      SELECT b.*, r.room_number, rt.name as room_type, c.first_name, c.last_name, c.phone, p.payment_status
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      JOIN room_types rt ON r.room_type_id = rt.id
      JOIN customers c ON b.customer_id = c.id
      LEFT JOIN payments p ON b.id = p.booking_id
    `;
    const params = [];

    if (status) {
      sql += ' WHERE b.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY b.check_in_date DESC';

    const bookings = await db.query(sql, params);
    res.json(bookings);
  } catch (err) {
    next(err);
  }
}

// Update Booking Status (Cancel, Check-In, Check-Out)
async function updateBookingStatus(req, res, next) {
  const { id } = req.params;
  const { status } = req.body; // Confirmed, CheckedIn, CheckedOut, Cancelled

  try {
    // Get current booking and room information
    const bookings = await db.query('SELECT * FROM bookings WHERE id = ?', [id]);
    if (bookings.length === 0) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    const booking = bookings[0];

    await db.query('UPDATE bookings SET status = ? WHERE id = ?', [status, id]);

    // Handle consequences
    if (status === 'CheckedIn') {
      // Set room status to Occupied
      await db.query('UPDATE rooms SET status = "Occupied" WHERE id = ?', [booking.room_id]);
    } else if (status === 'CheckedOut') {
      // Set room status to Cleaning
      await db.query('UPDATE rooms SET status = "Cleaning" WHERE id = ?', [booking.room_id]);

      // Add to Housekeeping schedule automatically (1 hour from now)
      const scheduledTime = new Date();
      scheduledTime.setHours(scheduledTime.getHours() + 1);
      
      await db.query(
        'INSERT INTO housekeeping (room_id, cleaning_status, scheduled_time, notes) VALUES (?, "Dirty", ?, "Checkout cleaning required.")',
        [booking.room_id, scheduledTime]
      );

      // Award loyalty points (10% of total price)
      const points = Math.floor(booking.total_price * 0.1);
      await db.query(
        'UPDATE customers SET loyalty_points = loyalty_points + ? WHERE id = ?',
        [points, booking.customer_id]
      );
    } else if (status === 'Cancelled') {
      // Revert room status to Available
      await db.query('UPDATE rooms SET status = "Available" WHERE id = ?', [booking.room_id]);
    }

    // Send notifications to user
    const customers = await db.query('SELECT user_id FROM customers WHERE id = ?', [booking.customer_id]);
    if (customers.length > 0) {
      await db.query(
        'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
        [customers[0].user_id, `Booking Update`, `Your booking status has been updated to: ${status}.`]
      );
    }

    res.json({ message: `Booking status updated to ${status} successfully!` });
  } catch (err) {
    next(err);
  }
}

// Online Check-in
async function onlineCheckIn(req, res, next) {
  const { id } = req.params;
  try {
    const bookings = await db.query(
      `SELECT b.*, c.user_id FROM bookings b 
       JOIN customers c ON b.customer_id = c.id 
       WHERE b.id = ? AND c.user_id = ?`,
      [id, req.user.id]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ message: 'Booking not found or unauthorized.' });
    }

    await db.query("UPDATE bookings SET online_check_in = 'Completed' WHERE id = ?", [id]);
    res.json({ message: 'Online check-in completed. Show your QR Code at the reception to receive your key.' });
  } catch (err) {
    next(err);
  }
}

// Online Check-out
async function onlineCheckOut(req, res, next) {
  const { id } = req.params;
  try {
    const bookings = await db.query(
      `SELECT b.*, c.user_id FROM bookings b 
       JOIN customers c ON b.customer_id = c.id 
       WHERE b.id = ? AND c.user_id = ?`,
      [id, req.user.id]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ message: 'Booking not found or unauthorized.' });
    }

    await db.query("UPDATE bookings SET online_check_out = 'Completed' WHERE id = ?", [id]);
    res.json({ message: 'Online check-out completed. Please drop your key card in the express bin.' });
  } catch (err) {
    next(err);
  }
}

// Verify booking via QR code (Receptionist app helper)
async function verifyQRCode(req, res, next) {
  const { token } = req.params;
  try {
    const bookings = await db.query(
      `SELECT b.*, c.first_name, c.last_name, c.phone, r.room_number, rt.name as room_type
       FROM bookings b
       JOIN rooms r ON b.room_id = r.id
       JOIN room_types rt ON r.room_type_id = rt.id
       JOIN customers c ON b.customer_id = c.id
       WHERE b.qr_code_token = ?`,
      [token]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ isValid: false, message: 'Invalid or unrecognized QR token.' });
    }

    res.json({
      isValid: true,
      booking: bookings[0]
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createBooking,
  getUserBookings,
  getAllBookings,
  updateBookingStatus,
  onlineCheckIn,
  onlineCheckOut,
  verifyQRCode
};
