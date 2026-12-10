import { createContext, useContext, useState, useEffect } from 'react'
import { fetchApi } from '../services/api'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (token) {
            fetchApi('/users/data')
                .then(data => setUser(data))
                .catch(() => localStorage.removeItem('token'))
                .finally(() => setLoading(false))
        } else {
            setLoading(false)
        }
    }, [])

    const login = async (email, password) => {
        const data = await fetchApi('/users/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        })
        localStorage.setItem('token', data.token)
        setUser(data)
    }

    const register = async (name, email, password, codigoFamilia) => {
        const data = await fetchApi('/users/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password, codigoFamilia })
        })
        localStorage.setItem('token', data.token)
        setUser(data)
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

export const useAuth = () => useContext(AuthContext)