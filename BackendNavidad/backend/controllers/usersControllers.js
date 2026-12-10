const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const User = require('../models/usersModel')
const HttpError = require('../utils/HttpError')
const { validarObjectId, validarTextoRequerido } = require('../utils/validators')
const {
    PASSWORD_MIN_LENGTH,
    PASSWORD_MAX_BYTES,
    BCRYPT_ROUNDS,
    MAX_LONGITUD_NOMBRE,
    JWT_EXPIRES_IN,
    JWT_ALGORITHM,
    FILTRO_USUARIO_ACTIVO
} = require('../utils/constants')

const EMAIL_REGEX = /^\S+@\S+\.\S+$/

// Hash dummy válido (costo 12) para igualar tiempos cuando el correo no existe
const DUMMY_PASSWORD_HASH =
    '$2b$12$C6UzMDM.H6dfI/f/IKcEeO7H/9m0yU4nS2xJ/d6b6kR0rY8g8b3rC'

const generarToken = (id_usuario) =>
    jwt.sign({ id_usuario }, process.env.JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
        algorithm: JWT_ALGORITHM
    })

const formatearRespuestaAuth = (user) => ({
    _id: user.id,
    name: user.name,
    email: user.email,
    esAdmin: Boolean(user.esAdmin),
    aprobado: Boolean(user.aprobado || user.esAdmin),
    token: generarToken(user.id)
})

const register = async (req, res) => {
    const { name, email, password, codigoFamilia } = req.body || {}

    const nombreLimpio = validarTextoRequerido(
        name,
        'Favor de teclear el nombre',
        MAX_LONGITUD_NOMBRE,
        'El nombre'
    )

    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
        throw new HttpError(400, 'Favor de teclear un email válido')
    }

    if (typeof password !== 'string' || password.length < PASSWORD_MIN_LENGTH) {
        throw new HttpError(
            400,
            `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres`
        )
    }

    if (Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES) {
        throw new HttpError(
            400,
            `La contraseña no puede exceder los ${PASSWORD_MAX_BYTES} bytes`
        )
    }

    // Validación fail-closed: siempre exige CODIGO_FAMILIA configurado y coincidente
    if (
        !process.env.CODIGO_FAMILIA ||
        typeof codigoFamilia !== 'string' ||
        codigoFamilia !== process.env.CODIGO_FAMILIA
    ) {
        throw new HttpError(401, 'Código familiar incorrecto')
    }

    const emailNormalizado = email.toLowerCase().trim()

    const userExists = await User.findOne({ email: emailNormalizado })
    if (userExists) {
        throw new HttpError(400, 'Ese usuario ya existe')
    }

    const salt = await bcrypt.genSalt(BCRYPT_ROUNDS)
    const hashedPassword = await bcrypt.hash(password, salt)

    const user = await User.create({
        name: nombreLimpio,
        email: emailNormalizado,
        password: hashedPassword,
        esAdmin: false,
        aprobado: false
    })

    res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        esAdmin: false,
        aprobado: false,
        pendienteAprobacion: true,
        message:
            'Cuenta creada. Un administrador debe aprobar tu registro antes de que puedas iniciar sesión.'
    })
}

const login = async (req, res) => {
    const { email, password } = req.body || {}

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
        throw new HttpError(400, 'Favor de proporcionar email y contraseña válidos')
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })
    const hashAComparar = user ? user.password : DUMMY_PASSWORD_HASH
    const passwordValido = await bcrypt.compare(password, hashAComparar)

    if (!user || !passwordValido) {
        throw new HttpError(401, 'Credenciales incorrectas')
    }

    if (!user.aprobado && !user.esAdmin) {
        throw new HttpError(
            403,
            'Tu cuenta está pendiente de aprobación por el administrador'
        )
    }

    res.status(200).json(formatearRespuestaAuth(user))
}

const data = async (req, res) => {
    res.status(200).json(req.user)
}

const getFamilia = async (req, res) => {
    const miembros = await User.find(FILTRO_USUARIO_ACTIVO)
        .select('_id name createdAt')
        .sort({ name: 1 })

    res.status(200).json(miembros)
}

const getPendientes = async (req, res) => {
    const pendientes = await User.find({ aprobado: false, esAdmin: false })
        .select('_id name email createdAt')
        .sort({ createdAt: 1 })

    res.status(200).json(pendientes)
}

const aprobarUsuario = async (req, res) => {
    validarObjectId(req.params.id)

    const user = await User.findByIdAndUpdate(
        req.params.id,
        { $set: { aprobado: true } },
        { new: true }
    ).select('_id name email esAdmin aprobado createdAt')

    if (!user) {
        throw new HttpError(404, 'El usuario especificado no se encuentra')
    }

    res.status(200).json({
        message: `Cuenta de ${user.name} aprobada correctamente.`,
        user
    })
}

const rechazarUsuario = async (req, res) => {
    validarObjectId(req.params.id)

    const eliminado = await User.findOneAndDelete({
        _id: req.params.id,
        aprobado: false,
        esAdmin: false
    })

    if (!eliminado) {
        throw new HttpError(
            404,
            'No se encontró una solicitud pendiente para el usuario especificado'
        )
    }

    res.status(200).json({
        id: req.params.id,
        message: `Solicitud de ${eliminado.name} rechazada y eliminada.`
    })
}

module.exports = {
    login,
    register,
    data,
    getFamilia,
    getPendientes,
    aprobarUsuario,
    rechazarUsuario
}
