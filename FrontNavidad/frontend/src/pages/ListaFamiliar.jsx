import { useState, useEffect } from 'react'
import { useParams, useLocation, Link, Navigate } from 'react-router-dom'
import { fetchApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import {
    getPrioridadInfo,
    formatearPrecio,
    esEnlaceSeguro
} from '../utils/prioridades'

export default function ListaFamiliar() {
    const { userId } = useParams()
    const location = useLocation()
    const { user } = useAuth()

    const [memberName, setMemberName] = useState(location.state?.memberName || '')
    const [regalos, setRegalos] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [accionError, setAccionError] = useState('')
    const [procesandoId, setProcesandoId] = useState(null)
    const [confirmarLiberarId, setConfirmarLiberarId] = useState(null)

    const esMiPropioId = Boolean(
        user?._id && userId && user._id.toLowerCase() === userId.toLowerCase()
    )

    const refrescarLista = async () => {
        try {
            const data = await fetchApi(`/regalos/usuario/${userId}`)
            setRegalos(data)
            setError('')
        } catch (err) {
            setError(err.message || 'No se pudo cargar la lista de este familiar')
        }
    }

    useEffect(() => {
        if (esMiPropioId) return

        let activo = true

        fetchApi(`/regalos/usuario/${userId}`)
            .then((data) => {
                if (!activo) return
                setRegalos(data)
                setError('')
            })
            .catch((err) => {
                if (!activo) return
                setError(err.message || 'No se pudo cargar la lista de este familiar')
            })
            .finally(() => {
                if (activo) setLoading(false)
            })

        if (!location.state?.memberName) {
            fetchApi('/users/familia')
                .then((miembros) => {
                    if (!activo) return
                    const encontrado = miembros.find(
                        (m) => m._id.toLowerCase() === userId.toLowerCase()
                    )
                    if (encontrado) setMemberName(encontrado.name)
                })
                .catch(() => {})
        }

        return () => {
            activo = false
        }
    }, [esMiPropioId, userId, location.state?.memberName])

    if (esMiPropioId) {
        return <Navigate to="/mi-lista" replace />
    }

    const handleApartar = async (regaloId) => {
        setAccionError('')
        setProcesandoId(regaloId)
        try {
            const actualizado = await fetchApi(`/regalos/${regaloId}/comprar`, {
                method: 'PUT'
            })
            setRegalos((prev) =>
                prev.map((r) => (r._id === regaloId ? actualizado : r))
            )
        } catch (err) {
            setAccionError(err.message || 'No se pudo apartar el regalo')
            // Refrescamos por si otro familiar lo apartó justo antes
            refrescarLista()
        } finally {
            setProcesandoId(null)
        }
    }

    const handleLiberar = async (regaloId) => {
        setAccionError('')
        setProcesandoId(regaloId)
        try {
            const resultado = await fetchApi(`/regalos/${regaloId}/liberar`, {
                method: 'PUT'
            })
            if (resultado?.eliminado) {
                setRegalos((prev) => prev.filter((r) => r._id !== regaloId))
            } else {
                setRegalos((prev) =>
                    prev.map((r) => (r._id === regaloId ? resultado : r))
                )
            }
        } catch (err) {
            setAccionError(err.message || 'No se pudo liberar el regalo')
        } finally {
            setProcesandoId(null)
            setConfirmarLiberarId(null)
        }
    }

    return (
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-6">
                <Link
                    to="/familia"
                    className="inline-flex items-center text-sm text-gray-400 hover:text-white transition"
                >
                    ← Volver a Familia
                </Link>
            </div>

            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">
                    Lista de {memberName || 'tu familiar'} 🎁
                </h1>
                <p className="text-gray-400 mt-1 text-sm">
                    Aparta el regalo que planeas comprar para que nadie más lo repita.
                </p>
            </div>

            {accionError && (
                <div className="p-4 mb-6 bg-red-500/10 border border-red-500 text-red-400 rounded-lg text-sm">
                    {accionError}
                </div>
            )}

            {loading && (
                <div className="text-center py-16 text-gray-400">Cargando lista de deseos...</div>
            )}

            {error && (
                <div className="p-4 mb-6 bg-red-500/10 border border-red-500 text-red-400 rounded-lg text-center text-sm">
                    {error}
                </div>
            )}

            {!loading && !error && regalos.length === 0 && (
                <div className="text-center py-16 bg-gray-800/50 border border-gray-700/70 rounded-xl text-gray-400">
                    {memberName || 'Este familiar'} todavía no ha agregado regalos a su lista.
                </div>
            )}

            <div className="space-y-4">
                {regalos.map((regalo) => {
                    const prioridadInfo = getPrioridadInfo(regalo.prioridad)
                    const precioFormateado = formatearPrecio(regalo.precioAprox)
                    const tieneEnlaceSeguro = esEnlaceSeguro(regalo.enlace)

                    const comprador = regalo.compradoPor
                    const compradorId =
                        comprador && typeof comprador === 'object' ? comprador._id : comprador
                    const compradorNombre =
                        comprador && typeof comprador === 'object' ? comprador.name : 'otro familiar'

                    const apartadoPorMi = Boolean(
                        compradorId && user?._id && compradorId === user._id
                    )
                    const apartadoPorOtro = Boolean(compradorId && !apartadoPorMi)
                    const estaProcesando = procesandoId === regalo._id

                    return (
                        <article
                            key={regalo._id}
                            className={`rounded-xl p-5 shadow border transition flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 ${
                                apartadoPorOtro
                                    ? 'bg-gray-800/50 border-gray-700/60 opacity-80'
                                    : apartadoPorMi
                                      ? 'bg-gray-800 border-emerald-500/40'
                                      : 'bg-gray-800 border-gray-700'
                            }`}
                        >
                            <div className="space-y-2 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="text-lg font-semibold text-white break-words">
                                        {regalo.titulo}
                                    </h3>
                                    <span
                                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${prioridadInfo.badgeClass}`}
                                    >
                                        {prioridadInfo.etiqueta}
                                    </span>
                                    {precioFormateado && (
                                        <span className="text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                                            ~ {precioFormateado}
                                        </span>
                                    )}
                                </div>

                                {regalo.descripcion && (
                                    <p className="text-sm text-gray-300 whitespace-pre-line break-words">
                                        {regalo.descripcion}
                                    </p>
                                )}

                                {tieneEnlaceSeguro && (
                                    <a
                                        href={regalo.enlace}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-block text-xs text-red-400 hover:text-red-300 underline"
                                    >
                                        Ver enlace de referencia ↗
                                    </a>
                                )}
                            </div>

                            <div className="flex flex-col sm:items-end gap-2 shrink-0">
                                {!compradorId && (
                                    <button
                                        type="button"
                                        disabled={estaProcesando}
                                        onClick={() => handleApartar(regalo._id)}
                                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition shadow disabled:opacity-50 cursor-pointer"
                                    >
                                        {estaProcesando ? 'Apartando...' : 'Apartar regalo 🎁'}
                                    </button>
                                )}

                                {apartadoPorMi && (
                                    <>
                                        <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full">
                                            ✓ Lo apartaste tú
                                        </span>
                                        {confirmarLiberarId === regalo._id ? (
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    disabled={estaProcesando}
                                                    onClick={() => handleLiberar(regalo._id)}
                                                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                                >
                                                    {estaProcesando ? 'Liberando...' : 'Confirmar'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setConfirmarLiberarId(null)}
                                                    className="px-2.5 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-xs transition cursor-pointer"
                                                >
                                                    No
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setConfirmarLiberarId(regalo._id)}
                                                className="text-xs text-gray-400 hover:text-amber-300 underline cursor-pointer"
                                            >
                                                Liberar regalo
                                            </button>
                                        )}
                                    </>
                                )}

                                {apartadoPorOtro && (
                                    <span className="text-xs font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-full">
                                        Apartado por {compradorNombre}
                                    </span>
                                )}
                            </div>
                        </article>
                    )
                })}
            </div>
        </main>
    )
}
