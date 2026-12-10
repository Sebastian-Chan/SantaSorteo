const mongoose = require('mongoose')
const {
    PRIORIDADES_VALIDAS,
    MAX_LONGITUD_TITULO_REGALO,
    MAX_LONGITUD_DESCRIPCION,
    MAX_LONGITUD_ENLACE,
    MAX_LONGITUD_PREGUNTA,
    MAX_LONGITUD_RESPUESTA
} = require('../utils/constants')

const preguntaSchema = new mongoose.Schema({
    texto: {
        type: String,
        required: [true, 'Por favor escribe tu pregunta'],
        trim: true,
        maxlength: [
            MAX_LONGITUD_PREGUNTA,
            `La pregunta no puede exceder los ${MAX_LONGITUD_PREGUNTA} caracteres`
        ]
    },
    autor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        select: false
    },
    respuesta: {
        type: String,
        default: '',
        trim: true,
        maxlength: [
            MAX_LONGITUD_RESPUESTA,
            `La respuesta no puede exceder los ${MAX_LONGITUD_RESPUESTA} caracteres`
        ]
    },
    creadaEn: {
        type: Date,
        default: Date.now
    },
    respondidaEn: {
        type: Date,
        default: null
    }
})

const regalosSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User'
        },
        titulo: {
            type: String,
            required: [true, 'Por favor teclea el nombre del regalo'],
            trim: true,
            maxlength: [
                MAX_LONGITUD_TITULO_REGALO,
                `El título no puede exceder los ${MAX_LONGITUD_TITULO_REGALO} caracteres`
            ]
        },
        descripcion: {
            type: String,
            default: '',
            trim: true,
            maxlength: [
                MAX_LONGITUD_DESCRIPCION,
                `La descripción no puede exceder los ${MAX_LONGITUD_DESCRIPCION} caracteres`
            ]
        },
        enlace: {
            type: String,
            default: '',
            trim: true,
            maxlength: [
                MAX_LONGITUD_ENLACE,
                `El enlace no puede exceder los ${MAX_LONGITUD_ENLACE} caracteres`
            ]
        },
        precioAprox: {
            type: Number,
            default: null,
            min: [0, 'El precio aproximado no puede ser negativo']
        },
        compradoPor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },
        archivado: {
            type: Boolean,
            default: false
        },
        prioridad: {
            type: Number,
            enum: PRIORIDADES_VALIDAS,
            default: 2
        },
        preguntas: {
            type: [preguntaSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
)

module.exports = mongoose.model('Regalo', regalosSchema)
