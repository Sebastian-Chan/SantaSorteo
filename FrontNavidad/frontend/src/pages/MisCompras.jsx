import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { fetchApi } from '../services/api'
import {
    getPrioridadInfo,
    formatearPrecio,
    esEnlaceSeguro
} from '../utils/prioridades'

export default function MisCompras() {
    const [compras, setCompras] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [accionError, setAccionError] = useState('')
    const [liberandoId, setLiberandoId] = useState(null)
    const [confirmarLiberarId, setConfirmarLiberarId] = useState(null)

    useEffect(() => {
        let activo = true

        fetchApi('/regalos/mis-compras')
            .then((data) => {
                if (!activo) return
                setCompras(data)
                setError('')
            })
            .catch((err) => {
                if (!activo) return
                setError(err.message || 'No se pudieron cargar tus compras')
            })
            .finally(() => {
                if (activo) setLoading(false)
            })

        return () => {
            activo = false
        }
    }, [])

    const handleLiberar = async (regaloId) => {
        setAccionError('')
        setLiberandoId(regaloId)
        try {
            await fetchApi(`/regalos/${regaloId}/liberar`, { method: 'PUT' })
            setCompras((prev) => prev.filter((item) => item._id !== regaloId))
        } catch (err) {
            setAccionError(err.message || 'No se pudo liberar el regalo')
        } finally {
            setLiberandoId(null)
            setConfirmarLiberarId(null)
        }
    }

    const totalPresupuesto = compras.reduce((acumulado, item) => {
        const precio = Number(item.precioAprox)
        return Number.isFinite(precio) && precio > 0 ? acumulado + precio : acumulado
    }, 0)

    const comprasSinPrecio = compras.filter(
        (item) => item.precioAprox === null || item.precioAprox === undefined
    ).length

    return (
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Mis Compras 🛍️</h1>
                <p className="text-gray-400 mt-1 text-sm">
                    Aquí puedes llevar el control de los regalos que ya apartaste para tus familiares y tu presupuesto estimado.
                </p>
            </div>

            {/* Tarjetas de resumen */}
            {!loading && !error && (
                <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                    <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow">
                        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                            Regalos apartados
                        </span>
                        <p className="text-3xl font-bold text-white mt-1">{compras.length}</p>
                    </div>

                    <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow">
                        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                            Presupuesto estimado total
                        </span>
                        <p className="text-3xl font-bold text-emerald-400 mt-1">
                            {formatearPrecio(totalPresupuesto)}
                        </p>
                        {comprasSinPrecio > 0 && (
                            <p className="text-xs text-gray-400 mt-1">
                                * {comprasSinPrecio}{' '}
                                {comprasSinPrecio === 1
                                    ? 'regalo no tiene precio aproximado'
                                    : 'regalos no tienen precio aproximado'}
                            </p>
                        )}
                    </div>
                </section>
            )}

            {accionError && (
                <div className="p-4 mb-6 bg-red-500/10 border border-red-500 text-red-400 rounded-lg text-sm">
                    {accionError}
                </div>
            )}

            {loading && (
                <div className="text-center py-16 text-gray-400">Cargando tus compras...</div>
            )}

            {error && (
                <div className="p-4 mb-6 bg-red-500/10 border border-red-500 text-red-400 rounded-lg text-center text-sm">
                    {error}
                </div>
            )}

            {!loading && !error && compras.length === 0 && (
                <div className="text-center py-16 bg-gray-800/50 border border-gray-700/70 rounded-xl space-y-4">
                    <p className="text-gray-400">Todavía no has apartado ningún regalo.</p>
                    <Link
                        to="/familia"
                        className="inline-block px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition"
                    >
                        Explorar listas de la familia →
                    </Link>
                </div>
            )}

            <div className="space-y-4">
                {compras.map((regalo) => {
                    const prioridadInfo = getPrioridadInfo(regalo.prioridad)
                    const precioFormateado = formatearPrecio(regalo.precioAprox)
                    const tieneEnlaceSeguro = esEnlaceSeguro(regalo.enlace)
                    const destinatarioId =
                        regalo.user && typeof regalo.user === 'object'
                            ? regalo.user._id
                            : regalo.user
                    const destinatarioNombre =
                        regalo.user && typeof regalo.user === 'object'
                            ? regalo.user.name
                            : 'Familiar'
                    const estaLiberando = liberandoId === regalo._id

                    return (
                        <article
                            key={regalo._id}
                            className={`bg-gray-800 rounded-xl p-5 shadow border flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 ${
                                regalo.archivado ? 'border-amber-500/50' : 'border-gray-700'
                            }`}
                        >
                            <div className="space-y-2 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-semibold text-red-300 bg-red-500/15 border border-red-500/30 px-2.5 py-0.5 rounded-full">
                                        Para: {destinatarioNombre}
                                    </span>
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

                                <h3 className="text-lg font-semibold text-white break-words">
                                    {regalo.titulo}
                                </h3>

                                {regalo.archivado && (
                                    <div className="p-2.5 bg-amber-500/10 border border-amber-500/40 rounded-lg text-xs text-amber-300">
                                        ⚠️ {destinatarioNombre} quitó este regalo de su lista después de que lo apartaste. Si aún no lo compras, puedes liberarlo.
                                    </div>
                                )}

                                {regalo.descripcion && (
                                    <p className="text-sm text-gray-300 whitespace-pre-line break-words">
                                        {regalo.descripcion}
                                    </p>
                                )}

                                <div className="flex flex-wrap items-center gap-4 pt-1">
                                    {tieneEnlaceSeguro && (
                                        <a
                                            href={regalo.enlace}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs text-red-400 hover:text-red-300 underline"
                                        >
                                            Ver enlace de referencia ↗
                                        </a>
                                    )}

                                    {destinatarioId && (
                                        <Link
                                            to={`/familia/${destinatarioId}`}
                                            state={{ memberName: destinatarioNombre }}
                                            className="text-xs text-gray-400 hover:text-white underline"
                                        >
                                            Ver lista de {destinatarioNombre}
                                        </Link>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                {confirmarLiberarId === regalo._id ? (
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            disabled={estaLiberando}
                                            onClick={() => handleLiberar(regalo._id)}
                                            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                        >
                                            {estaLiberando ? 'Liberando...' : 'Confirmar'}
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
                                        className="px-3 py-1.5 bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/30 rounded-lg text-xs font-semibold transition cursor-pointer"
                                    >
                                        Liberar regalo
                                    </button>
                                )}
                            </div>
                        </article>
                    )
                })}
            </div>
        </main>
    )
}
