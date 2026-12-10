const mongoose = require('mongoose')
const Sorteo = require('../models/sorteoModel')
const User = require('../models/usersModel')
const HttpError = require('../utils/HttpError')
const { validarTextoRequerido, validarMontoOpcional } = require('../utils/validators')
const { MAX_LONGITUD_TITULO_SORTEO, FILTRO_USUARIO_ACTIVO } = require('../utils/constants')
const { generarAsignaciones } = require('../utils/sorteoAlgorithm')

const obtenerOCrearSorteo = () =>
    Sorteo.findOneAndUpdate(
        { clave: 'principal' },
        { $setOnInsert: { clave: 'principal' } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    )

const serializarSorteo = (sorteo, { incluirExclusiones = false, totalParticipantes } = {}) => {
    const respuesta = {
        titulo: sorteo.titulo,
        presupuestoMin: sorteo.presupuestoMin,
        presupuestoMax: sorteo.presupuestoMax,
        fechaIntercambio: sorteo.fechaIntercambio,
        estado: sorteo.estado,
        sorteadoEn: sorteo.sorteadoEn
    }

    if (totalParticipantes !== undefined) {
        respuesta.totalParticipantes = totalParticipantes
    }

    if (incluirExclusiones) {
        respuesta.exclusiones = sorteo.exclusiones
    }

    return respuesta
}

// @desc    Obtener estado general del sorteo (NUNCA devuelve asignaciones)
// @route   GET /api/sorteo/estado
const getEstadoSorteo = async (req, res) => {
    const [sorteo, totalParticipantes] = await Promise.all([
        obtenerOCrearSorteo(),
        User.countDocuments(FILTRO_USUARIO_ACTIVO)
    ])

    if (req.user.esAdmin) {
        await sorteo.populate(['exclusiones.de', 'exclusiones.a'].map((path) => ({ path, select: 'name' })))
    }

    res.status(200).json(
        serializarSorteo(sorteo, {
            incluirExclusiones: Boolean(req.user.esAdmin),
            totalParticipantes
        })
    )
}

// @desc    Obtener únicamente a quién le tocó regalar al usuario autenticado
// @route   GET /api/sorteo/mi-asignacion
const getMiAsignacion = async (req, res) => {
    const sorteo = await obtenerOCrearSorteo()

    if (sorteo.estado !== 'sorteado') {
        return res.status(200).json({
            sorteado: false,
            asignado: null
        })
    }

    const miEntrada = sorteo.asignaciones.find((a) => a.de.equals(req.user._id))

    if (!miEntrada) {
        return res.status(200).json({
            sorteado: true,
            asignado: null,
            mensaje:
                'No participaste en este sorteo porque te registraste o fuiste aprobado después de su ejecución.'
        })
    }

    const destinatario = await User.findById(miEntrada.para).select('_id name')

    res.status(200).json({
        sorteado: true,
        asignado: destinatario || null
    })
}

// @desc    Configurar título, presupuesto, fecha y exclusiones del sorteo (solo admin)
// @route   PUT /api/sorteo/config
const actualizarConfigSorteo = async (req, res) => {
    const sorteo = await obtenerOCrearSorteo()
    const { titulo, presupuestoMin, presupuestoMax, fechaIntercambio, exclusiones } = req.body || {}

    if (titulo !== undefined) {
        sorteo.titulo = validarTextoRequerido(
            titulo,
            'El título del intercambio no puede estar vacío',
            MAX_LONGITUD_TITULO_SORTEO,
            'El título'
        )
    }

    if (presupuestoMin !== undefined) {
        sorteo.presupuestoMin = validarMontoOpcional(presupuestoMin, 'El presupuesto mínimo')
    }

    if (presupuestoMax !== undefined) {
        sorteo.presupuestoMax = validarMontoOpcional(presupuestoMax, 'El presupuesto máximo')
    }

    if (
        sorteo.presupuestoMin !== null &&
        sorteo.presupuestoMax !== null &&
        sorteo.presupuestoMax < sorteo.presupuestoMin
    ) {
        throw new HttpError(
            400,
            'El presupuesto máximo no puede ser menor que el presupuesto mínimo'
        )
    }

    if (fechaIntercambio !== undefined) {
        if (fechaIntercambio === null || fechaIntercambio === '') {
            sorteo.fechaIntercambio = null
        } else {
            const fecha = new Date(fechaIntercambio)
            if (Number.isNaN(fecha.getTime())) {
                throw new HttpError(400, 'La fecha del intercambio no es válida')
            }
            sorteo.fechaIntercambio = fecha
        }
    }

    if (exclusiones !== undefined) {
        if (!Array.isArray(exclusiones)) {
            throw new HttpError(400, 'Las exclusiones deben enviarse como una lista')
        }

        const exclusionesLimpias = []
        const vistas = new Set()

        for (const item of exclusiones) {
            if (!item || !mongoose.isValidObjectId(item.de) || !mongoose.isValidObjectId(item.a)) {
                throw new HttpError(
                    400,
                    'Cada exclusión debe contener identificadores de usuario válidos'
                )
            }
            const deStr = item.de.toString()
            const aStr = item.a.toString()
            if (deStr === aStr) continue

            const clavePar = `${deStr}->${aStr}`
            if (!vistas.has(clavePar)) {
                vistas.add(clavePar)
                exclusionesLimpias.push({ de: deStr, a: aStr })
            }
        }

        sorteo.exclusiones = exclusionesLimpias
    }

    await sorteo.save()
    await sorteo.populate(['exclusiones.de', 'exclusiones.a'].map((path) => ({ path, select: 'name' })))

    res.status(200).json(serializarSorteo(sorteo, { incluirExclusiones: true }))
}

// @desc    Ejecutar el sorteo de Amigo Secreto de forma atómica (solo admin)
// @route   POST /api/sorteo/ejecutar
const ejecutarSorteo = async (req, res) => {
    const sorteo = await obtenerOCrearSorteo()

    if (sorteo.estado === 'sorteado') {
        throw new HttpError(
            400,
            'El sorteo ya fue ejecutado. Reinícialo primero si deseas volver a sortear.'
        )
    }

    const participantes = await User.find(FILTRO_USUARIO_ACTIVO).select('_id')
    const ids = participantes.map((u) => u._id.toString())

    let asignaciones
    try {
        asignaciones = generarAsignaciones(ids, sorteo.exclusiones)
    } catch (error) {
        throw new HttpError(400, error.message)
    }

    const sorteoActualizado = await Sorteo.findOneAndUpdate(
        { clave: 'principal', estado: 'abierto' },
        {
            $set: {
                asignaciones,
                estado: 'sorteado',
                sorteadoEn: new Date()
            }
        },
        { new: true }
    )

    if (!sorteoActualizado) {
        throw new HttpError(
            400,
            'El sorteo ya fue ejecutado. Reinícialo primero si deseas volver a sortear.'
        )
    }

    res.status(200).json({
        message:
            '¡Sorteo ejecutado con éxito! Cada familiar ya puede consultar a su amigo secreto.',
        estado: sorteoActualizado.estado,
        sorteadoEn: sorteoActualizado.sorteadoEn,
        totalParticipantes: ids.length
    })
}

// @desc    Reiniciar el sorteo para volver a sortear (solo admin)
// @route   POST /api/sorteo/reiniciar
const reiniciarSorteo = async (req, res) => {
    const sorteo = await obtenerOCrearSorteo()

    sorteo.asignaciones = []
    sorteo.estado = 'abierto'
    sorteo.sorteadoEn = null
    await sorteo.save()

    res.status(200).json({
        message: 'Sorteo reiniciado. Ya puedes ajustar la configuración y volver a sortear.',
        estado: sorteo.estado,
        sorteadoEn: null
    })
}

module.exports = {
    getEstadoSorteo,
    getMiAsignacion,
    actualizarConfigSorteo,
    ejecutarSorteo,
    reiniciarSorteo
}
