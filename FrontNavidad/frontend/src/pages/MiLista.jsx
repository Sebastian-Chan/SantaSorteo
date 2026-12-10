import { useState, useEffect } from 'react'
import { fetchApi } from '../services/api'
import {
    PRIORIDADES,
    getPrioridadInfo,
    formatearPrecio,
    esEnlaceSeguro
} from '../utils/prioridades'

const INITIAL_FORM = {
    titulo: '',
    descripcion: '',
    enlace: '',
    precioAprox: '',
    prioridad: 2
}

const ordenarRegalos = (lista) =>
    [...lista].sort((a, b) => {
        const diffPrioridad = (b.prioridad ?? 2) - (a.prioridad ?? 2)
        if (diffPrioridad !== 0) return diffPrioridad
        return new Date(b.createdAt) - new Date(a.createdAt)
    })

export default function MiLista() {
    const [regalos, setRegalos] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [form, setForm] = useState(INITIAL_FORM)
    const [editandoId, setEditandoId] = useState(null)
    const [guardando, setGuardando] = useState(false)
    const [formError, setFormError] = useState('')
    const [confirmarEliminarId, setConfirmarEliminarId] = useState(null)
    const [eliminandoId, setEliminandoId] = useState(null)

    useEffect(() => {
        fetchApi('/regalos/mios')
            .then((data) => {
                setRegalos(ordenarRegalos(data))
                setLoading(false)
            })
            .catch((err) => {
                setError(err.message || 'Error al cargar tu lista de deseos')
                setLoading(false)
            })
    }, [])

    const handleChange = (e) => {
        const { name, value } = e.target
        setForm((prev) => ({
            ...prev,
            [name]: name === 'prioridad' ? Number(value) : value
        }))
    }

    const cancelarEdicion = () => {
        setEditandoId(null)
        setForm(INITIAL_FORM)
        setFormError('')
    }

    const iniciarEdicion = (regalo) => {
        setEditandoId(regalo._id)
        setForm({
            titulo: regalo.titulo || '',
            descripcion: regalo.descripcion || '',
            enlace: regalo.enlace || '',
            precioAprox: regalo.precioAprox ?? '',
            prioridad: regalo.prioridad ?? 2
        })
        setFormError('')
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setFormError('')

        const tituloLimpio = form.titulo.trim()
        if (!tituloLimpio) {
            setFormError('Por favor escribe el nombre del regalo.')
            return
        }

        const enlaceLimpio = form.enlace.trim()
        if (enlaceLimpio && !esEnlaceSeguro(enlaceLimpio)) {
            setFormError('El enlace debe comenzar con http:// o https://')
            return
        }

        let precioPayload = null
        if (form.precioAprox !== '' && form.precioAprox !== null) {
            const num = Number(form.precioAprox)
            if (!Number.isFinite(num) || num < 0) {
                setFormError('El precio aproximado debe ser un número mayor o igual a 0.')
                return
            }
            precioPayload = num
        }

        const payload = {
            titulo: tituloLimpio,
            descripcion: form.descripcion.trim(),
            enlace: enlaceLimpio,
            precioAprox: precioPayload,
            prioridad: Number(form.prioridad)
        }

        setGuardando(true)
        try {
            if (editandoId) {
                const actualizado = await fetchApi(`/regalos/${editandoId}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload)
                })
                setRegalos((prev) =>
                    ordenarRegalos(prev.map((r) => (r._id === editandoId ? actualizado : r)))
                )
                setEditandoId(null)
            } else {
                const creado = await fetchApi('/regalos', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                })
                setRegalos((prev) => ordenarRegalos([creado, ...prev]))
            }
            setForm(INITIAL_FORM)
        } catch (err) {
            setFormError(err.message || 'No se pudo guardar el regalo')
        } finally {
            setGuardando(false)
        }
    }

    const handleEliminar = async (id) => {
        setEliminandoId(id)
        try {
            await fetchApi(`/regalos/${id}`, { method: 'DELETE' })
            setRegalos((prev) => prev.filter((r) => r._id !== id))
            if (editandoId === id) {
                cancelarEdicion()
            }
        } catch (err) {
            setError(err.message || 'No se pudo eliminar el regalo')
        } finally {
            setEliminandoId(null)
            setConfirmarEliminarId(null)
        }
    }

    return (
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Mi Lista de Deseos ✨</h1>
                <p className="text-gray-400 mt-1 text-sm">
                    Agrega los regalos que te gustaría recibir. Para no arruinar la sorpresa, aquí nunca verás si alguien ya apartó alguno.
                </p>
            </div>

            {/* Formulario de creación / edición */}
            <section className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-lg mb-8">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-white">
                        {editandoId ? 'Editar regalo' : 'Agregar nuevo regalo'}
                    </h2>
                    {editandoId && (
                        <button
                            type="button"
                            onClick={cancelarEdicion}
                            className="text-xs text-gray-400 hover:text-white underline cursor-pointer"
                        >
                            Cancelar edición
                        </button>
                    )}
                </div>

                {formError && (
                    <div className="mb-4 p-3 bg-red-500/10 border border-red-500 text-red-400 text-sm rounded-lg">
                        {formError}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                                Nombre del regalo *
                            </label>
                            <input
                                type="text"
                                name="titulo"
                                value={form.titulo}
                                onChange={handleChange}
                                required
                                maxLength={150}
                                placeholder="Ej. Audífonos inalámbricos"
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                                Prioridad
                            </label>
                            <select
                                name="prioridad"
                                value={form.prioridad}
                                onChange={handleChange}
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                            >
                                {PRIORIDADES.map((p) => (
                                    <option key={p.valor} value={p.valor}>
                                        {p.valor} — {p.etiqueta}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                            Descripción (talla, color, detalles)
                        </label>
                        <textarea
                            name="descripcion"
                            value={form.descripcion}
                            onChange={handleChange}
                            rows={2}
                            maxLength={1000}
                            placeholder="Ej. Color negro, talla M..."
                            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500 resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                                Enlace (opcional)
                            </label>
                            <input
                                type="url"
                                name="enlace"
                                value={form.enlace}
                                onChange={handleChange}
                                maxLength={1000}
                                placeholder="https://tienda.com/producto"
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                                Precio aproximado MXN (opcional)
                            </label>
                            <input
                                type="number"
                                name="precioAprox"
                                value={form.precioAprox}
                                onChange={handleChange}
                                min="0"
                                step="any"
                                placeholder="Ej. 500"
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        {editandoId && (
                            <button
                                type="button"
                                onClick={cancelarEdicion}
                                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-lg text-sm font-medium transition cursor-pointer"
                            >
                                Cancelar
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={guardando}
                            className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold transition shadow disabled:opacity-50 cursor-pointer"
                        >
                            {guardando
                                ? 'Guardando...'
                                : editandoId
                                  ? 'Guardar cambios'
                                  : 'Agregar a mi lista'}
                        </button>
                    </div>
                </form>
            </section>

            {/* Listado de regalos propios */}
            {loading && (
                <div className="text-center py-12 text-gray-400">Cargando tu lista...</div>
            )}

            {error && (
                <div className="p-4 mb-6 bg-red-500/10 border border-red-500 text-red-400 rounded-lg text-center text-sm">
                    {error}
                </div>
            )}

            {!loading && !error && regalos.length === 0 && (
                <div className="text-center py-16 bg-gray-800/50 border border-gray-700/70 rounded-xl text-gray-400">
                    Todavía no tienes regalos en tu lista. ¡Agrega tu primer deseo arriba!
                </div>
            )}

            <div className="space-y-4">
                {regalos.map((regalo) => {
                    const prioridadInfo = getPrioridadInfo(regalo.prioridad)
                    const precioFormateado = formatearPrecio(regalo.precioAprox)
                    const tieneEnlaceSeguro = esEnlaceSeguro(regalo.enlace)

                    return (
                        <article
                            key={regalo._id}
                            className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4"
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

                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => iniciarEdicion(regalo)}
                                    className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-lg text-xs font-semibold transition cursor-pointer"
                                >
                                    Editar
                                </button>

                                {confirmarEliminarId === regalo._id ? (
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            disabled={eliminandoId === regalo._id}
                                            onClick={() => handleEliminar(regalo._id)}
                                            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                        >
                                            {eliminandoId === regalo._id ? 'Borrando...' : 'Confirmar'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmarEliminarId(null)}
                                            className="px-2.5 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-xs transition cursor-pointer"
                                        >
                                            No
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmarEliminarId(regalo._id)}
                                        className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 rounded-lg text-xs font-semibold transition cursor-pointer"
                                    >
                                        Eliminar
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
