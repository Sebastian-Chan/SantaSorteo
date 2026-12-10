const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export const fetchApi = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token')

    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    })

    const rawText = await response.text()
    let data = null

    if (rawText) {
        try {
            data = JSON.parse(rawText)
        } catch {
            data = { message: rawText }
        }
    }

    if (!response.ok) {
        // Si había sesión activa y el token expiró o fue invalidado, cerramos sesión localmente
        if (response.status === 401 && token) {
            localStorage.removeItem('token')
            window.dispatchEvent(new Event('auth:unauthorized'))
        }
        throw new Error(data?.message || 'Ocurrió un error en la petición')
    }

    return data
}
