const userService = require("../services/user.service"); // O el nombre/ruta de tu servicio de usuarios

exports.createUser = async (req, res, next) => {
  try {
    const newUser = await userService.createUser(req.body);
    return res.status(201).json({
      message: "Usuario creado exitosamente",
      data: newUser,
    });
  } catch (error) {
    console.error("ERROR DETALLADO EN CREATE_USER:", error);
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updatedUser = await userService.updateUser({ id, ...req.body });
    return res.status(200).json({
      message: "Usuario actualizado exitosamente",
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllUsersByAdministradorId = async (req, res, next) => {
  try {
    const users = await userService.getAllUsersByAdministradorId(req.user.id);
    return res.status(200).json({
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await userService.deleteUser(id);
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

exports.getAllUsersByRolId = async (req, res, next) => {
  try {
    const { id } = req.params;
    const users = await userService.getAllUsersByRolId(id);
    return res.status(200).json({
      data: users,
    });
  } catch (error) {
    next(error);
  }
};
