import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchApi } from './api'

describe('fetchApi', () => {
    beforeEach(() => {
        localStorage.clear()
        vi.restoreAllMocks()
    })

    it('envía Authorization Bearer cuando existe token en localStorage', async () => {
        localStorage.setItem('token', 'mi-jwt')
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            text: async () => JSON.stringify({ ok: true })
        })
        vi.stubGlobal('fetch', fetchMock)

        const res = await fetchApi('/users/data')
        expect(res).toEqual({ ok: true })
        expect(fetchMock).toHaveBeenCalledWith(
            expect.stringMatching(/\/users\/data$/),
            expect.objectContaining({
                headers: expect.objectContaining({
                    Authorization: 'Bearer mi-jwt',
                    'Content-Type': 'application/json'
                })
            })
        )
    })

    it('limpia token y dispara auth:unauthorized en respuesta 401 con sesión activa', async () => {
        localStorage.setItem('token', 'token-expirado')
        const listener = vi.fn()
        window.addEventListener('auth:unauthorized', listener)

        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: false,
                status: 401,
                text: async () => JSON.stringify({ message: 'Token inválido' })
            })
        )

        await expect(fetchApi('/users/data')).rejects.toThrow('Token inválido')
        expect(localStorage.getItem('token')).toBe(null)
        expect(listener).toHaveBeenCalledTimes(1)

        window.removeEventListener('auth:unauthorized', listener)
    })
})
