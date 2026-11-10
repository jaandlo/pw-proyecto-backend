const authService = require('../services/auth.service');

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);
        
        return res.status(200).json({
        message: 'Inicio de sesión exitoso',
        data: result
        });
    } catch (error) {
        next(error);
    }
};

exports.register = async (req, res, next) => {
    try {
        const user = await authService.register(req.body);
        
        return res.status(201).json({
        message: 'Usuario registrado exitosamente',
        data: user
        });
    } catch (error) {
        next(error);
    }
};