import { useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchApi } from '../services/api'
import { useApi } from '../hooks/useApi'
import { formatearPrecio } from '../utils/prioridades'
import RegaloCard from '../components/RegaloCard'
import { PixelBagIcon, PixelWarningIcon } from '../components/christmas/PixelIcons'

export default function MisCompras() {
    const {
        data: compras,
        setData: setCompras,
        loading,
        error
    } = useApi('/regalos/mis-compras', {
        initialData: [],
        errorMessage: 'No se pudieron cargar tus compras'
    })

    const [accionError, setAccionError] = useState('')
    const [liberandoId, setLiberandoId] = useState(null)
    const [confirmarLiberarId, setConfirmarLiberarId] = useState(null)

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
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-10">
            <div className="mb-8">
                <div className="flex items-center gap-2.5">
                    <PixelBagIcon className="w-7 h-7" />
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight ss-text">
                        Mis Compras
                    </h1>
                </div>
                <p className="ss-text-muted mt-1 text-sm">
                    Aquí puedes llevar el control de los regalos que ya apartaste para tus
                    familiares y tu presupuesto estimado.
                </p>
            </div>

            {!loading && !error && (
                <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                    <div className="ss-glass rounded-2xl p-5">
                        <span className="text-xs font-semibold uppercase tracking-wider ss-text-muted">
                            Regalos apartados
                        </span>
                        <p className="font-display text-3xl font-extrabold ss-text mt-1">
                            {compras.length}
                        </p>
                    </div>

                    <div className="ss-glass rounded-2xl p-5">
                        <span className="text-xs font-semibold uppercase tracking-wider ss-text-muted">
                            Presupuesto estimado total
                        </span>
                        <p
                            className="font-display text-3xl font-extrabold mt-1"
                            style={{ color: 'var(--ss-pine)' }}
                        >
                            {formatearPrecio(totalPresupuesto)}
                        </p>
                        {comprasSinPrecio > 0 && (
                            <p className="text-xs ss-text-muted mt-1">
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
                <div className="p-4 mb-6 ss-alert-error rounded-xl text-sm">{accionError}</div>
            )}

            {loading && (
                <div className="text-center py-16 ss-text-muted">Cargando tus compras...</div>
            )}

            {error && (
                <div className="p-4 mb-6 ss-alert-error rounded-xl text-center text-sm">
                    {error}
                </div>
            )}

            {!loading && !error && compras.length === 0 && (
                <div className="text-center py-16 ss-glass-soft rounded-2xl space-y-4">
                    <p className="ss-text-muted">Todavía no has apartado ningún regalo.</p>
                    <Link
                        to="/familia"
                        className="ss-btn-primary inline-block px-5 py-2.5 rounded-xl text-sm font-bold"
                    >
                        Explorar listas de la familia →
                    </Link>
                </div>
            )}

            <div className="space-y-4">
                {compras.map((regalo) => {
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
                        <RegaloCard
                            key={regalo._id}
                            regalo={regalo}
                            className={`ss-glass rounded-2xl p-5 ${
                                regalo.archivado ? 'ring-1 ring-amber-500/50' : ''
                            }`}
                            extraHeader={
                                <span
                                    className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full"
                                    style={{
                                        background: 'var(--ss-crimson-soft)',
                                        color: 'var(--ss-crimson)',
                                        border: '1px solid var(--ss-danger-border)'
                                    }}
                                >
                                    Para: {destinatarioNombre}
                                </span>
                            }
                            extraContent={
                                <>
                                    {regalo.archivado && (
                                        <div className="p-2.5 ss-alert-warn rounded-xl text-xs flex items-start gap-2">
                                            <PixelWarningIcon className="w-4 h-4 mt-0.5 shrink-0" />
                                            <span>
                                                {destinatarioNombre} quitó este regalo de su lista
                                                después de que lo apartaste. Si aún no lo compras,
                                                puedes liberarlo.
                                            </span>
                                        </div>
                                    )}
                                    {destinatarioId && (
                                        <div>
                                            <Link
                                                to={`/familia/${destinatarioId}`}
                                                state={{ memberName: destinatarioNombre }}
                                                className="text-xs ss-text-muted hover:underline"
                                            >
                                                Ver lista de {destinatarioNombre}
                                            </Link>
                                        </div>
                                    )}
                                </>
                            }
                            acciones={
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
                                                className="ss-btn-secondary px-2.5 py-1.5 rounded-lg text-xs cursor-pointer"
                                            >
                                                No
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setConfirmarLiberarId(regalo._id)}
                                            className="ss-alert-warn px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
                                        >
                                            Liberar regalo
                                        </button>
                                    )}
                                </div>
                            }
                        />
                    )
                })}
            </div>
        </main>
    )
}
