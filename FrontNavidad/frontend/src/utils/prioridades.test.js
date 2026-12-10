import { describe, it, expect } from 'vitest'
import { esEnlaceSeguro, formatearPrecio, getPrioridadInfo } from './prioridades'

describe('utilidades de prioridades y enlaces', () => {
    it('esEnlaceSeguro permite http/https y bloquea protocolos peligrosos', () => {
        expect(esEnlaceSeguro('https://tienda.com/regalo')).toBe(true)
        expect(esEnlaceSeguro('http://ejemplo.com')).toBe(true)
        expect(esEnlaceSeguro('javascript:alert(1)')).toBe(false)
        expect(esEnlaceSeguro('data:text/html,<script>1</script>')).toBe(false)
        expect(esEnlaceSeguro('')).toBe(false)
        expect(esEnlaceSeguro(null)).toBe(false)
        expect(esEnlaceSeguro('no-es-url')).toBe(false)
    })

    it('formatearPrecio formatea números y devuelve null para vacíos/inválidos', () => {
        expect(formatearPrecio(500)).toMatch(/500/)
        expect(formatearPrecio(null)).toBe(null)
        expect(formatearPrecio('')).toBe(null)
        expect(formatearPrecio('abc')).toBe(null)
    })

    it('getPrioridadInfo devuelve la prioridad correcta o Medio por defecto', () => {
        expect(getPrioridadInfo(4).etiqueta).toBe('¡Lo necesito ya!')
        expect(getPrioridadInfo(1).etiqueta).toBe('Bajo')
        expect(getPrioridadInfo(99).valor).toBe(2)
    })
})
