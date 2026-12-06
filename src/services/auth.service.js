const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('../models/user.model');
const HttpError = require('../utils/httpError');
const ROLES = require('../utils/constants');

dotenv.config();

const SECRET_KEY = process.env.JWT_SECRET;

const ROLE_NAMES = { [ROLES.ADMIN]: 'Administrador', [ROLES.USER]: 'Usuario' };

exports.login = async (email, password) => {
    if (!email || !password) {
        throw new HttpError(400, 'Email y contraseña son obligatorios');
    }

    const user = await User.findOne({ where: { email } });
    // Mismo mensaje para usuario inexistente o clave errónea (no revela cuál falló)
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new HttpError(401, 'Credenciales incorrectas');
    }

    const payload = {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol_id: user.rol_id
    };
    const token = jwt.sign(payload, SECRET_KEY, { expiresIn: '1h' });

    return {
        token,
        user: { ...payload, rol: ROLE_NAMES[user.rol_id] || 'Sin rol' }
    };
};
