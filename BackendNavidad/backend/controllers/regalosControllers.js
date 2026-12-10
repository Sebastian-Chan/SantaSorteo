const mongoose = require('mongoose')
const asyncHandler = require('express-async-handler')
const Regalo = require('../models/regalosModel')

const PRIORIDADES_VALIDAS = [1, 2, 3, 4] // 1: Bajo, 2: Medio, 3: Alto, 4: ¡Lo necesito ya!

const validarObjectId = (id, res) => {
    if (!mongoose.isValidObjectId(id)) {
        res.status(400)
        throw new Error('El identificador proporcionado no es válido')
    }
}

const validarEnlace = (enlace, res) => {
    if (enlace === undefined || enlace === null || enlace === '') {
        return ''
    }

    if (typeof enlace !== 'string') {
        res.status(400)
        throw new Error('El enlace debe ser una cadena de texto válida')
    }

    const limpio = enlace.trim()
    if (!limpio) {
        return ''
    }

    try {
        const parsed = new URL(limpio)
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            throw new Error('Protocolo no permitido')
        }
        return limpio
    } catch {
        res.status(400)
        throw new Error('El enlace debe ser una URL válida que comience con http:// o https://')
    }
}

const validarPrecio = (precioAprox, res) => {
    if (precioAprox === null || precioAprox === '') {
        return null
    }

    const numero = Number(precioAprox)
    if (!Number.isFinite(numero) || numero < 0) {
        res.status(400)
        throw new Error('El precio aproximado debe ser un número mayor o igual a 0')
    }

    return numero
}

const validarPrioridad = (prioridad, res) => {
    const valor = Number(prioridad)
    if (!Number.isInteger(valor) || !PRIORIDADES_VALIDAS.includes(valor)) {
        res.status(400)
        throw new Error('La prioridad debe ser un número entero entre 1 (Bajo) y 4 (¡Lo necesito ya!)')
    }
    return valor
}

const formatearRegaloPropio = (regalo) => ({
    _id: regalo._id,
    user: regalo.user,
    titulo: regalo.titulo,
    descripcion: regalo.descripcion,
    enlace: regalo.enlace,
    precioAprox: regalo.precioAprox,
    prioridad: regalo.prioridad,
    createdAt: regalo.createdAt,
    updatedAt: regalo.updatedAt
})

// @desc    Obtener mi propia lista de regalos (NUNCA devuelve compradoPor)
// @route   GET /api/regalos/mios
const getMisRegalos = asyncHandler(async (req, res) => {
    const regalos = await Regalo.find({
        user: req.user.id,
        archivado: false
    })
        .select('-compradoPor -archivado')
        .sort({ prioridad: -1, createdAt: -1 })

    res.status(200).json(regalos)
})

// @desc    Obtener la lista de un familiar (incluye quién compró cada regalo)
// @route   GET /api/regalos/usuario/:userId
const getRegalosUsuario = asyncHandler(async (req, res) => {
    const { userId } = req.params
    validarObjectId(userId, res)

    // Doble candado anti-spoiler (inmune a mayúsculas/minúsculas usando ObjectId.equals)
    if (req.user._id.equals(userId)) {
        const misRegalos = await Regalo.find({
            user: req.user.id,
            archivado: false
        })
            .select('-compradoPor -archivado')
            .sort({ prioridad: -1, createdAt: -1 })

        return res.status(200).json(misRegalos)
    }

    const regalos = await Regalo.find({
        user: userId,
        archivado: false
    })
        .select('-archivado')
        .populate('compradoPor', 'name')
        .sort({ prioridad: -1, createdAt: -1 })

    res.status(200).json(regalos)
})

// @desc    Obtener los regalos que el usuario logeado ya apartó/compró para otros
// @route   GET /api/regalos/mis-compras
const getMisCompras = asyncHandler(async (req, res) => {
    const compras = await Regalo.find({
        compradoPor: req.user.id
    })
        .populate('user', 'name')
        .sort({ updatedAt: -1 })

    res.status(200).json(compras)
})

// @desc    Agregar un regalo a mi lista
// @route   POST /api/regalos
const createRegalo = asyncHandler(async (req, res) => {
    const { titulo, descripcion, enlace, precioAprox, prioridad } = req.body

    if (typeof titulo !== 'string' || !titulo.trim()) {
        res.status(400)
        throw new Error('Por favor teclea el nombre del regalo')
    }

    if (descripcion !== undefined && typeof descripcion !== 'string') {
        res.status(400)
        throw new Error('La descripción debe ser texto')
    }

    const enlaceValido = validarEnlace(enlace, res)
    const precioValido = precioAprox !== undefined ? validarPrecio(precioAprox, res) : null
    const prioridadValida = prioridad !== undefined ? validarPrioridad(prioridad, res) : 2

    const regalo = await Regalo.create({
        user: req.user.id,
        titulo: titulo.trim(),
        descripcion: descripcion ? descripcion.trim() : '',
        enlace: enlaceValido,
        precioAprox: precioValido,
        prioridad: prioridadValida
    })

    res.status(201).json(formatearRegaloPropio(regalo))
})

