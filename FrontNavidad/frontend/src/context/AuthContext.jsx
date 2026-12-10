import { createContext, useContext, useState, useEffect } from 'react'
import { fetchApi } from '../services/api'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')))

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (token) {
            fetchApi('/users/data')
                .then((data) => setUser(data))
                .catch(() => {
                    localStorage.removeItem('token')
                    setUser(null)
                })
                .finally(() => setLoading(false))
        }

        const handleUnauthorized = () => setUser(null)
        window.addEventListener('auth:unauthorized', handleUnauthorized)
        return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
    }, [])

    const aplicarSesion = (data) => {
        localStorage.setItem('token', data.token)
        setUser({
            _id: data._id,
            name: data.name,
            email: data.email,
            esAdmin: Boolean(data.esAdmin),
            aprobado: Boolean(data.aprobado || data.esAdmin)
        })
    }

    const login = async (email, password) => {
        const data = await fetchApi('/users/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        })
        aplicarSesion(data)
        return data
    }

    const register = async (name, email, password, codigoFamilia) => {
        const data = await fetchApi('/users/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password, codigoFamilia })
        })
        if (data?.token && !data.pendienteAprobacion) {
            aplicarSesion(data)
        }
        return data
    }

    const logout = () => {
        localStorage.removeItem('token')
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
