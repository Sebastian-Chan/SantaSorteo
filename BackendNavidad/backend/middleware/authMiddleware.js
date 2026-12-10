const jwt = require('jsonwebtoken')
const User = require('../models/usersModel')
const HttpError = require('../utils/HttpError')
const { JWT_ALGORITHM } = require('../utils/constants')

const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new HttpError(401, 'Acceso no autorizado, no proporcionaste un token')
    }

    const token = authHeader.slice(7).trim()
    if (!token) {
        throw new HttpError(401, 'Acceso no autorizado, no proporcionaste un token')
    }

    let decoded
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: [JWT_ALGORITHM]
        })
    } catch {
        throw new HttpError(401, 'Acceso no autorizado, token inválido')
    }

    const user = await User.findById(decoded.id_usuario).select('-password')
    if (!user) {
        throw new HttpError(401, 'Acceso no autorizado, usuario no encontrado')
    }

    if (!user.aprobado && !user.esAdmin) {
        throw new HttpError(403, 'Tu cuenta está pendiente de aprobación por el administrador')
    }

    req.user = user
    next()
}

module.exports = protect
