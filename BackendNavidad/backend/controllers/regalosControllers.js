const Regalo = require('../models/regalosModel')
const HttpError = require('../utils/HttpError')
const {
    validarObjectId,
    validarTextoRequerido,
    validarTextoOpcional,
    validarEnlace,
    validarMontoOpcional,
    validarPrioridad
} = require('../utils/validators')
const {
    MAX_REGALOS_POR_USUARIO,
    MAX_PREGUNTAS_POR_REGALO,
    MAX_LONGITUD_TITULO_REGALO,
    MAX_LONGITUD_DESCRIPCION,
    MAX_LONGITUD_PREGUNTA,
    MAX_LONGITUD_RESPUESTA
} = require('../utils/constants')

const formatearPreguntaAnonima = (pregunta) => ({
    _id: pregunta._id,
    texto: pregunta.texto,
    respuesta: pregunta.respuesta,
    creadaEn: pregunta.creadaEn,
    respondidaEn: pregunta.respondidaEn
})

const formatearRegaloPropio = (regalo) => ({
    _id: regalo._id,
    user: regalo.user,
    titulo: regalo.titulo,
    descripcion: regalo.descripcion,
    enlace: regalo.enlace,
    precioAprox: regalo.precioAprox,
    prioridad: regalo.prioridad,
    preguntas: (regalo.preguntas || []).map(formatearPreguntaAnonima),
    createdAt: regalo.createdAt,
    updatedAt: regalo.updatedAt
})

const consultarMisRegalos = (userId) =>
    Regalo.find({
        user: userId,
        archivado: false
    })
        .select('-compradoPor -archivado')
        .sort({ prioridad: -1, createdAt: -1 })

const obtenerRegaloActivo = async (id) => {
    validarObjectId(id)
    const regalo = await Regalo.findById(id)
    if (!regalo || regalo.archivado) {
        throw new HttpError(404, 'El regalo especificado no se encuentra')
    }
    return regalo
}

const exigirDueno = (regalo, userId, mensaje = 'No tienes permiso para modificar este regalo') => {
    if (!regalo.user.equals(userId)) {
        throw new HttpError(403, mensaje)
    }
}

// @desc    Obtener mi propia lista de regalos (NUNCA devuelve compradoPor)
// @route   GET /api/regalos/mios
const getMisRegalos = async (req, res) => {
    const regalos = await consultarMisRegalos(req.user.id)
    res.status(200).json(regalos)
}

// @desc    Obtener la lista de un familiar (incluye quién compró cada regalo)
// @route   GET /api/regalos/usuario/:userId
const getRegalosUsuario = async (req, res) => {
    const { userId } = req.params
    validarObjectId(userId)

    // Doble candado anti-spoiler (inmune a mayúsculas/minúsculas usando ObjectId.equals)
    if (req.user._id.equals(userId)) {
        const misRegalos = await consultarMisRegalos(req.user.id)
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
}

// @desc    Obtener los regalos que el usuario logeado ya apartó/compró para otros
// @route   GET /api/regalos/mis-compras
const getMisCompras = async (req, res) => {
    const compras = await Regalo.find({
        compradoPor: req.user.id
    })
        .populate('user', 'name')
        .sort({ updatedAt: -1 })

    res.status(200).json(compras)
}

// @desc    Agregar un regalo a mi lista
// @route   POST /api/regalos
const createRegalo = async (req, res) => {
    const { titulo, descripcion, enlace, precioAprox, prioridad } = req.body || {}

    const tituloValido = validarTextoRequerido(
        titulo,
        'Por favor teclea el nombre del regalo',
        MAX_LONGITUD_TITULO_REGALO,
        'El título'
    )
    const descripcionValida = validarTextoOpcional(
        descripcion,
        'La descripción',
        MAX_LONGITUD_DESCRIPCION
    )
    const enlaceValido = validarEnlace(enlace)
    const precioValido =
        precioAprox !== undefined ? validarMontoOpcional(precioAprox, 'El precio aproximado') : null
    const prioridadValida = prioridad !== undefined ? validarPrioridad(prioridad) : 2

    const totalActivos = await Regalo.countDocuments({
        user: req.user.id,
        archivado: false
    })

    if (totalActivos >= MAX_REGALOS_POR_USUARIO) {
        throw new HttpError(
            400,
            `Has alcanzado el límite máximo de ${MAX_REGALOS_POR_USUARIO} regalos en tu lista`
        )
    }

    const regalo = await Regalo.create({
        user: req.user.id,
        titulo: tituloValido,
        descripcion: descripcionValida,
        enlace: enlaceValido,
        precioAprox: precioValido,
        prioridad: prioridadValida
    })

    res.status(201).json(formatearRegaloPropio(regalo))
}

// @desc    Editar un regalo de mi lista
// @route   PUT /api/regalos/:id
const updateRegalo = async (req, res) => {
    const regalo = await obtenerRegaloActivo(req.params.id)
    exigirDueno(regalo, req.user._id)

    const { titulo, descripcion, enlace, precioAprox, prioridad } = req.body || {}

    if (titulo !== undefined) {
        regalo.titulo = validarTextoRequerido(
            titulo,
            'El nombre del regalo no puede estar vacío',
            MAX_LONGITUD_TITULO_REGALO,
            'El título'
        )
    }

    if (descripcion !== undefined) {
        regalo.descripcion = validarTextoOpcional(
            descripcion,
            'La descripción',
            MAX_LONGITUD_DESCRIPCION
        )
    }

    if (enlace !== undefined) {
        regalo.enlace = validarEnlace(enlace)
    }

    if (precioAprox !== undefined) {
        regalo.precioAprox = validarMontoOpcional(precioAprox, 'El precio aproximado')
    }

    if (prioridad !== undefined) {
        regalo.prioridad = validarPrioridad(prioridad)
    }

    const regaloUpdated = await regalo.save()

    res.status(200).json(formatearRegaloPropio(regaloUpdated))
}

// @desc    Eliminar un regalo de mi lista (borrado lógico si ya lo compraron)
// @route   DELETE /api/regalos/:id
const deleteRegalo = async (req, res) => {
    const regalo = await obtenerRegaloActivo(req.params.id)
    exigirDueno(regalo, req.user._id)

    if (regalo.compradoPor) {
        // Si un familiar ya lo compró, lo archivamos en silencio para no arruinar la sorpresa
        regalo.archivado = true
        await regalo.save()
    } else {
        await regalo.deleteOne()
    }

    res.status(200).json({ id: req.params.id })
}

// @desc    Marcar como comprado el regalo de otro familiar (operación atómica)
// @route   PUT /api/regalos/:id/comprar
const comprarRegalo = async (req, res) => {
    validarObjectId(req.params.id)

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
        throw new HttpError(
            400,
            'No se pudo apartar: el regalo no existe, es tuyo o alguien más ya lo compró'
        )
    }

    res.status(200).json(regalo)
}

