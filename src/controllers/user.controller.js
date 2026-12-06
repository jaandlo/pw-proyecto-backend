const userService = require('../services/user.service');

exports.createUser = async (req, res, next) => {
    try {
        const newUser = await userService.createUser(req.body);
        return res.status(201).json({ message: 'Usuario creado exitosamente', data: newUser });
    } catch (error) {
        next(error);
    }
};

exports.updateUser = async (req, res, next) => {
    try {
        const user = await userService.updateUser(req.params.id, req.body, req.user.id);
        return res.status(200).json({ message: 'Usuario actualizado exitosamente', data: user });
    } catch (error) {
        next(error);
    }
};

exports.getAllUsersByAdministradorId = async (req, res, next) => {
    try {
        const { nombre, email } = req.query;
        const users = await userService.getAllUsersByAdministradorId(req.user.id, { nombre, email });
        return res.status(200).json({ data: users });
    } catch (error) {
        next(error);
    }
};

exports.deleteUser = async (req, res, next) => {
    try {
        const result = await userService.deleteUser(req.params.id, req.user.id);
        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

exports.getAllUsersByRolId = async (req, res, next) => {
    try {
        const users = await userService.getAllUsersByRolId(req.params.id);
        return res.status(200).json({ data: users });
    } catch (error) {
        next(error);
    }
};
