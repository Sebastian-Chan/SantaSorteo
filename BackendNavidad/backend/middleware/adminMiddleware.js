const HttpError = require('../utils/HttpError')

const soloAdmin = (req, res, next) => {
    if (!req.user || !req.user.esAdmin) {
        throw new HttpError(403, 'Acceso denegado: se requieren permisos de administrador')
    }
    next()
}

module.exports = soloAdmin
