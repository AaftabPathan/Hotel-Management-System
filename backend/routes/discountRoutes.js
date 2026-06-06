const express = require('express');
const router = express.Router();
const discountController = require('../controllers/discountController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.use(authenticateToken);

// Create coupon (Admin/Manager)
router.post('/', authorizeRoles('admin', 'manager'), discountController.createCoupon);

// Toggle status (Admin/Manager)
router.put('/:id/status', authorizeRoles('admin', 'manager'), discountController.toggleCouponStatus);

// List coupons (Staff, Manager, Admin)
router.get('/', authorizeRoles('admin', 'manager', 'receptionist'), discountController.getCoupons);

// Validate coupon (Any logged in user can validate during checkout)
router.post('/validate', discountController.validateCoupon);

module.exports = router;
