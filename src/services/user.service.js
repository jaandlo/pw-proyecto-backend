const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const UserProject = require('../models/userProject.model');
const HttpError = require('../utils/httpError');

const withoutPassword = { exclude: ['password'] };

exports.createUser = async ({ nombre, email, password, rol_id, administrador_id }) => {
    if (!nombre || !email || !password) {
        throw new HttpError(400, 'Nombre, email y contraseña son obligatorios');
    }

    if (await User.findOne({ where: { email } })) {
        throw new HttpError(409, 'El usuario ya existe');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
        nombre,
        email,
        password: hashedPassword,
        rol_id: rol_id || 1,
        administrador_id: administrador_id || null
    });

    const { password: _omit, ...safe } = newUser.toJSON();
    return safe;
};

// Usuarios a cargo del administrador, con filtros opcionales por nombre y email
exports.getAllUsersByAdministradorId = async (administrador_id, { nombre, email } = {}) => {
    const where = { administrador_id };
    if (nombre) where.nombre = { [Op.iLike]: `%${nombre}%` };
    if (email) where.email = { [Op.iLike]: `%${email}%` };
    return User.findAll({ where, attributes: withoutPassword, order: [['id', 'ASC']] });
};

exports.getAllUsersByRolId = async (rol_id) => {
    return User.findAll({ where: { rol_id }, attributes: withoutPassword, order: [['id', 'ASC']] });
};

exports.updateUser = async (id, { nombre, email, rol_id, administrador_id }, adminFromToken) => {
    const user = await User.findByPk(id);
    if (!user) throw new HttpError(404, 'Usuario no encontrado');
    if (user.administrador_id !== adminFromToken) {
        throw new HttpError(403, 'Acceso denegado, este usuario no está bajo su administración');
    }

    if (email && email !== user.email && (await User.findOne({ where: { email } }))) {
        throw new HttpError(409, 'El email ya está en uso');
    }

    await user.update({ nombre, email, rol_id, administrador_id });
    const { password: _omit, ...safe } = user.toJSON();
    return safe;
};

exports.deleteUser = async (id, adminFromToken) => {
    const user = await User.findByPk(id);
    if (!user) throw new HttpError(404, 'Usuario no encontrado');
    if (user.administrador_id !== adminFromToken) {
        throw new HttpError(403, 'Acceso denegado, este usuario no está bajo su administración');
    }

    // Retira sus asignaciones a proyectos antes de eliminarlo
    await UserProject.destroy({ where: { usuario_id: user.id } });
    await user.destroy();
    return { message: 'Usuario eliminado con éxito' };
};
