const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const validation = require('../middleware/validation');

// Customer endpoints
router.post('/', authenticateToken, validation.booking, bookingController.createBooking);
router.get('/history', authenticateToken, bookingController.getUserBookings);
router.put('/:id/check-in', authenticateToken, bookingController.onlineCheckIn);
router.put('/:id/check-out', authenticateToken, bookingController.onlineCheckOut);

// Staff / Receptionist / Manager / Admin endpoints
router.get('/all', authenticateToken, authorizeRoles('admin', 'manager', 'receptionist'), bookingController.getAllBookings);
router.put('/:id/status', authenticateToken, authorizeRoles('admin', 'manager', 'receptionist'), bookingController.updateBookingStatus);
router.get('/verify/:token', authenticateToken, authorizeRoles('admin', 'manager', 'receptionist'), bookingController.verifyQRCode);

module.exports = router;
