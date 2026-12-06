// Manejador global de errores: siempre responde { message } para que el frontend lo muestre.
const errorHandler = (err, req, res, next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err.stack);
    res.status(status).json({ message: err.message || 'Algo salió mal' });
};

module.exports = errorHandler;
