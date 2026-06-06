const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// All staff operations require Admin or Manager level access
router.use(authenticateToken);
router.use(authorizeRoles('admin', 'manager'));

router.post('/', staffController.addStaff);
router.put('/:id', staffController.updateStaff);
router.get('/', staffController.getStaff);
router.delete('/:id', staffController.deleteStaff);

module.exports = router;
