const rateLimit = require('express-rate-limit')

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    limit: 10, // máximo 10 intentos por IP en la ventana
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
        message: 'Demasiados intentos. Por favor espera 15 minutos antes de volver a intentarlo.'
    }
})

module.exports = {
    authLimiter
}