// @desc    Cancelar la compra de un regalo que yo mismo había marcado
// @route   PUT /api/regalos/:id/liberar
const liberarRegalo = async (req, res) => {
    validarObjectId(req.params.id)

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
        throw new HttpError(400, 'No puedes liberar este regalo porque no está apartado por ti')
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
}

// @desc    Hacer una pregunta anónima sobre el regalo de otro familiar
// @route   POST /api/regalos/:id/preguntas
const crearPreguntaAnonima = async (req, res) => {
    const textoValido = validarTextoRequerido(
        req.body?.texto,
        'Por favor escribe tu pregunta',
        MAX_LONGITUD_PREGUNTA,
        'La pregunta'
    )

    const regalo = await obtenerRegaloActivo(req.params.id)

    if (regalo.user.equals(req.user._id)) {
        throw new HttpError(400, 'No puedes hacer preguntas anónimas en tu propio regalo')
    }

    if ((regalo.preguntas || []).length >= MAX_PREGUNTAS_POR_REGALO) {
        throw new HttpError(
            400,
            `Este regalo ya alcanzó el máximo de ${MAX_PREGUNTAS_POR_REGALO} preguntas`
        )
    }

    regalo.preguntas.push({
        texto: textoValido,
        autor: req.user._id
    })

    await regalo.save()
    const nuevaPregunta = regalo.preguntas[regalo.preguntas.length - 1]

    res.status(201).json(formatearPreguntaAnonima(nuevaPregunta))
}

// @desc    Responder una pregunta anónima en un regalo propio
// @route   PUT /api/regalos/:id/preguntas/:preguntaId/responder
const responderPregunta = async (req, res) => {
    validarObjectId(req.params.preguntaId)

    const respuestaValida = validarTextoRequerido(
        req.body?.respuesta,
        'Por favor escribe una respuesta',
        MAX_LONGITUD_RESPUESTA,
        'La respuesta'
    )

    const regalo = await obtenerRegaloActivo(req.params.id)
    exigirDueno(regalo, req.user._id, 'Solo el dueño del regalo puede responder preguntas')

    const pregunta = regalo.preguntas.id(req.params.preguntaId)
    if (!pregunta) {
        throw new HttpError(404, 'La pregunta especificada no se encuentra')
    }

    pregunta.respuesta = respuestaValida
    pregunta.respondidaEn = new Date()
    await regalo.save()

    res.status(200).json(formatearPreguntaAnonima(pregunta))
}

module.exports = {
    getMisRegalos,
    getRegalosUsuario,
    getMisCompras,
    createRegalo,
    updateRegalo,
    deleteRegalo,
    comprarRegalo,
    liberarRegalo,
    crearPreguntaAnonima,
    responderPregunta
}
