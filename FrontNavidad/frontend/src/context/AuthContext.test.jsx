import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act, cleanup } from '@testing-library/react'
import { AuthProvider, useAuth } from './AuthContext'

function Consumer() {
    const { user, login, register, logout } = useAuth()
    return (
        <div>
            <span data-testid="user">{user ? user.name : 'anon'}</span>
            <button onClick={() => login('a@b.com', 'password123')}>login</button>
            <button onClick={() => register('Nuevo', 'n@b.com', 'password123', 'FAM')}>
                register
            </button>
            <button onClick={logout}>logout</button>
        </div>
    )
}

describe('AuthContext', () => {
    beforeEach(() => {
        localStorage.clear()
        vi.restoreAllMocks()
    })

    afterEach(() => {
        cleanup()
    })

    it('login guarda token y actualiza usuario; logout limpia sesión', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                status: 200,
                text: async () =>
                    JSON.stringify({
                        _id: '1',
                        name: 'Ana',
                        email: 'a@b.com',
                        esAdmin: false,
                        aprobado: true,
                        token: 'jwt-123'
                    })
            })
        )

        render(
            <AuthProvider>
                <Consumer />
            </AuthProvider>
        )

        expect(screen.getByTestId('user').textContent).toBe('anon')

        await act(async () => {
            screen.getByText('login').click()
        })

        expect(screen.getByTestId('user').textContent).toBe('Ana')
        expect(localStorage.getItem('token')).toBe('jwt-123')

        await act(async () => {
            screen.getByText('logout').click()
        })

        expect(screen.getByTestId('user').textContent).toBe('anon')
        expect(localStorage.getItem('token')).toBe(null)
    })

    it('register con pendienteAprobacion no guarda token ni autentica', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                status: 201,
                text: async () =>
                    JSON.stringify({
                        _id: '2',
                        name: 'Nuevo',
                        email: 'n@b.com',
                        aprobado: false,
                        pendienteAprobacion: true,
                        message: 'Pendiente'
                    })
            })
        )

        render(
            <AuthProvider>
                <Consumer />
            </AuthProvider>
        )

        await act(async () => {
            screen.getByText('register').click()
        })

        expect(screen.getByTestId('user').textContent).toBe('anon')
        expect(localStorage.getItem('token')).toBe(null)
    })
})
