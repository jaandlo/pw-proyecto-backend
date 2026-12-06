const authService = require('../services/auth.service');

// POST /api/v1/auth/login  -> { message, token, user }
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const { token, user } = await authService.login(email, password);

        return res.status(200).json({
            message: 'Inicio de sesión exitoso',
            token,
            user
        });
    } catch (error) {
        next(error);
    }
};
