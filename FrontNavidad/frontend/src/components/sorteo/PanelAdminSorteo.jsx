import { useState } from 'react'
import { fetchApi } from '../../services/api'
import EditorExclusiones from './EditorExclusiones'
import PanelAprobaciones from './PanelAprobaciones'

export default function PanelAdminSorteo({
    estadoSorteo,
    miembros,
    pendientes,
    configForm,
    setConfigForm,
    exclusiones,
    setExclusiones,
    onConfigGuardada,
    onSorteoActualizado
}) {
    const [guardandoConfig, setGuardandoConfig] = useState(false)
    const [ejecutando, setEjecutando] = useState(false)
    const [confirmarReinicio, setConfirmarReinicio] = useState(false)
    const [adminMsg, setAdminMsg] = useState('')
    const [adminError, setAdminError] = useState('')

    const handleAgregarExclusion = (excDe, excA, excMutua) => {
        const personaDe = miembros.find((m) => m._id === excDe)
        const personaA = miembros.find((m) => m._id === excA)

        const nuevas = [
            {
                de: excDe,
                deNombre: personaDe?.name || '',
                a: excA,
                aNombre: personaA?.name || ''
            }
        ]

        if (excMutua) {
            nuevas.push({
                de: excA,
                deNombre: personaA?.name || '',
                a: excDe,
                aNombre: personaDe?.name || ''
            })
        }

        setExclusiones((prev) => {
            const existentes = new Set(prev.map((e) => `${e.de}->${e.a}`))
            const filtradas = nuevas.filter((n) => !existentes.has(`${n.de}->${n.a}`))
            return [...prev, ...filtradas]
        })
    }

    const handleQuitarExclusion = (de, a) => {
        setExclusiones((prev) => prev.filter((e) => !(e.de === de && e.a === a)))
    }

    const handleGuardarConfig = async (e) => {
        e.preventDefault()
        setAdminError('')
        setAdminMsg('')
        setGuardandoConfig(true)

        try {
            const actualizado = await fetchApi('/sorteo/config', {
                method: 'PUT',
                body: JSON.stringify({
                    titulo: configForm.titulo,
                    presupuestoMin:
                        configForm.presupuestoMin === '' ? null : Number(configForm.presupuestoMin),
                    presupuestoMax:
                        configForm.presupuestoMax === '' ? null : Number(configForm.presupuestoMax),
                    fechaIntercambio: configForm.fechaIntercambio || null,
                    exclusiones: exclusiones.map((ex) => ({ de: ex.de, a: ex.a }))
                })
            })
            onConfigGuardada(actualizado)
            setAdminMsg('Configuración guardada correctamente.')
        } catch (err) {
            setAdminError(err.message || 'No se pudo guardar la configuración')
        } finally {
            setGuardandoConfig(false)
        }
    }

    const handleEjecutarSorteo = async () => {
        setAdminError('')
        setAdminMsg('')
        setEjecutando(true)
        try {
            const res = await fetchApi('/sorteo/ejecutar', { method: 'POST' })
            setAdminMsg(res.message || '¡Sorteo ejecutado!')
            await onSorteoActualizado()
        } catch (err) {
            setAdminError(err.message || 'No se pudo ejecutar el sorteo')
        } finally {
            setEjecutando(false)
        }
    }

    const handleReiniciarSorteo = async () => {
        setAdminError('')
        setAdminMsg('')
        setEjecutando(true)
        try {
            const res = await fetchApi('/sorteo/reiniciar', { method: 'POST' })
            setAdminMsg(res.message || 'Sorteo reiniciado.')
            setConfirmarReinicio(false)
            await onSorteoActualizado()
        } catch (err) {
            setAdminError(err.message || 'No se pudo reiniciar el sorteo')
        } finally {
            setEjecutando(false)
        }
    }

    return (
        <section className="bg-gray-800 border border-amber-500/40 rounded-2xl p-6 shadow-lg space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-700 pb-4">
                <div>
                    <h2 className="text-lg font-bold text-amber-300">Panel de Administrador ⚙️</h2>
                    <p className="text-xs text-gray-400">
                        Aprueba nuevos familiares, configura presupuesto, fecha, exclusiones y ejecuta el sorteo.
                    </p>
                </div>

                {estadoSorteo.estado === 'abierto' ? (
                    <button
                        type="button"
                        disabled={ejecutando}
                        onClick={handleEjecutarSorteo}
                        className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold transition shadow disabled:opacity-50 cursor-pointer"
                    >
                        {ejecutando ? 'Sorteando...' : 'Ejecutar Sorteo 🎲'}
                    </button>
                ) : confirmarReinicio ? (
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={ejecutando}
                            onClick={handleReiniciarSorteo}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition disabled:opacity-50 cursor-pointer"
                        >
                            {ejecutando ? 'Reiniciando...' : 'Sí, reiniciar'}
                        </button>
                        <button
                            type="button"
                            onClick={() => setConfirmarReinicio(false)}
                            className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-xs cursor-pointer"
                        >
                            Cancelar
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => setConfirmarReinicio(true)}
                        className="px-4 py-2 bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/40 rounded-lg text-xs font-bold transition cursor-pointer"
                    >
                        Reiniciar Sorteo
                    </button>
                )}
            </div>

            {adminMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-sm rounded-lg">
                    {adminMsg}
                </div>
            )}

            {adminError && (
                <div className="p-3 bg-red-500/10 border border-red-500 text-red-400 text-sm rounded-lg">
                    {adminError}
                </div>
            )}

            <form onSubmit={handleGuardarConfig} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                            Título del intercambio
                        </label>
                        <input
                            type="text"
                            value={configForm.titulo}
                            onChange={(e) =>
                                setConfigForm((prev) => ({ ...prev, titulo: e.target.value }))
                            }
                            required
                            maxLength={120}
                            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-amber-400"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                            Fecha del intercambio
                        </label>
                        <input
                            type="date"
                            value={configForm.fechaIntercambio}
                            onChange={(e) =>
                                setConfigForm((prev) => ({
                                    ...prev,
                                    fechaIntercambio: e.target.value
                                }))
                            }
                            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-amber-400"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                            Presupuesto mínimo (MXN)
                        </label>
                        <input
                            type="number"
                            min="0"
                            step="any"
                            value={configForm.presupuestoMin}
                            onChange={(e) =>
                                setConfigForm((prev) => ({
                                    ...prev,
                                    presupuestoMin: e.target.value
                                }))
                            }
                            placeholder="Ej. 300"
                            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-amber-400"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                            Presupuesto máximo (MXN)
                        </label>
                        <input
                            type="number"
                            min="0"
                            step="any"
                            value={configForm.presupuestoMax}
                            onChange={(e) =>
                                setConfigForm((prev) => ({
                                    ...prev,
                                    presupuestoMax: e.target.value
                                }))
                            }
                            placeholder="Ej. 800"
                            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-amber-400"
                        />
                    </div>
                </div>

                <EditorExclusiones
                    miembros={miembros}
                    exclusiones={exclusiones}
                    onAgregar={handleAgregarExclusion}
                    onQuitar={handleQuitarExclusion}
                    onError={setAdminError}
                />

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={guardandoConfig}
                        className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-bold transition shadow disabled:opacity-50 cursor-pointer"
                    >
                        {guardandoConfig ? 'Guardando...' : 'Guardar configuración'}
                    </button>
                </div>
            </form>

            <PanelAprobaciones pendientes={pendientes} onCambio={onSorteoActualizado} />
        </section>
    )
}
