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
        trim: true,
        maxlength: [150, 'El título no puede exceder los 150 caracteres']
    },
    descripcion: {
        type: String,
        default: '',
        trim: true,
        maxlength: [1000, 'La descripción no puede exceder los 1000 caracteres']
    },
    enlace: {
        type: String,
        default: '',
        trim: true,
        maxlength: [1000, 'El enlace no puede exceder los 1000 caracteres']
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
        enum: [1, 2, 3, 4], // 1: Bajo, 2: Medio, 3: Alto, 4: ¡Lo necesito ya!
        default: 2
    }
}, {
    timestamps: true
})

module.exports = mongoose.model('Regalo', regalosSchema)