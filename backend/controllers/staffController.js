const db = require('../config/db');
const bcrypt = require('bcryptjs');

// Add new staff member (creates user login automatically)
async function addStaff(req, res, next) {
  const { username, email, password, first_name, last_name, role, shift_start, shift_end } = req.body;
  try {
    // Check if username/email already exists
    const existing = await db.query('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Username or email already exists.' });
    }

    // Hash Password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password || 'staff123', salt); // Default password

    // Insert into Users (Map staff roles to customer or manager level users in auth)
    // For convenience: admin & manager roles are created. Receptionist & Housekeeper are created.
    let systemRole = 'customer';
    if (role === 'manager') systemRole = 'manager';
    else if (role === 'receptionist') systemRole = 'receptionist';

    const userResult = await db.query(
      'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [username, email, passwordHash, systemRole]
    );
    const userId = userResult.insertId;

    // Insert into Staff
    const result = await db.query(
      'INSERT INTO staff (user_id, first_name, last_name, role, shift_start, shift_end) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, first_name, last_name, role, shift_start || null, shift_end || null]
    );

    res.status(201).json({ message: 'Staff member added successfully!', staffId: result.insertId });
  } catch (err) {
    next(err);
  }
}

// Update staff member
async function updateStaff(req, res, next) {
  const { id } = req.params;
  const { first_name, last_name, role, shift_start, shift_end, status } = req.body;
  try {
    const staff = await db.query('SELECT * FROM staff WHERE id = ?', [id]);
    if (staff.length === 0) {
      return res.status(404).json({ message: 'Staff member not found.' });
    }

    await db.query(
      'UPDATE staff SET first_name = ?, last_name = ?, role = ?, shift_start = ?, shift_end = ?, status = ? WHERE id = ?',
      [first_name, last_name, role, shift_start, shift_end, status, id]
    );

    // Sync status back to user table
    const targetStaff = staff[0];
    await db.query('UPDATE users SET status = ? WHERE id = ?', [status, targetStaff.user_id]);

    res.json({ message: 'Staff member updated successfully!' });
  } catch (err) {
    next(err);
  }
}

// List all staff members
async function getStaff(req, res, next) {
  const { role } = req.query;
  try {
    let sql = 'SELECT s.*, u.username, u.email FROM staff s JOIN users u ON s.user_id = u.id';
    const params = [];

    if (role) {
      sql += ' WHERE s.role = ?';
      params.push(role);
    }

    sql += ' ORDER BY s.id ASC';

    const staffList = await db.query(sql, params);
    res.json(staffList);
  } catch (err) {
    next(err);
  }
}

// Delete staff member
async function deleteStaff(req, res, next) {
  const { id } = req.params;
  try {
    const staff = await db.query('SELECT * FROM staff WHERE id = ?', [id]);
    if (staff.length === 0) {
      return res.status(404).json({ message: 'Staff member not found.' });
    }

    const target = staff[0];
    // Delete user (cascade deletes customer profile/staff profile)
    await db.query('DELETE FROM users WHERE id = ?', [target.user_id]);

    res.json({ message: 'Staff member deleted successfully!' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  addStaff,
  updateStaff,
  getStaff,
  deleteStaff
};
