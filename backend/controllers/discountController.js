const db = require('../config/db');

// Create a new coupon (Admin/Manager)
async function createCoupon(req, res, next) {
  const { code, discount_type, discount_value, min_booking_amount, max_discount, expiry_date } = req.body;
  try {
    const existing = await db.query('SELECT id FROM coupons WHERE code = ?', [code]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Coupon code already exists.' });
    }

    const result = await db.query(
      `INSERT INTO coupons (code, discount_type, discount_value, min_booking_amount, max_discount, expiry_date, status)
       VALUES (?, ?, ?, ?, ?, ?, 'active')`,
      [code, discount_type, discount_value, min_booking_amount || 0.00, max_discount || null, expiry_date]
    );

    res.status(201).json({ message: 'Coupon created successfully!', couponId: result.insertId });
  } catch (err) {
    next(err);
  }
}

// Get all coupons
async function getCoupons(req, res, next) {
  try {
    const coupons = await db.query('SELECT * FROM coupons ORDER BY expiry_date DESC');
    res.json(coupons);
  } catch (err) {
    next(err);
  }
}

// Validate coupon during room checkout
async function validateCoupon(req, res, next) {
  const { code, total_amount } = req.body;
  if (!code || !total_amount) {
    return res.status(400).json({ message: 'Coupon code and total amount are required.' });
  }

  try {
    const coupons = await db.query(
      `SELECT * FROM coupons 
       WHERE code = ? 
       AND status = 'active' 
       AND expiry_date >= CURDATE()`,
      [code]
    );

    if (coupons.length === 0) {
      return res.status(404).json({ isValid: false, message: 'Invalid, deactivated, or expired coupon code.' });
    }

    const coupon = coupons[0];
    if (parseFloat(total_amount) < parseFloat(coupon.min_booking_amount)) {
      return res.status(400).json({
        isValid: false,
        message: `This coupon requires a minimum booking amount of $${coupon.min_booking_amount}.`
      });
    }

    let discountApplied = 0.00;
    if (coupon.discount_type === 'percentage') {
      discountApplied = (parseFloat(total_amount) * parseFloat(coupon.discount_value)) / 100;
      if (coupon.max_discount && discountApplied > parseFloat(coupon.max_discount)) {
        discountApplied = parseFloat(coupon.max_discount);
      }
    } else {
      discountApplied = parseFloat(coupon.discount_value);
    }

    res.json({
      isValid: true,
      message: 'Coupon code applied successfully!',
      discount: parseFloat(discountApplied.toFixed(2)),
      finalPrice: parseFloat((total_amount - discountApplied).toFixed(2))
    });
  } catch (err) {
    next(err);
  }
}

// Deactivate coupon
async function toggleCouponStatus(req, res, next) {
  const { id } = req.params;
  const { status } = req.body; // active, inactive
  try {
    const coupon = await db.query('SELECT id FROM coupons WHERE id = ?', [id]);
    if (coupon.length === 0) {
      return res.status(404).json({ message: 'Coupon not found.' });
    }

    await db.query('UPDATE coupons SET status = ? WHERE id = ?', [status, id]);
    res.json({ message: `Coupon is now ${status}.` });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createCoupon,
  getCoupons,
  validateCoupon,
  toggleCouponStatus
};
