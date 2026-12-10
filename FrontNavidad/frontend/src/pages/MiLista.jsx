import { useState } from 'react'
import { fetchApi } from '../services/api'
import { useApi } from '../hooks/useApi'
import { MAX_REGALOS_POR_USUARIO } from '../utils/constants'
import RegaloCard from '../components/RegaloCard'
import PreguntasRegalo from '../components/PreguntasRegalo'
import { PRIORIDADES, esEnlaceSeguro } from '../utils/prioridades'
import { PixelStarIcon } from '../components/christmas/PixelIcons'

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
    const {
        data: regalosRaw,
        setData: setRegalos,
        loading,
        error,
        setError
    } = useApi('/regalos/mios', {
        initialData: [],
        errorMessage: 'Error al cargar tu lista de deseos'
    })
    const regalos = ordenarRegalos(regalosRaw || [])
    const limiteAlcanzado = regalos.length >= MAX_REGALOS_POR_USUARIO
    const [form, setForm] = useState(INITIAL_FORM)
    const [editandoId, setEditandoId] = useState(null)
    const [guardando, setGuardando] = useState(false)
    const [formError, setFormError] = useState('')
    const [confirmarEliminarId, setConfirmarEliminarId] = useState(null)
    const [eliminandoId, setEliminandoId] = useState(null)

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
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-10">
            <div className="mb-8">
                <div className="flex items-center gap-2.5">
                    <PixelStarIcon className="w-6 h-6" />
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight ss-text">
                        Mi Lista de Deseos
                    </h1>
                </div>
                <p className="ss-text-muted mt-1 text-sm">
                    Agrega los regalos que te gustaría recibir. Para no arruinar la sorpresa, aquí
                    nunca verás si alguien ya apartó alguno.
                </p>
            </div>

            {/* Formulario de creación / edición */}
            <section className="ss-glass rounded-2xl p-6 mb-8">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-lg font-bold ss-text">
                        {editandoId
                            ? 'Editar regalo'
                            : `Agregar nuevo regalo (${regalos.length}/${MAX_REGALOS_POR_USUARIO})`}
                    </h2>
                    {editandoId && (
                        <button
                            type="button"
                            onClick={cancelarEdicion}
                            className="text-xs ss-text-muted hover:underline cursor-pointer"
                        >
                            Cancelar edición
                        </button>
                    )}
                </div>

                {formError && (
                    <div className="mb-4 p-3 ss-alert-error text-sm rounded-xl">{formError}</div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold ss-text-muted uppercase tracking-wider mb-1.5">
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
                                className="ss-input w-full px-4 py-2.5 rounded-xl text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold ss-text-muted uppercase tracking-wider mb-1.5">
                                Prioridad
                            </label>
                            <select
                                name="prioridad"
                                value={form.prioridad}
                                onChange={handleChange}
                                className="ss-input w-full px-4 py-2.5 rounded-xl text-sm"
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
                        <label className="block text-xs font-semibold ss-text-muted uppercase tracking-wider mb-1.5">
                            Descripción (talla, color, detalles)
                        </label>
                        <textarea
                            name="descripcion"
                            value={form.descripcion}
                            onChange={handleChange}
                            rows={2}
                            maxLength={1000}
                            placeholder="Ej. Color negro, talla M..."
                            className="ss-input w-full px-4 py-2.5 rounded-xl text-sm resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold ss-text-muted uppercase tracking-wider mb-1.5">
                                Enlace (opcional)
                            </label>
                            <input
                                type="url"
                                name="enlace"
                                value={form.enlace}
                                onChange={handleChange}
                                maxLength={1000}
                                placeholder="https://tienda.com/producto"
                                className="ss-input w-full px-4 py-2.5 rounded-xl text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold ss-text-muted uppercase tracking-wider mb-1.5">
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
                                className="ss-input w-full px-4 py-2.5 rounded-xl text-sm"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        {editandoId && (
                            <button
                                type="button"
                                onClick={cancelarEdicion}
                                className="ss-btn-secondary px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
                            >
                                Cancelar
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={guardando || (!editandoId && limiteAlcanzado)}
                            className="ss-btn-primary px-6 py-2.5 rounded-xl text-sm font-bold disabled:opacity-50 cursor-pointer"
                        >
                            {guardando
                                ? 'Guardando...'
                                : editandoId
                                  ? 'Guardar cambios'
                                  : limiteAlcanzado
                                    ? `Límite alcanzado (${MAX_REGALOS_POR_USUARIO})`
                                    : 'Agregar a mi lista'}
                        </button>
                    </div>
                </form>
            </section>

            {/* Listado de regalos propios */}
            {loading && (
                <div className="text-center py-12 ss-text-muted">Cargando tu lista...</div>
            )}

            {error && (
                <div className="p-4 mb-6 ss-alert-error rounded-xl text-center text-sm">
                    {error}
                </div>
            )}

            {!loading && !error && regalos.length === 0 && (
                <div className="text-center py-16 ss-glass-soft rounded-2xl ss-text-muted">
                    Todavía no tienes regalos en tu lista. ¡Agrega tu primer deseo arriba!
                </div>
            )}

            <div className="space-y-4">
                {regalos.map((regalo) => (
                    <RegaloCard
                        key={regalo._id}
                        regalo={regalo}
                        acciones={
                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => iniciarEdicion(regalo)}
                                    className="ss-btn-secondary px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                                >
                                    Editar
                                </button>

                                {confirmarEliminarId === regalo._id ? (
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            disabled={eliminandoId === regalo._id}
                                            onClick={() => handleEliminar(regalo._id)}
                                            className="ss-btn-primary px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50 cursor-pointer"
                                        >
                                            {eliminandoId === regalo._id
                                                ? 'Borrando...'
                                                : 'Confirmar'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmarEliminarId(null)}
                                            className="ss-btn-secondary px-2.5 py-1.5 rounded-lg text-xs cursor-pointer"
                                        >
                                            No
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmarEliminarId(regalo._id)}
                                        className="px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
                                        style={{
                                            background: 'var(--ss-crimson-soft)',
                                            color: 'var(--ss-crimson)',
                                            border: '1px solid var(--ss-danger-border)'
                                        }}
                                    >
                                        Eliminar
                                    </button>
                                )}
                            </div>
                        }
                        footer={
                            <PreguntasRegalo
                                regaloId={regalo._id}
                                preguntas={regalo.preguntas || []}
                                esDueno
                                onPreguntasChange={(nuevasPreguntas) =>
                                    setRegalos((prev) =>
                                        prev.map((item) =>
                                            item._id === regalo._id
                                                ? { ...item, preguntas: nuevasPreguntas }
                                                : item
                                        )
                                    )
                                }
                            />
                        }
                    />
                ))}
            </div>
        </main>
    )
}
