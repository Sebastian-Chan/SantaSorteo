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
        <div className="border-t border-gray-700 pt-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
                <div>
                    <h3 className="text-sm font-semibold text-white">
                        Solicitudes de registro pendientes ({pendientes.length})
                    </h3>
                    <p className="text-xs text-gray-400">
                        Aprueba únicamente a familiares reales antes de que puedan acceder al intercambio.
                    </p>
                </div>
            </div>

            {msg && (
                <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-xs rounded-lg">
                    {msg}
                </div>
            )}

            {error && (
                <div className="p-2.5 bg-red-500/10 border border-red-500 text-red-400 text-xs rounded-lg">
                    {error}
                </div>
            )}

            {pendientes.length === 0 ? (
                <p className="text-xs text-gray-400 italic">
                    No hay cuentas pendientes de aprobación.
                </p>
            ) : (
                <ul className="space-y-2">
                    {pendientes.map((u) => {
                        const ocupado = procesandoId === u._id
                        return (
                            <li
                                key={u._id}
                                className="flex flex-wrap items-center justify-between gap-3 bg-gray-900/60 border border-gray-700 px-3.5 py-2.5 rounded-lg"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-white truncate">
                                        {u.name}
                                    </p>
                                    <p className="text-xs text-gray-400 truncate">{u.email}</p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        disabled={ocupado}
                                        onClick={() => handleAprobar(u)}
                                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                    >
                                        {ocupado ? 'Procesando...' : 'Aprobar'}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={ocupado}
                                        onClick={() => handleRechazar(u)}
                                        className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 rounded-lg text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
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
