const Project = require('../models/project.model');
const User = require('../models/user.model');
const UserProject = require('../models/userProject.model');
require('../models/associations');
const ROLES = require('../utils/constants');
const HttpError = require('../utils/httpError');

// Incluye los usuarios asignados (sin password ni datos de la tabla intermedia)
const includeUsers = {
    model: User,
    as: 'usuarios',
    attributes: { exclude: ['password'] },
    through: { attributes: [] }
};

const findProjectOrFail = async (id, options = {}) => {
    const project = await Project.findByPk(id, options);
    if (!project) {
        throw new HttpError(404, 'Proyecto no encontrado');
    }
    return project;
};

exports.createProject = async (data, adminId) => {
    const nombre = data.nombre?.trim();
    const descripcion = data.descripcion?.trim();
    if (!nombre || !descripcion) {
        throw new HttpError(400, 'El nombre y la descripción son obligatorios');
    }
    return Project.create({ nombre, descripcion, administrador_id: adminId });
};

// Administrador: todos los proyectos. Usuario: solo los que tiene asignados.
exports.getAllProjects = async (currentUser) => {
    if (currentUser.rol_id === ROLES.ADMIN) {
        return Project.findAll({ include: [includeUsers], order: [['id', 'DESC']] });
    }

    const assigned = await UserProject.findAll({
        where: { usuario_id: currentUser.id },
        attributes: ['proyecto_id']
    });
    return Project.findAll({
        where: { id: assigned.map((a) => a.proyecto_id) },
        include: [includeUsers],
        order: [['id', 'DESC']]
    });
};

exports.getProjectById = async (id, currentUser) => {
    const project = await findProjectOrFail(id, {
        include: [includeUsers, { model: User, as: 'administrador', attributes: ['id', 'nombre', 'email'] }]
    });

    if (currentUser.rol_id !== ROLES.ADMIN) {
        const isAssigned = project.usuarios.some((u) => u.id === currentUser.id);
        if (!isAssigned) {
            throw new HttpError(403, 'No tienes acceso a este proyecto');
        }
    }
    return project;
};

exports.updateProject = async (id, data) => {
    const project = await findProjectOrFail(id);

    const changes = {};
    if (data.nombre !== undefined) changes.nombre = data.nombre.trim();
    if (data.descripcion !== undefined) changes.descripcion = data.descripcion.trim();
    if (changes.nombre === '' || changes.descripcion === '') {
        throw new HttpError(400, 'El nombre y la descripción no pueden estar vacíos');
    }

    await project.update(changes);
    return project;
};

exports.deleteProject = async (id) => {
    const project = await findProjectOrFail(id);

    // Limpia la tabla intermedia antes de eliminar el proyecto
    await UserProject.destroy({ where: { proyecto_id: project.id } });
    await project.destroy();

    return { message: 'Proyecto eliminado con éxito' };
};

exports.assignUsersToProject = async ({ proyecto_id, userIds }) => {
    if (!proyecto_id || !Array.isArray(userIds) || userIds.length === 0) {
        throw new HttpError(400, 'Debes indicar el proyecto y al menos un usuario');
    }
    await findProjectOrFail(proyecto_id);

    const users = await User.findAll({ where: { id: userIds }, attributes: ['id'] });
    if (users.length !== new Set(userIds).size) {
        throw new HttpError(404, 'Alguno de los usuarios indicados no existe');
    }

    // Evita duplicados: solo crea las asignaciones que aún no existen
    const existing = await UserProject.findAll({ where: { proyecto_id, usuario_id: userIds } });
    const already = new Set(existing.map((e) => e.usuario_id));
    const toCreate = [...new Set(userIds)]
        .filter((id) => !already.has(id))
        .map((usuario_id) => ({ proyecto_id, usuario_id }));

    await UserProject.bulkCreate(toCreate);
    return { message: 'Usuarios asignados al proyecto con éxito' };
};

exports.removeUserFromProject = async ({ proyecto_id, usuario_id }) => {
    if (!proyecto_id || !usuario_id) {
        throw new HttpError(400, 'Debes indicar el proyecto y el usuario');
    }

    const deleted = await UserProject.destroy({ where: { proyecto_id, usuario_id } });
    if (!deleted) {
        throw new HttpError(404, 'El usuario no está asignado a este proyecto');
    }
    return { message: 'Usuario retirado del proyecto con éxito' };
};
