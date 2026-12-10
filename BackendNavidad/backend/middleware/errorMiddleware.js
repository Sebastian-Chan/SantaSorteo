const errorHandler = (err, req, res, next) => {
    void next

    let statusCode =
        typeof err.status === 'number'
            ? err.status
            : res.statusCode && res.statusCode !== 200
              ? res.statusCode
              : 500

    let message = err.message || 'Error interno del servidor'
    let expose = err.expose ?? statusCode < 500

    if (err.name === 'CastError') {
        statusCode = 400
        message = 'Identificador o formato de dato inválido'
        expose = true
    } else if (err.name === 'ValidationError') {
        statusCode = 400
        message = Object.values(err.errors)
            .map((e) => e.message)
            .join(', ')
        expose = true
    } else if (err.code === 11000) {
        statusCode = 400
        message = 'Ya existe un registro con esos datos'
        expose = true
    } else if (err.type === 'entity.parse.failed') {
        statusCode = 400
        message = 'El cuerpo de la petición no es un JSON válido'
        expose = true
    } else if (err.type === 'entity.too.large') {
        statusCode = 413
        message = 'El contenido enviado supera el tamaño permitido'
        expose = true
    }

    if (statusCode >= 500 || !expose) {
        if (process.env.NODE_ENV !== 'test') {
            console.error(err)
        }
        message = 'Error interno del servidor'
    }

    res.status(statusCode).json({
        message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : null
    })
}

module.exports = errorHandler
