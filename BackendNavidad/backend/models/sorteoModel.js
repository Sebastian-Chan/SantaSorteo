const mongoose = require('mongoose')

const { MAX_LONGITUD_TITULO_SORTEO } = require('../utils/constants')

const exclusionSchema = new mongoose.Schema(
    {
        de: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        a: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    },
    { _id: false }
)

const asignacionSchema = new mongoose.Schema(
    {
        de: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        para: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    },
    { _id: false }
)

const sorteoSchema = new mongoose.Schema(
    {
        clave: {
            type: String,
            default: 'principal',
            unique: true
        },
        titulo: {
            type: String,
            default: 'Intercambio Navideño',
            trim: true,
            maxlength: [
                MAX_LONGITUD_TITULO_SORTEO,
                `El título no puede exceder los ${MAX_LONGITUD_TITULO_SORTEO} caracteres`
            ]
        },
        presupuestoMin: {
            type: Number,
            default: null,
            min: [0, 'El presupuesto mínimo no puede ser negativo']
        },
        presupuestoMax: {
            type: Number,
            default: null,
            min: [0, 'El presupuesto máximo no puede ser negativo']
        },
        fechaIntercambio: {
            type: Date,
            default: null
        },
        estado: {
            type: String,
            enum: ['abierto', 'sorteado'],
            default: 'abierto'
        },
        exclusiones: {
            type: [exclusionSchema],
            default: []
        },
        asignaciones: {
            type: [asignacionSchema],
            default: []
        },
        sorteadoEn: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
)

module.exports = mongoose.model('Sorteo', sorteoSchema)
