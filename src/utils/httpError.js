// Error con código HTTP para que el middleware responda con el status correcto.
class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

module.exports = HttpError;
