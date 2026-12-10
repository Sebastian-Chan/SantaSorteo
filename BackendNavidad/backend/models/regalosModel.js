const mongoose = require('mongoose')

const regalosSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    titulo: {
        type: String,
        required: [true, 'Por favor teclea el nombre del regalo'],
        trim: true
    },
    descripcion: {
        type: String,
        default: '',
        trim: true
    },
    enlace: {
        type: String,
        default: '',
        trim: true
    },
    precioAprox: {
        type: Number,
        default: null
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
        default: 2

    }
}, {
    timestamps: true
})

module.exports = mongoose.model('Regalo', regalosSchema)