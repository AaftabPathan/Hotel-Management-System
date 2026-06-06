const express = require('express');
const router = express.Router();
const housekeepingController = require('../controllers/housekeepingController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.use(authenticateToken);

// All authenticated staff can get cleaning lists
router.get('/', authorizeRoles('admin', 'manager', 'receptionist', 'customer'), housekeepingController.getCleaningTasks);

// Assign tasks (Managers/Admins/Receptionists)
router.put('/:id/assign', authorizeRoles('admin', 'manager', 'receptionist'), housekeepingController.assignCleaningTask);

// Housekeepers (which login as customer users but are linked to staff) update task statuses
router.put('/:id/status', authorizeRoles('admin', 'manager', 'receptionist', 'customer'), housekeepingController.updateCleaningStatus);

// Managers / Admins submit inspections
router.put('/:id/inspect', authorizeRoles('admin', 'manager'), housekeepingController.submitInspectionReport);

module.exports = router;
