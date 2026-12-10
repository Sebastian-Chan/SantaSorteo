const mongoose = require('mongoose')
const HttpError = require('./HttpError')
const { PRIORIDADES_VALIDAS, MAX_LONGITUD_ENLACE } = require('./constants')

const validarObjectId = (id, mensaje = 'El identificador proporcionado no es válido') => {
    if (!mongoose.isValidObjectId(id)) {
        throw new HttpError(400, mensaje)
    }
}

const validarTextoRequerido = (valor, mensajeVacio, maxLength, nombreCampo) => {
    if (typeof valor !== 'string' || !valor.trim()) {
        throw new HttpError(400, mensajeVacio)
    }
    const limpio = valor.trim()
    if (maxLength && limpio.length > maxLength) {
        throw new HttpError(400, `${nombreCampo} no puede exceder los ${maxLength} caracteres`)
    }
    return limpio
}

const validarTextoOpcional = (valor, nombreCampo, maxLength) => {
    if (valor === undefined || valor === null) {
        return ''
    }
    if (typeof valor !== 'string') {
        throw new HttpError(400, `${nombreCampo} debe ser texto`)
    }
    const limpio = valor.trim()
    if (maxLength && limpio.length > maxLength) {
        throw new HttpError(400, `${nombreCampo} no puede exceder los ${maxLength} caracteres`)
    }
    return limpio
}

const validarEnlace = (enlace) => {
    if (enlace === undefined || enlace === null || enlace === '') {
        return ''
    }

    if (typeof enlace !== 'string') {
        throw new HttpError(400, 'El enlace debe ser una cadena de texto válida')
    }

    const limpio = enlace.trim()
    if (!limpio) {
        return ''
    }

    if (limpio.length > MAX_LONGITUD_ENLACE) {
        throw new HttpError(400, `El enlace no puede exceder los ${MAX_LONGITUD_ENLACE} caracteres`)
    }

    try {
        const parsed = new URL(limpio)
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            throw new Error('Protocolo no permitido')
        }
        return limpio
    } catch {
        throw new HttpError(
            400,
            'El enlace debe ser una URL válida que comience con http:// o https://'
        )
    }
}

const validarMontoOpcional = (valor, nombreCampo = 'El monto') => {
    if (valor === null || valor === '' || valor === undefined) {
        return null
    }

    const numero = Number(valor)
    if (!Number.isFinite(numero) || numero < 0) {
        throw new HttpError(400, `${nombreCampo} debe ser un número mayor o igual a 0`)
    }

    return numero
}

const validarPrioridad = (prioridad) => {
    const valor = Number(prioridad)
    if (!Number.isInteger(valor) || !PRIORIDADES_VALIDAS.includes(valor)) {
        throw new HttpError(
            400,
            'La prioridad debe ser un número entero entre 1 (Bajo) y 4 (¡Lo necesito ya!)'
        )
    }
    return valor
}

module.exports = {
    validarObjectId,
    validarTextoRequerido,
    validarTextoOpcional,
    validarEnlace,
    validarMontoOpcional,
    validarPrioridad
}
