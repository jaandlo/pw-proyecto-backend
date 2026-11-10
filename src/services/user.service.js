const User = require('../models/user.model');
const bcrypt = require('bcryptjs');

exports.createUser = async (userData) => {
  try {
    const { nombre, name, email, password, rol_id, role, administrador_id } = userData;

    const userEmail = email;
    const userPassword = password;
    const userName = nombre || name;
    const userRole = rol_id || role || 1; // Asigna 1 si no se envía rol

    const userExists = await User.findOne({ where: { email: userEmail } });
    if (userExists) {
      throw new Error('El usuario ya existe');
    }

    const hashedPassword = await bcrypt.hash(userPassword, 10);

    const newUser = await User.create({
      nombre: userName,
      email: userEmail,
      password: hashedPassword,
      rol_id: userRole,
      administrador_id: administrador_id || null
    });

    return newUser;
  } catch (err) {
    throw new Error(`Error al crear usuario: ${err.message}`);
  }
};

exports.updateUser = async (id, nombre, email, rol_id, administrador_id, admin_from_token) => {
  try {
    const user = await User.findByPk(id);

    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    if (user.administrador_id !== admin_from_token) {
        throw new Error('Acceso denegado, este usuario no esta bajo su administración');
    }

    if (email && email !== user.email) {
      const userExists = await User.findOne({ where: { email } });
      if (userExists) {
        throw new Error('El email ya está en uso');
      }
    }
    await user.update({
      nombre,
      email,
      rol_id,
      administrador_id
    });

    return user;
  } catch (err) {
    throw new Error(`Error al actualizar el usuario: ${err.message}`);
  }
}; // <--- AQUÍ ESTABA EL ERROR. Faltaba esta línea para cerrar updateUser.

exports.getAllUsersByAdministradorId = async (administrador_id, email) => {
    try {
        const whereClause = { administrador_id };
        if (email) {
          whereClause.email = email;
        }
        const users = await User.findAll({ where: whereClause, attributes: { exclude: ['password'] } });
        return users;
    } catch (err) {
        throw new Error(`Error al obtener los usuarios: ${err.message}`);
    }
};

exports.deleteUser = async (id, admin_from_token) => {
  try {
    const user = await User.findByPk(id);
    if (user.administrador_id !== admin_from_token) {
      throw new Error('Acceso denegado, este usuario no esta bajo su administración');
    }

    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    await user.destroy();
    return { message: 'Usuario eliminado con éxito' };
  } catch (err) {
    throw new Error(`Error al eliminar el usuario: ${err.message}`);
  }
};

exports.getAllUsersByRolId = async (rol_id) => {
    try {
        const users = await User.findAll({ where: { rol_id }, attributes: { exclude: ['password'] } });
        return users;
    } catch (err) {
        throw new Error(`Error al obtener los usuarios: ${err.message}`);
    }
};