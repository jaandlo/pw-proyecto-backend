const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticateToken, checkRole } = require('../middleware/auth.middleware');
const ROLES = require('../utils/constants');

const admin = [authenticateToken, checkRole([ROLES.ADMIN])];

// Endpoint público para la creación del primer usuario
router.post('/create', userController.createUser);

// Endpoints protegidos (solo administrador)
router.get('/', admin, userController.getAllUsersByAdministradorId);
router.get('/rol/:id', admin, userController.getAllUsersByRolId);
router.put('/update/:id', admin, userController.updateUser);
router.delete('/delete/:id', admin, userController.deleteUser);

module.exports = router;
