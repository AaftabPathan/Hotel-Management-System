const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const validation = require('../middleware/validation');

// Public endpoints
router.get('/', roomController.getRooms);
router.get('/types', roomController.getRoomTypes);
router.get('/search', roomController.searchAvailableRooms);

// Manager/Admin only - add categories
router.post('/types', authenticateToken, authorizeRoles('admin', 'manager'), roomController.addRoomType);

// Manager/Admin only - add / delete room units
router.post('/', authenticateToken, authorizeRoles('admin', 'manager'), validation.room, roomController.addRoom);
router.delete('/:id', authenticateToken, authorizeRoles('admin', 'manager'), roomController.deleteRoom);

// Staff / Manager / Admin - update status
router.put('/:id', authenticateToken, authorizeRoles('admin', 'manager', 'receptionist'), validation.room, roomController.updateRoom);

module.exports = router;
