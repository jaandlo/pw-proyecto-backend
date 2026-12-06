const User = require('./user.model');
const Project = require('./project.model');
const UserProject = require('./userProject.model');

// Relación muchos a muchos usuarios <-> proyectos (tabla usuarios_proyectos)
User.belongsToMany(Project, {
    through: UserProject,
    foreignKey: 'usuario_id',
    otherKey: 'proyecto_id',
    as: 'proyectos'
});
Project.belongsToMany(User, {
    through: UserProject,
    foreignKey: 'proyecto_id',
    otherKey: 'usuario_id',
    as: 'usuarios'
});

// Administrador que creó el proyecto
Project.belongsTo(User, { foreignKey: 'administrador_id', as: 'administrador' });

module.exports = { User, Project, UserProject };
