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
        <div className="border-t border-gray-700 pt-4 space-y-3">
            <h3 className="text-sm font-semibold text-white">
                Exclusiones (quién NO puede sacar a quién)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <select
                    value={excDe}
                    onChange={(e) => setExcDe(e.target.value)}
                    className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-sm text-white"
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
                    className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-sm text-white"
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
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-semibold transition cursor-pointer"
                >
                    + Agregar exclusión
                </button>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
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
                                className="flex items-center justify-between bg-gray-900/60 border border-gray-700 px-3 py-2 rounded-lg text-xs"
                            >
                                <span>
                                    <strong>{nombreDe}</strong> no puede sacar a{' '}
                                    <strong>{nombreA}</strong>
                                </span>
                                <button
                                    type="button"
                                    onClick={() => onQuitar(ex.de, ex.a)}
                                    className="text-red-400 hover:text-red-300 underline cursor-pointer"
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
