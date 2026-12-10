import { useState } from 'react'
import { fetchApi } from '../../services/api'

export default function PanelAprobaciones({ pendientes, onCambio }) {
    const [procesandoId, setProcesandoId] = useState(null)
    const [error, setError] = useState('')
    const [msg, setMsg] = useState('')

    const handleAprobar = async (usuario) => {
        setError('')
        setMsg('')
        setProcesandoId(usuario._id)
        try {
            const res = await fetchApi(`/users/${usuario._id}/aprobar`, { method: 'PUT' })
            setMsg(res.message || `Cuenta de ${usuario.name} aprobada.`)
            await onCambio?.()
        } catch (err) {
            setError(err.message || 'No se pudo aprobar la cuenta')
        } finally {
            setProcesandoId(null)
        }
    }

    const handleRechazar = async (usuario) => {
        setError('')
        setMsg('')
        setProcesandoId(usuario._id)
        try {
            const res = await fetchApi(`/users/${usuario._id}/rechazar`, { method: 'DELETE' })
            setMsg(res.message || `Solicitud de ${usuario.name} rechazada.`)
            await onCambio?.()
        } catch (err) {
            setError(err.message || 'No se pudo rechazar la solicitud')
        } finally {
            setProcesandoId(null)
        }
    }

    return (
        <div
            className="border-t pt-5 space-y-3"
            style={{ borderColor: 'var(--ss-border)' }}
        >
            <div className="flex items-center justify-between gap-2">
                <div>
                    <h3 className="font-display text-sm font-bold ss-text">
                        Solicitudes de registro pendientes ({pendientes.length})
                    </h3>
                    <p className="text-xs ss-text-muted">
                        Aprueba únicamente a familiares reales antes de que puedan acceder al
                        intercambio.
                    </p>
                </div>
            </div>

            {msg && <div className="p-2.5 ss-alert-success text-xs rounded-xl">{msg}</div>}

            {error && <div className="p-2.5 ss-alert-error text-xs rounded-xl">{error}</div>}

            {pendientes.length === 0 ? (
                <p className="text-xs ss-text-muted italic">
                    No hay cuentas pendientes de aprobación.
                </p>
            ) : (
                <ul className="space-y-2">
                    {pendientes.map((u) => {
                        const ocupado = procesandoId === u._id
                        return (
                            <li
                                key={u._id}
                                className="flex flex-wrap items-center justify-between gap-3 ss-glass-soft px-3.5 py-2.5 rounded-xl"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold ss-text truncate">
                                        {u.name}
                                    </p>
                                    <p className="text-xs ss-text-muted truncate">{u.email}</p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        disabled={ocupado}
                                        onClick={() => handleAprobar(u)}
                                        className="ss-btn-pine px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50 cursor-pointer"
                                    >
                                        {ocupado ? 'Procesando...' : 'Aprobar'}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={ocupado}
                                        onClick={() => handleRechazar(u)}
                                        className="px-3 py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                        style={{
                                            background: 'var(--ss-crimson-soft)',
                                            color: 'var(--ss-crimson)',
                                            border: '1px solid var(--ss-danger-border)'
                                        }}
                                    >
                                        Rechazar
                                    </button>
                                </div>
                            </li>
                        )
                    })}
                </ul>
            )}
        </div>
    )
}
