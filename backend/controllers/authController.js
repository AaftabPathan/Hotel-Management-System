const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkeyforhotelmanagementsystem12345!';
const JWT_EXPIRE = process.env.JWT_EXPIRE || '24h';

// Register Customer
async function register(req, res, next) {
  const { username, email, password, first_name, last_name, phone, address } = req.body;
  try {
    // Check if username/email already exists
    const existingUsers = await db.query(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'Username or email already exists.' });
    }

    // Hash Password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Insert into users (role defaults to customer)
    const userResult = await db.query(
      'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, "customer")',
      [username, email, passwordHash]
    );
    const userId = userResult.insertId;

    // Insert into customers
    await db.query(
      'INSERT INTO customers (user_id, first_name, last_name, phone, address) VALUES (?, ?, ?, ?, ?)',
      [userId, first_name, last_name, phone || null, address || null]
    );

    res.status(201).json({
      message: 'User registered successfully!',
      userId
    });
  } catch (err) {
    next(err);
  }
}

// User Login (Works for all roles)
async function login(req, res, next) {
  const { username, password } = req.body;
  try {
    const users = await db.query(
      'SELECT * FROM users WHERE username = ? OR email = ?',
      [username, username]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const user = users[0];
    if (user.status !== 'active') {
      return res.status(403).json({ message: 'Account is deactivated.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    // Retrieve profile details based on role
    let profile = null;
    if (user.role === 'customer') {
      const customers = await db.query('SELECT * FROM customers WHERE user_id = ?', [user.id]);
      profile = customers[0] || null;
    } else {
      const staffMembers = await db.query('SELECT * FROM staff WHERE user_id = ?', [user.id]);
      profile = staffMembers[0] || null;
    }

    // Sign Token
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRE }
    );

    res.json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        profile
      }
    });
  } catch (err) {
    next(err);
  }
}

// Get Logged In User Profile
async function getProfile(req, res, next) {
  try {
    const user = await db.query(
      'SELECT id, username, email, role, status, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (user.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    let profile = null;
    if (user[0].role === 'customer') {
      const customers = await db.query('SELECT * FROM customers WHERE user_id = ?', [req.user.id]);
      profile = customers[0];
    } else {
      const staffMembers = await db.query('SELECT * FROM staff WHERE user_id = ?', [req.user.id]);
      profile = staffMembers[0];
    }

    res.json({
      user: user[0],
      profile
    });
  } catch (err) {
    next(err);
  }
}

// Update Profile Details
async function updateProfile(req, res, next) {
  const { first_name, last_name, phone, address } = req.body;
  try {
    const users = await db.query('SELECT role FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const role = users[0].role;
    if (role === 'customer') {
      await db.query(
        'UPDATE customers SET first_name = ?, last_name = ?, phone = ?, address = ? WHERE user_id = ?',
        [first_name, last_name, phone, address, req.user.id]
      );
    } else {
      await db.query(
        'UPDATE staff SET first_name = ?, last_name = ?, phone = ? WHERE user_id = ?',
        [first_name, last_name, phone, req.user.id]
      );
    }

    res.json({ message: 'Profile updated successfully!' });
  } catch (err) {
    next(err);
  }
}

// Forgot Password Request
async function forgotPassword(req, res, next) {
  const { email } = req.body;
  try {
    const users = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'No user registered with this email address.' });
    }

    // Generate numeric reset token
    const token = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit code
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + 15); // Valid for 15 mins

    await db.query(
      'UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE email = ?',
      [token, expiry, email]
    );

    // In production, send email. Here, return token in response for quick testing.
    res.json({
      message: 'Reset code generated. Code sent to email.',
      resetToken: token // Exposed for local dev testing
    });
  } catch (err) {
    next(err);
  }
}

// Reset Password
async function resetPassword(req, res, next) {
  const { email, resetToken, newPassword } = req.body;
  try {
    const users = await db.query(
      'SELECT id, reset_token_expiry FROM users WHERE email = ? AND reset_token = ?',
      [email, resetToken]
    );

    if (users.length === 0) {
      return res.status(400).json({ message: 'Invalid email or reset code.' });
    }

    const user = users[0];
    if (new Date(user.reset_token_expiry) < new Date()) {
      return res.status(400).json({ message: 'Reset code has expired.' });
    }

    // Hash and update
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await db.query(
      'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?',
      [passwordHash, user.id]
    );

    res.json({ message: 'Password has been reset successfully!' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  forgotPassword,
  resetPassword
};
