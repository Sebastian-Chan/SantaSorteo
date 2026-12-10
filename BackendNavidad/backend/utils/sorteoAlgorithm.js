const crypto = require('crypto')

const MAX_PASOS_BACKTRACKING = 100_000

const mezclarSeguro = (lista) => {
    const copia = [...lista]
    for (let i = copia.length - 1; i > 0; i--) {
        const j = crypto.randomInt(0, i + 1)
        ;[copia[i], copia[j]] = [copia[j], copia[i]]
    }
    return copia
}

/**
 * Genera un emparejamiento aleatorio (derangement) donde:
 * - Nadie se saca a sí mismo.
 * - Cada participante da exactamente 1 regalo y recibe exactamente 1 regalo.
 * - Se respetan todas las exclusiones { de, a } (de no puede sacar a).
 *
 * Usa backtracking con heurística MRV (más restringido primero) y orden aleatorio
 * criptográfico con límite de pasos para evitar bloqueos del event loop.
 */
const generarAsignaciones = (participanteIds, exclusiones = [], maxPasos = MAX_PASOS_BACKTRACKING) => {
    const ids = [...new Set(participanteIds.map((id) => id.toString()))]

    if (ids.length < 2) {
        throw new Error('Se necesitan al menos 2 participantes para ejecutar el sorteo')
    }

    const prohibidos = new Map()
    for (const id of ids) {
        prohibidos.set(id, new Set([id]))
    }

    for (const exc of exclusiones) {
        if (!exc?.de || !exc?.a) continue
        const de = exc.de.toString()
        const a = exc.a.toString()
        if (prohibidos.has(de) && prohibidos.has(a)) {
            prohibidos.get(de).add(a)
        }
    }

    const candidatosPorPersona = new Map()
    for (const id of ids) {
        const bloqueados = prohibidos.get(id)
        const validos = ids.filter((candidato) => !bloqueados.has(candidato))
        if (validos.length === 0) {
            throw new Error(
                'No es posible realizar el sorteo: un participante quedó sin destinatarios posibles por las exclusiones'
            )
        }
        candidatosPorPersona.set(id, mezclarSeguro(validos))
    }

    const ordenParticipantes = mezclarSeguro(ids).sort(
        (a, b) => candidatosPorPersona.get(a).length - candidatosPorPersona.get(b).length
    )

    const usados = new Set()
    const resultado = new Map()
    let pasos = 0
    let limiteExcedido = false

    const resolver = (indice) => {
        if (indice === ordenParticipantes.length) {
            return true
        }

        if (++pasos > maxPasos) {
            limiteExcedido = true
            return false
        }

        const persona = ordenParticipantes[indice]
        const candidatos = candidatosPorPersona.get(persona)

        for (const candidato of candidatos) {
            if (usados.has(candidato)) continue

            usados.add(candidato)
            resultado.set(persona, candidato)

            if (resolver(indice + 1)) {
                return true
            }

            usados.delete(candidato)
            resultado.delete(persona)

            if (limiteExcedido) {
                return false
            }
        }

        return false
    }

    if (!resolver(0)) {
        if (limiteExcedido) {
            throw new Error(
                'El sorteo excedió el límite de búsqueda por demasiadas exclusiones. Reduce alguna exclusión e intenta de nuevo.'
            )
        }
        throw new Error(
            'No existe una combinación válida con las exclusiones configuradas. Reduce alguna exclusión e intenta de nuevo.'
        )
    }

    return ids.map((de) => ({
        de,
        para: resultado.get(de)
    }))
}

module.exports = {
    generarAsignaciones,
    MAX_PASOS_BACKTRACKING
}
