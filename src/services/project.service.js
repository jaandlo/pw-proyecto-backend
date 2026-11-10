const Project = require('../models/project.model');
const User = require('../models/user.model');
const UserProject = require('../models/userProject.model');
const ROLES = require('../utils/constants');

exports.createProject = async (data) => {
  try {
    const project = await Project.create(data);
    return project;
  } catch (err) {
    throw new Error(`Error al crear el proyecto: ${err.message}`);
  }
};

exports.getAllProjects = async () => {
  try {
    const projects = await Project.findAll({
      include: [
        {
          model: User,
          as: 'users',
          attributes: { exclude: ['password'] },
          through: { attributes: [] }
        }
      ]
    });
    return projects;
  } catch (err) {
    throw new Error(`Error al obtener los proyectos: ${err.message}`);
  }
};

exports.getProjectsByUserId = async (userId) => {
  try {
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Project,
          as: 'projects',
          through: { attributes: [] }
        }
      ]
    });

    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    return user.projects;
  } catch (err) {
    throw new Error(`Error al obtener los proyectos del usuario: ${err.message}`);
  }
};

exports.assignUsersToProject = async (data) => {
  try {
    const { projectId, userIds } = data;

    const project = await Project.findByPk(projectId);
    if (!project) {
      throw new Error('Proyecto no encontrado');
    }

    const assignments = userIds.map((userId) => ({
      projectId,
      userId
    }));

    await UserProject.bulkCreate(assignments, { ignoreDuplicates: true });
    return { message: 'Usuarios asignados al proyecto con éxito' };
  } catch (err) {
    throw new Error(`Error al asignar usuarios al proyecto: ${err.message}`);
  }
};

exports.removeUserFromProject = async (data) => {
  try {
    const { projectId, userId } = data;

    const deletedRows = await UserProject.destroy({
      where: { projectId, userId }
    });

    if (!deletedRows) {
      throw new Error('La asociación entre el usuario y el proyecto no existe');
    }

    return { message: 'Usuario desasociado del proyecto con éxito' };
  } catch (err) {
    throw new Error(`Error al desasociar el usuario del proyecto: ${err.message}`);
  }
};

exports.updateProject = async (data) => {
  try {
    const { id, ...updateData } = data;

    const project = await Project.findByPk(id);
    if (!project) {
      throw new Error('Proyecto no encontrado');
    }

    await project.update(updateData);
    return project;
  } catch (err) {
    throw new Error(`Error al actualizar el proyecto: ${err.message}`);
  }
};

exports.deleteProject = async (id) => {
  try {
    const project = await Project.findByPk(id);
    if (!project) {
      throw new Error('Proyecto no encontrado');
    }

    // Limpia la tabla intermedia antes de eliminar el proyecto
    await UserProject.destroy({ where: { projectId: id } });
    await project.destroy();

    return { message: 'Proyecto eliminado con éxito' };
  } catch (err) {
    throw new Error(`Error al eliminar el proyecto: ${err.message}`);
  }
};

exports.getProjectById = async (id, userId) => {
  try {
    const project = await Project.findByPk(id, {
      include: [
        {
          model: User,
          as: 'users',
          attributes: { exclude: ['password'] },
          through: { attributes: [] }
        }
      ]
    });

    if (!project) {
      throw new Error('Proyecto no encontrado');
    }

    return project;
  } catch (err) {
    throw new Error(`Error al obtener el proyecto: ${err.message}`);
  }
};