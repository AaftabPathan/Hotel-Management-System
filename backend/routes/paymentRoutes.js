const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const validation = require('../middleware/validation');

// Authenticated users (customer sees theirs, admins see all)
router.post('/', authenticateToken, validation.payment, paymentController.recordPayment);
router.get('/history', authenticateToken, paymentController.getPaymentHistory);
router.get('/invoice/:booking_id', authenticateToken, paymentController.getInvoice);

module.exports = router;
