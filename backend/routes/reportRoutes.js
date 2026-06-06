const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Reports are restricted to managers and admins
router.use(authenticateToken);
router.use(authorizeRoles('admin', 'manager'));

router.get('/analytics', reportController.getDashboardAnalytics);
router.get('/trends', reportController.getBookingTrends);
router.get('/revenue', reportController.getRevenueReport);
router.get('/occupancy', reportController.getOccupancyReport);
router.get('/staff-performance', reportController.getStaffPerformance);

module.exports = router;
