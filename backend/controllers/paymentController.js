const db = require('../config/db');

// Record a payment and confirm booking
async function recordPayment(req, res, next) {
  const { booking_id, amount, payment_method } = req.body;
  try {
    // 1. Fetch booking status and pricing
    const bookings = await db.query('SELECT * FROM bookings WHERE id = ?', [booking_id]);
    if (bookings.length === 0) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    const booking = bookings[0];

    // 2. Generate random Transaction ID
    const transactionId = 'TXN_' + Math.floor(100000000 + Math.random() * 900000000).toString();

    // 3. Record in payments table
    const paymentResult = await db.query(
      'INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_id) VALUES (?, ?, ?, "Completed", ?)',
      [booking_id, amount, payment_method, transactionId]
    );
    const paymentId = paymentResult.insertId;

    // 4. Update Booking status to 'Confirmed'
    await db.query('UPDATE bookings SET status = "Confirmed" WHERE id = ?', [booking_id]);

    // 5. Generate Invoice
    const invoiceNumber = 'INV-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    const issueDate = new Date().toISOString().split('T')[0];

    await db.query(
      'INSERT INTO invoices (booking_id, payment_id, invoice_number, issue_date, amount, status) VALUES (?, ?, ?, ?, ?, "Paid")',
      [booking_id, paymentId, invoiceNumber, issueDate, amount]
    );

    // Get customer email to notify
    const customers = await db.query(
      'SELECT c.user_id, u.email FROM customers c JOIN users u ON c.user_id = u.id WHERE c.id = ?',
      [booking.customer_id]
    );
    if (customers.length > 0) {
      await db.query(
        'INSERT INTO notifications (user_id, title, message) VALUES (?, "Payment Received", ?)',
        [customers[0].user_id, `Payment of $${amount} was received for Invoice ${invoiceNumber}. Booking is confirmed.`]
      );
    }

    res.status(201).json({
      message: 'Payment processed and invoice generated.',
      transactionId,
      invoiceNumber,
      amount
    });
  } catch (err) {
    next(err);
  }
}

// Get Payment History
async function getPaymentHistory(req, res, next) {
  try {
    // If client is customer, return only their payment history
    const users = await db.query('SELECT role, id FROM users WHERE id = ?', [req.user.id]);
    const user = users[0];

    let sql = `
      SELECT p.*, b.check_in_date, b.check_out_date, r.room_number, c.first_name, c.last_name
      FROM payments p
      JOIN bookings b ON p.booking_id = b.id
      JOIN rooms r ON b.room_id = r.id
      JOIN customers c ON b.customer_id = c.id
    `;
    const params = [];

    if (user.role === 'customer') {
      sql += ' WHERE c.user_id = ?';
      params.push(req.user.id);
    }

    sql += ' ORDER BY p.payment_date DESC';

    const payments = await db.query(sql, params);
    res.json(payments);
  } catch (err) {
    next(err);
  }
}

// Get Invoice Details for Booking
async function getInvoice(req, res, next) {
  const { booking_id } = req.params;
  try {
    const invoices = await db.query(
      `SELECT i.*, p.payment_method, p.transaction_id, b.check_in_date, b.check_out_date, b.total_price, b.discount_applied,
              r.room_number, rt.name as room_type, rt.base_price, c.first_name, c.last_name, c.phone, c.address
       FROM invoices i
       JOIN bookings b ON i.booking_id = b.id
       JOIN rooms r ON b.room_id = r.id
       JOIN room_types rt ON r.room_type_id = rt.id
       JOIN customers c ON b.customer_id = c.id
       LEFT JOIN payments p ON i.payment_id = p.id
       WHERE i.booking_id = ?`,
      [booking_id]
    );

    if (invoices.length === 0) {
      return res.status(404).json({ message: 'Invoice not found for this booking.' });
    }

    res.json(invoices[0]);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  recordPayment,
  getPaymentHistory,
  getInvoice
};
