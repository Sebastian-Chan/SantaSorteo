import { useState } from 'react'

export default function EditorExclusiones({
    miembros,
    exclusiones,
    onAgregar,
    onQuitar,
    onError
}) {
    const [excDe, setExcDe] = useState('')
    const [excA, setExcA] = useState('')
    const [excMutua, setExcMutua] = useState(true)

    const handleAgregar = () => {
        onError('')
        if (!excDe || !excA) {
            onError('Selecciona a ambas personas para agregar una exclusión.')
            return
        }
        if (excDe === excA) {
            onError('Una persona ya está excluida de sacarse a sí misma automáticamente.')
            return
        }

        onAgregar(excDe, excA, excMutua)
        setExcDe('')
        setExcA('')
    }

    return (
        <div
            className="border-t pt-4 space-y-3"
            style={{ borderColor: 'var(--ss-border)' }}
        >
            <h3 className="font-display text-sm font-bold ss-text">
                Exclusiones (quién NO puede sacar a quién)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <select
                    value={excDe}
                    onChange={(e) => setExcDe(e.target.value)}
                    className="ss-input px-3 py-2 rounded-xl text-sm"
                >
                    <option value="">Persona A...</option>
                    {miembros.map((m) => (
                        <option key={m._id} value={m._id}>
                            {m.name}
                        </option>
                    ))}
                </select>

                <select
                    value={excA}
                    onChange={(e) => setExcA(e.target.value)}
                    className="ss-input px-3 py-2 rounded-xl text-sm"
                >
                    <option value="">No puede sacar a...</option>
                    {miembros.map((m) => (
                        <option key={m._id} value={m._id}>
                            {m.name}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    onClick={handleAgregar}
                    className="ss-btn-secondary px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
                >
                    + Agregar exclusión
                </button>
            </div>

            <label className="inline-flex items-center gap-2 text-xs ss-text-muted cursor-pointer">
                <input
                    type="checkbox"
                    checked={excMutua}
                    onChange={(e) => setExcMutua(e.target.checked)}
                    className="rounded"
                />
                Exclusión mutua (ninguno puede sacar al otro, ideal para parejas)
            </label>

            {exclusiones.length > 0 && (
                <ul className="space-y-1.5 pt-2">
                    {exclusiones.map((ex) => {
                        const nombreDe =
                            ex.deNombre || miembros.find((m) => m._id === ex.de)?.name || ex.de
                        const nombreA =
                            ex.aNombre || miembros.find((m) => m._id === ex.a)?.name || ex.a

                        return (
                            <li
                                key={`${ex.de}->${ex.a}`}
                                className="flex items-center justify-between ss-glass-soft px-3 py-2 rounded-xl text-xs ss-text"
                            >
                                <span>
                                    <strong>{nombreDe}</strong> no puede sacar a{' '}
                                    <strong>{nombreA}</strong>
                                </span>
                                <button
                                    type="button"
                                    onClick={() => onQuitar(ex.de, ex.a)}
                                    className="font-semibold underline cursor-pointer"
                                    style={{ color: 'var(--ss-crimson)' }}
                                >
                                    Quitar
                                </button>
                            </li>
                        )
                    })}
                </ul>
            )}
        </div>
    )
}