// @desc    Editar un regalo de mi lista
// @route   PUT /api/regalos/:id
const updateRegalo = asyncHandler(async (req, res) => {
    validarObjectId(req.params.id, res)

    const regalo = await Regalo.findById(req.params.id)

    if (!regalo || regalo.archivado) {
        res.status(404)
        throw new Error('El regalo especificado no se encuentra')
    }

    if (!regalo.user.equals(req.user._id)) {
        res.status(401)
        throw new Error('Acceso no autorizado')
    }

    const { titulo, descripcion, enlace, precioAprox, prioridad } = req.body

    if (titulo !== undefined) {
        if (typeof titulo !== 'string' || !titulo.trim()) {
            res.status(400)
            throw new Error('El nombre del regalo no puede estar vacío')
        }
        regalo.titulo = titulo.trim()
    }

    if (descripcion !== undefined) {
        if (typeof descripcion !== 'string') {
            res.status(400)
            throw new Error('La descripción debe ser texto')
        }
        regalo.descripcion = descripcion.trim()
    }

    if (enlace !== undefined) {
        regalo.enlace = validarEnlace(enlace, res)
    }

    if (precioAprox !== undefined) {
        regalo.precioAprox = validarPrecio(precioAprox, res)
    }

    if (prioridad !== undefined) {
        regalo.prioridad = validarPrioridad(prioridad, res)
    }

    const regaloUpdated = await regalo.save()

    res.status(200).json(formatearRegaloPropio(regaloUpdated))
})

// @desc    Eliminar un regalo de mi lista (borrado lógico si ya lo compraron)
// @route   DELETE /api/regalos/:id
const deleteRegalo = asyncHandler(async (req, res) => {
    validarObjectId(req.params.id, res)

    const regalo = await Regalo.findById(req.params.id)

    if (!regalo || regalo.archivado) {
        res.status(404)
        throw new Error('El regalo especificado no se encuentra')
    }

    if (!regalo.user.equals(req.user._id)) {
        res.status(401)
        throw new Error('Acceso no autorizado')
    }

    if (regalo.compradoPor) {
        // Si un familiar ya lo compró, lo archivamos en silencio para no arruinar la sorpresa
        regalo.archivado = true
        await regalo.save()
    } else {
        await regalo.deleteOne()
    }

    res.status(200).json({ id: req.params.id })
})

// @desc    Marcar como comprado el regalo de otro familiar (operación atómica)
// @route   PUT /api/regalos/:id/comprar
const comprarRegalo = asyncHandler(async (req, res) => {
    validarObjectId(req.params.id, res)

    const regalo = await Regalo.findOneAndUpdate(
        {
            _id: req.params.id,
            archivado: false,
            compradoPor: null,
            user: { $ne: req.user._id }
        },
        {
            compradoPor: req.user._id
        },
        { new: true }
    )
        .select('-archivado')
        .populate('compradoPor', 'name')

    if (!regalo) {
        res.status(400)
        throw new Error('No se pudo apartar: el regalo no existe, es tuyo o alguien más ya lo compró')
    }

    res.status(200).json(regalo)
})

// @desc    Cancelar la compra de un regalo que yo mismo había marcado
// @route   PUT /api/regalos/:id/liberar
const liberarRegalo = asyncHandler(async (req, res) => {
    validarObjectId(req.params.id, res)

    const regalo = await Regalo.findOneAndUpdate(
        {
            _id: req.params.id,
            compradoPor: req.user._id
        },
        {
            compradoPor: null
        },
        { new: true }
    )

    if (!regalo) {
        res.status(400)
        throw new Error('No puedes liberar este regalo porque no está apartado por ti')
    }

    // Si el dueño ya lo había borrado (archivado), lo eliminamos definitivamente para no dejar huérfanos
    if (regalo.archivado) {
        await regalo.deleteOne()
        return res.status(200).json({
            _id: regalo._id,
            eliminado: true,
            message: 'Regalo liberado y eliminado porque el dueño ya lo había quitado de su lista'
        })
    }

    res.status(200).json(regalo)
})

module.exports = {
    getMisRegalos,
    getRegalosUsuario,
    getMisCompras,
    createRegalo,
    updateRegalo,
    deleteRegalo,
    comprarRegalo,
    liberarRegalo
}
