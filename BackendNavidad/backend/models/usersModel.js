const mongoose = require('mongoose')
const { MAX_LONGITUD_NOMBRE } = require('../utils/constants')

const userSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Por favor introduce el nombre de usuario'],
            trim: true,
            maxlength: [
                MAX_LONGITUD_NOMBRE,
                `El nombre no puede exceder los ${MAX_LONGITUD_NOMBRE} caracteres`
            ]
        },
        email: {
            type: String,
            required: [true, 'Por favor introduce el email del usuario'],
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: [true, 'Por favor introduce la contraseña del usuario']
        },
        esAdmin: {
            type: Boolean,
            default: false
        },
        aprobado: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
)

module.exports = mongoose.model('User', userSchema)
