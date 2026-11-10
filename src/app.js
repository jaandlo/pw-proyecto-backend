// src/app.js
const express = require('express');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors());

// Rutas organizadas por entidad
const userRoutes = require('./routes/user.routes');
const authRoutes = require('./routes/auth.routes');
const projectRoutes = require('./routes/project.routes');

app.use('/api/v1/users', userRoutes);    // <-- Prefijo /users aquí
app.use('/api/v1/auth', authRoutes);      // <-- Prefijo /auth aquí
app.use('/api/v1/projects', projectRoutes);

module.exports = app;