const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const asyncHandler = require('express-async-handler')
const User = require('../models/usersModel')

const register = asyncHandler(async (req, res) => {
    const { name, email, password, codigoFamilia } = req.body

    if (!name) {
        res.status(400)
        throw new Error('Favor de teclear el nombre')
    }

    if (!email) {
        res.status(400)
        throw new Error('Favor de teclear el email')
    }

    if (!password) {
        res.status(400)
        throw new Error('Favor de teclear el password')
    }

    if (process.env.CODIGO_FAMILIA && codigoFamilia !== process.env.CODIGO_FAMILIA) {
        res.status(401)
        throw new Error('Código familiar incorrecto')
    }

    const userExists = await User.findOne({ email: email.toLowerCase().trim() })
    if (userExists) {
        res.status(400)
        throw new Error('Ese usuario ya existe')
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const user = await User.create({
        name,
        email,
        password: hashedPassword
    })

    if (user) {
        res.status(201).json({
            _id: user.id,
            name: user.name,
            email: user.email,
            token: generarToken(user.id)
        })
    } else {
        res.status(400)
        throw new Error('No se pudo crear el usuario')
    }
})

const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body

    const user = await User.findOne({ email: email?.toLowerCase().trim() })

    if (user && (await bcrypt.compare(password, user.password))) {
        res.status(200).json({
            _id: user.id,
            name: user.name,
            email: user.email,
            token: generarToken(user.id)
        })
    } else {
        res.status(401)
        throw new Error('Credenciales incorrectas')
    }
})

const data = asyncHandler(async (req, res) => {
    res.status(200).json(req.user)
})

const getFamilia = asyncHandler(async (req, res) => {
    const miembros = await User.find()
        .select('_id name email createdAt')
        .sort({ name: 1 })

    res.status(200).json(miembros)
})

const generarToken = (id_usuario) => {
    return jwt.sign({ id_usuario }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    })
}

module.exports = {
    login,
    register,
    data,
    getFamilia
}