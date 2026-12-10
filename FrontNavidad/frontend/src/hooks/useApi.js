import { useState, useEffect, useCallback } from 'react'
import { fetchApi } from '../services/api'

/**
 * Hook reutilizable para consultas GET con estado de carga derivado, error,
 * cancelación segura al desmontar y función refetch.
 */
export const useApi = (endpoint, { enabled = true, initialData = null, errorMessage } = {}) => {
    const [data, setData] = useState(initialData)
    const [loadedEndpoint, setLoadedEndpoint] = useState(null)
    const [error, setError] = useState('')

    const refetch = useCallback(async () => {
        if (!endpoint) return null
        try {
            const resultado = await fetchApi(endpoint)
            setData(resultado)
            setError('')
            return resultado
        } catch (err) {
            setError(err.message || errorMessage || 'Ocurrió un error al cargar los datos')
            return null
        }
    }, [endpoint, errorMessage])

    useEffect(() => {
        if (!enabled || !endpoint) return

        let activo = true

        fetchApi(endpoint)
            .then((resultado) => {
                if (!activo) return
                setData(resultado)
                setError('')
            })
            .catch((err) => {
                if (!activo) return
                setError(err.message || errorMessage || 'Ocurrió un error al cargar los datos')
            })
            .finally(() => {
                if (activo) setLoadedEndpoint(endpoint)
            })

        return () => {
            activo = false
        }
    }, [endpoint, enabled, errorMessage])

    const loading = Boolean(enabled && endpoint && loadedEndpoint !== endpoint)

    return { data, setData, loading, error, setError, refetch }
}
