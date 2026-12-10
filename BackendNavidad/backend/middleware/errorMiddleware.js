const errorHandler = (err, req, res, next) => {
    let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500
    let message = err.message || 'Error interno del servidor'

    if (err.name === 'CastError') {
        statusCode = 400
        message = 'Identificador o formato de dato inválido'
    } else if (err.name === 'ValidationError') {
        statusCode = 400
        message = Object.values(err.errors)
            .map((e) => e.message)
            .join(', ')
    } else if (err.code === 11000) {
        statusCode = 400
        message = 'Ya existe un registro con esos datos'
    }

    res.status(statusCode).json({
        message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : null
    })
}

module.exports = errorHandler
