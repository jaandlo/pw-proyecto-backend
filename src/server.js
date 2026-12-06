const dotenv = require('dotenv');
dotenv.config();

const sequelize = require('./config/db');
const app = require('./app');
require('./models/associations');

const PORT = process.env.PORT || 3000;

(async () => {
    try {
        await sequelize.authenticate();
        console.log('Conectado a PostgreSQL con Sequelize');

        // Sincronización de modelos (no borra datos existentes)
        await sequelize.sync({ force: false });
        console.log('Base de datos sincronizada');

        app.listen(PORT, () => {
            console.log(`Servidor corriendo en http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('Error iniciando el servidor:', err);
        process.exit(1);
    }
})();
