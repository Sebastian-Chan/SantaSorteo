 
const asyncHandler = require('express-async-handler')
const Regalo = require('../models/regalosModel')

// @desc    Obtener mi propia lista de regalos (NUNCA devuelve compradoPor)
// @route   GET /api/regalos/mios
const getMisRegalos = asyncHandler(async (req, res) => {
    const regalos = await Regalo.find({
        user: req.user.id,
        archivado: false
    })
        .select('-compradoPor -archivado')
        .sort({ createdAt: -1 })

    res.status(200).json(regalos)
})

// @desc    Obtener la lista de un familiar (incluye quién compró cada regalo)
// @route   GET /api/regalos/usuario/:userId
const getRegalosUsuario = asyncHandler(async (req, res) => {
    const { userId } = req.params

    // Doble candado anti-spoiler: si alguien consulta su propio ID por esta ruta, ocultamos compradoPor
    if (userId === req.user.id) {
        const misRegalos = await Regalo.find({
            user: req.user.id,
            archivado: false
        })
            .select('-compradoPor -archivado')
            .sort({ createdAt: -1 })

        return res.status(200).json(misRegalos)
    }

    const regalos = await Regalo.find({
        user: userId,
        archivado: false
    })
        .select('-archivado')
        .populate('compradoPor', 'name')
        .sort({ createdAt: -1 })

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
    const { titulo, descripcion, enlace, precioAprox } = req.body

    if (!titulo) {
        res.status(400)
        throw new Error('Por favor teclea el nombre del regalo')
    }

    const regalo = await Regalo.create({
        user: req.user.id,
        titulo,
        descripcion: descripcion || '',
        enlace: enlace || '',
        precioAprox: precioAprox ?? null
    })

    // Devolvemos el objeto sin compradoPor ni archivado
    const regaloLimpio = {
        _id: regalo._id,
        user: regalo.user,
        titulo: regalo.titulo,
        descripcion: regalo.descripcion,
        enlace: regalo.enlace,
        precioAprox: regalo.precioAprox,
        createdAt: regalo.createdAt,
        updatedAt: regalo.updatedAt
    }

    res.status(201).json(regaloLimpio)
})

// @desc    Editar un regalo de mi lista
// @route   PUT /api/regalos/:id
const updateRegalo = asyncHandler(async (req, res) => {
    const regalo = await Regalo.findById(req.params.id)

    if (!regalo || regalo.archivado) {
        res.status(404)
        throw new Error('El regalo especificado no se encuentra')
    }

    if (regalo.user.toString() !== req.user.id) {
        res.status(401)
        throw new Error('Acceso no autorizado')
    }

    const { titulo, descripcion, enlace, precioAprox } = req.body

    if (titulo !== undefined) regalo.titulo = titulo
    if (descripcion !== undefined) regalo.descripcion = descripcion
    if (enlace !== undefined) regalo.enlace = enlace
    if (precioAprox !== undefined) regalo.precioAprox = precioAprox

    const regaloUpdated = await regalo.save()

    res.status(200).json({
        _id: regaloUpdated._id,
        user: regaloUpdated.user,
        titulo: regaloUpdated.titulo,
        descripcion: regaloUpdated.descripcion,
        enlace: regaloUpdated.enlace,
        precioAprox: regaloUpdated.precioAprox,
        createdAt: regaloUpdated.createdAt,
        updatedAt: regaloUpdated.updatedAt
    })
})

// @desc    Eliminar un regalo de mi lista (borrado lógico si ya lo compraron)
// @route   DELETE /api/regalos/:id
const deleteRegalo = asyncHandler(async (req, res) => {
    const regalo = await Regalo.findById(req.params.id)

    if (!regalo || regalo.archivado) {
        res.status(404)
        throw new Error('El regalo especificado no se encuentra')
    }

    if (regalo.user.toString() !== req.user.id) {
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
    const regalo = await Regalo.findOneAndUpdate(
        {
            _id: req.params.id,
            archivado: false,
            compradoPor: null,
            user: { $ne: req.user.id }
        },
        {
            compradoPor: req.user.id
        },
        { new: true }
    ).populate('compradoPor', 'name')

    if (!regalo) {
        res.status(400)
        throw new Error('No se pudo apartar: el regalo no existe, es tuyo o alguien más ya lo compró')
    }

    res.status(200).json(regalo)
})

// @desc    Cancelar la compra de un regalo que yo mismo había marcado
// @route   PUT /api/regalos/:id/liberar
const liberarRegalo = asyncHandler(async (req, res) => {
    const regalo = await Regalo.findOneAndUpdate(
        {
            _id: req.params.id,
            compradoPor: req.user.id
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