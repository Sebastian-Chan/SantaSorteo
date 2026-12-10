import { useState, useEffect, useCallback } from 'react'
import { fetchApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatearPrecio } from '../utils/prioridades'
import RevelarAmigo from '../components/sorteo/RevelarAmigo'
import PanelAdminSorteo from '../components/sorteo/PanelAdminSorteo'
import CountdownNavidad from '../components/christmas/CountdownNavidad'
import { PixelSantaHatIcon } from '../components/christmas/PixelIcons'

const formatearFechaInput = (fechaIso) => {
    if (!fechaIso) return ''
    const d = new Date(fechaIso)
    if (Number.isNaN(d.getTime())) return ''
    return d.toISOString().slice(0, 10)
}

const formatearFechaLegible = (fechaIso) => {
    if (!fechaIso) return null
    const d = new Date(fechaIso)
    if (Number.isNaN(d.getTime())) return null
    return new Intl.DateTimeFormat('es-MX', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC'
    }).format(d)
}

export default function Sorteo() {
    const { user } = useAuth()
    const [estadoSorteo, setEstadoSorteo] = useState(null)
    const [asignacionInfo, setAsignacionInfo] = useState(null)
    const [revelado, setRevelado] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [miembros, setMiembros] = useState([])
    const [pendientes, setPendientes] = useState([])
    const [configForm, setConfigForm] = useState({
        titulo: 'Intercambio Navideño',
        presupuestoMin: '',
        presupuestoMax: '',
        fechaIntercambio: ''
    })
    const [exclusiones, setExclusiones] = useState([])

    const sincronizarConfigDesdeEstado = useCallback((estado) => {
        setConfigForm({
            titulo: estado.titulo || 'Intercambio Navideño',
            presupuestoMin: estado.presupuestoMin ?? '',
            presupuestoMax: estado.presupuestoMax ?? '',
            fechaIntercambio: formatearFechaInput(estado.fechaIntercambio)
        })
        if (Array.isArray(estado.exclusiones)) {
            setExclusiones(
                estado.exclusiones
                    .filter((e) => e.de && e.a)
                    .map((e) => ({
                        de: typeof e.de === 'object' ? e.de._id : e.de,
                        deNombre: typeof e.de === 'object' ? e.de.name : '',
                        a: typeof e.a === 'object' ? e.a._id : e.a,
                        aNombre: typeof e.a === 'object' ? e.a.name : ''
                    }))
            )
        }
    }, [])

    const obtenerDatosSorteo = useCallback(async () => {
        const promesas = [fetchApi('/sorteo/estado'), fetchApi('/sorteo/mi-asignacion')]
        if (user?.esAdmin) {
            promesas.push(fetchApi('/users/familia'), fetchApi('/users/pendientes'))
        }
        return Promise.all(promesas)
    }, [user?.esAdmin])

    const aplicarDatosSorteo = useCallback(
        ([estado, miAsignacion, listaMiembros, listaPendientes]) => {
            setEstadoSorteo(estado)
            setAsignacionInfo(miAsignacion)
            if (user?.esAdmin) {
                sincronizarConfigDesdeEstado(estado)
                if (Array.isArray(listaMiembros)) setMiembros(listaMiembros)
                if (Array.isArray(listaPendientes)) setPendientes(listaPendientes)
            }
        },
        [user?.esAdmin, sincronizarConfigDesdeEstado]
    )

    useEffect(() => {
        let activo = true
        obtenerDatosSorteo()
            .then((resultados) => {
                if (!activo) return
                aplicarDatosSorteo(resultados)
                setError('')
            })
            .catch((err) => {
                if (activo) setError(err.message || 'No se pudo cargar la información del sorteo')
            })
            .finally(() => {
                if (activo) setLoading(false)
            })

        return () => {
            activo = false
        }
    }, [obtenerDatosSorteo, aplicarDatosSorteo])

    const handleConfigGuardada = (actualizado) => {
        setEstadoSorteo((prev) => ({ ...prev, ...actualizado }))
        sincronizarConfigDesdeEstado(actualizado)
    }

    const handleSorteoActualizado = async () => {
        setRevelado(false)
        const resultados = await obtenerDatosSorteo()
        aplicarDatosSorteo(resultados)
    }

    const fechaLegible = formatearFechaLegible(estadoSorteo?.fechaIntercambio)
    const minFormateado = formatearPrecio(estadoSorteo?.presupuestoMin)
    const maxFormateado = formatearPrecio(estadoSorteo?.presupuestoMax)

    return (
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-10 space-y-7">
            <div className="text-center">
                <div className="inline-flex items-center justify-center gap-2.5">
                    <PixelSantaHatIcon className="w-7 h-7" />
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight ss-text">
                        {estadoSorteo?.titulo || 'Sorteo de Amigo Secreto'}
                    </h1>
                </div>
                <p className="ss-text-muted mt-2 text-sm">
                    Descubre en privado a quién te tocó regalar esta Navidad.
                </p>
            </div>

            {loading && <div className="text-center py-16 ss-text-muted">Cargando sorteo...</div>}

            {error && (
                <div className="p-4 ss-alert-error rounded-xl text-center text-sm">{error}</div>
            )}

            {!loading && !error && estadoSorteo && (
                <>
                    <CountdownNavidad
                        fechaIntercambio={estadoSorteo.fechaIntercambio}
                        titulo={estadoSorteo.titulo}
                    />

                    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="ss-glass rounded-2xl p-5 text-center">
                            <span className="text-xs uppercase tracking-wider ss-text-muted font-semibold">
                                Estado
                            </span>
                            <p className="mt-1 font-display text-lg font-bold">
                                {estadoSorteo.estado === 'sorteado' ? (
                                    <span style={{ color: 'var(--ss-pine)' }}>
                                        ¡Sorteo realizado!
                                    </span>
                                ) : (
                                    <span style={{ color: 'var(--ss-gold)' }}>
                                        Pendiente de sortear
                                    </span>
                                )}
                            </p>
                            <p className="text-xs ss-text-muted mt-1">
                                {estadoSorteo.totalParticipantes} familiares registrados
                            </p>
                        </div>

                        <div className="ss-glass rounded-2xl p-5 text-center">
                            <span className="text-xs uppercase tracking-wider ss-text-muted font-semibold">
                                Presupuesto sugerido
                            </span>
                            <p className="mt-1 font-display text-lg font-bold ss-text">
                                {minFormateado && maxFormateado
                                    ? `${minFormateado} – ${maxFormateado}`
                                    : maxFormateado
                                      ? `Hasta ${maxFormateado}`
                                      : minFormateado
                                        ? `Desde ${minFormateado}`
                                        : 'Sin definir'}
                            </p>
                        </div>

                        <div className="ss-glass rounded-2xl p-5 text-center">
                            <span className="text-xs uppercase tracking-wider ss-text-muted font-semibold">
                                Fecha del intercambio
                            </span>
                            <p className="mt-1 font-display text-lg font-bold ss-text">
                                {fechaLegible || 'Por definir'}
                            </p>
                        </div>
                    </section>

                    <RevelarAmigo
                        estado={estadoSorteo.estado}
                        asignacionInfo={asignacionInfo}
                        revelado={revelado}
                        onToggleRevelado={setRevelado}
                    />

                    {user?.esAdmin && (
                        <PanelAdminSorteo
                            estadoSorteo={estadoSorteo}
                            miembros={miembros}
                            pendientes={pendientes}
                            configForm={configForm}
                            setConfigForm={setConfigForm}
                            exclusiones={exclusiones}
                            setExclusiones={setExclusiones}
                            onConfigGuardada={handleConfigGuardada}
                            onSorteoActualizado={handleSorteoActualizado}
                        />
                    )}
                </>
            )}
        </main>
    )
}
