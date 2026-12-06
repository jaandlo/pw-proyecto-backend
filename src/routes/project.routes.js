const express = require('express');
const router = express.Router();
const projectController = require('../controllers/project.controller');
const ROLES = require('../utils/constants');
const { authenticateToken, checkRole } = require('../middleware/auth.middleware');

const admin = [authenticateToken, checkRole([ROLES.ADMIN])];
const anyRole = [authenticateToken, checkRole([ROLES.ADMIN, ROLES.USER])];

// CRUD de proyectos (prefijo /api/v1/projects)
router.post('/create', admin, projectController.createProject);
router.put('/update/:id', admin, projectController.updateProject);
router.delete('/delete/:id', admin, projectController.deleteProject);

// Asignación de usuarios (antes de '/:id' para evitar conflictos)
router.post('/associate', admin, projectController.assignUsersToProject);
router.delete('/disassociate', admin, projectController.removeUserFromProject);

router.get('/', anyRole, projectController.getAllProjects);
router.get('/:id', anyRole, projectController.getProjectById);

module.exports = router;
