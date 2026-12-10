const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const { generarAsignaciones } = require('../utils/sorteoAlgorithm')

describe('Algoritmo de Sorteo (Amigo Secreto)', () => {
    it('asigna a todos sin auto-asignaciones ni duplicados', () => {
        const participantes = ['u1', 'u2', 'u3', 'u4', 'u5']

        for (let i = 0; i < 50; i++) {
            const resultado = generarAsignaciones(participantes)
            assert.equal(resultado.length, participantes.length)

            const destinatarios = new Set(resultado.map((r) => r.para))
            assert.equal(destinatarios.size, participantes.length)

            for (const par of resultado) {
                assert.notEqual(par.de, par.para, 'Nadie puede sacarse a sí mismo')
            }
        }
    })

    it('respeta exclusiones mutuas (parejas) en 50 iteraciones', () => {
        const participantes = ['A', 'B', 'C', 'D', 'E', 'F']
        const exclusiones = [
            { de: 'A', a: 'B' },
            { de: 'B', a: 'A' },
            { de: 'C', a: 'D' },
            { de: 'D', a: 'C' }
        ]

        for (let i = 0; i < 50; i++) {
            const resultado = generarAsignaciones(participantes, exclusiones)
            for (const par of resultado) {
                assert.notEqual(par.de, par.para)
                const violada = exclusiones.some(
                    (e) => e.de === par.de && e.a === par.para
                )
                assert.equal(violada, false, `Se violó exclusión ${par.de} -> ${par.para}`)
            }
        }
    })

    it('rechaza sorteos con menos de 2 participantes', () => {
        assert.throws(() => generarAsignaciones(['solo-uno']), /al menos 2 participantes/i)
        assert.throws(() => generarAsignaciones([]), /al menos 2 participantes/i)
    })

    it('lanza error claro cuando las exclusiones hacen el sorteo imposible', () => {
        assert.throws(
            () => generarAsignaciones(['A', 'B'], [{ de: 'A', a: 'B' }]),
            /No es posible realizar el sorteo/i
        )
    })

    it('detiene la búsqueda si se excede el límite de pasos de backtracking', () => {
        assert.throws(
            () => generarAsignaciones(['A', 'B', 'C', 'D'], [], 1),
            /excedió el límite de búsqueda/i
        )
    })
})
