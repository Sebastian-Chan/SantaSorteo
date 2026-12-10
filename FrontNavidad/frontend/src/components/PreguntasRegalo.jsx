import { useState } from 'react'
import { fetchApi } from '../services/api'
import { MAX_PREGUNTAS_POR_REGALO } from '../utils/constants'

export default function PreguntasRegalo({
    regaloId,
    preguntas = [],
    esDueno = false,
    onPreguntasChange
}) {
    const [abierto, setAbierto] = useState(false)
    const [nuevaPregunta, setNuevaPregunta] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [error, setError] = useState('')

    const [respondiendoId, setRespondiendoId] = useState(null)
    const [textoRespuesta, setTextoRespuesta] = useState('')
    const [guardandoRespId, setGuardandoRespId] = useState(null)

    const sinResponder = preguntas.filter((p) => !p.respuesta).length

    const handleEnviarPregunta = async (e) => {
        e.preventDefault()
        setError('')
        const texto = nuevaPregunta.trim()
        if (!texto) return

        setEnviando(true)
        try {
            const creada = await fetchApi(`/regalos/${regaloId}/preguntas`, {
                method: 'POST',
                body: JSON.stringify({ texto })
            })
            onPreguntasChange?.([...preguntas, creada])
            setNuevaPregunta('')
        } catch (err) {
            setError(err.message || 'No se pudo enviar tu pregunta')
        } finally {
            setEnviando(false)
        }
    }

    const abrirRespuesta = (pregunta) => {
        setRespondiendoId(pregunta._id)
        setTextoRespuesta(pregunta.respuesta || '')
        setError('')
    }

    const handleResponder = async (e, preguntaId) => {
        e.preventDefault()
        setError('')
        const respuesta = textoRespuesta.trim()
        if (!respuesta) return

        setGuardandoRespId(preguntaId)
        try {
            const actualizada = await fetchApi(
                `/regalos/${regaloId}/preguntas/${preguntaId}/responder`,
                {
                    method: 'PUT',
                    body: JSON.stringify({ respuesta })
                }
            )
            onPreguntasChange?.(
                preguntas.map((p) => (p._id === preguntaId ? actualizada : p))
            )
            setRespondiendoId(null)
            setTextoRespuesta('')
        } catch (err) {
            setError(err.message || 'No se pudo guardar la respuesta')
        } finally {
            setGuardandoRespId(null)
        }
    }

    return (
        <div className="mt-3 pt-3 border-t border-gray-700/70">
            <button
                type="button"
                onClick={() => setAbierto((prev) => !prev)}
                className="inline-flex items-center gap-2 text-xs font-medium text-gray-300 hover:text-white transition cursor-pointer"
            >
                <span>
                    💬{' '}
                    {preguntas.length === 0
                        ? esDueno
                            ? 'Sin preguntas todavía'
                            : 'Hacer una pregunta anónima'
                        : `${preguntas.length} ${preguntas.length === 1 ? 'pregunta' : 'preguntas'}`}
                </span>
                {esDueno && sinResponder > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold">
                        {sinResponder} sin responder
                    </span>
                )}
                <span className="text-gray-500">{abierto ? '▲' : '▼'}</span>
            </button>

            {abierto && (
                <div className="mt-3 space-y-3">
                    {error && (
                        <div className="p-2.5 bg-red-500/10 border border-red-500 text-red-400 rounded-lg text-xs">
                            {error}
                        </div>
                    )}

                    {preguntas.length === 0 ? (
                        <p className="text-xs text-gray-400">
                            {esDueno
                                ? 'Nadie ha hecho preguntas sobre este regalo aún.'
                                : 'Sé el primero en preguntar (tu nombre nunca se mostrará).'}
                        </p>
                    ) : (
                        <ul className="space-y-2.5">
                            {preguntas.map((p) => (
                                <li
                                    key={p._id}
                                    className="bg-gray-900/60 border border-gray-700/80 rounded-lg p-3 space-y-2"
                                >
                                    <div>
                                        <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
                                            Familiar anónimo preguntó:
                                        </span>
                                        <p className="text-sm text-gray-100 mt-0.5 break-words">
                                            {p.texto}
                                        </p>
                                    </div>

                                    {p.respuesta && respondiendoId !== p._id && (
                                        <div className="pl-3 border-l-2 border-emerald-500/50">
                                            <span className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold">
                                                Respuesta:
                                            </span>
                                            <p className="text-sm text-gray-200 mt-0.5 break-words">
                                                {p.respuesta}
                                            </p>
                                        </div>
                                    )}

                                    {!p.respuesta && !esDueno && (
                                        <p className="text-xs text-gray-500 italic">
                                            Esperando respuesta...
                                        </p>
                                    )}

                                    {esDueno && respondiendoId === p._id ? (
                                        <form
                                            onSubmit={(e) => handleResponder(e, p._id)}
                                            className="space-y-2 pt-1"
                                        >
                                            <textarea
                                                value={textoRespuesta}
                                                onChange={(e) => setTextoRespuesta(e.target.value)}
                                                rows={2}
                                                maxLength={500}
                                                required
                                                placeholder="Escribe tu respuesta..."
                                                className="w-full px-3 py-1.5 bg-gray-800 border border-gray-600 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500 resize-none"
                                            />
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="submit"
                                                    disabled={guardandoRespId === p._id}
                                                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                                                >
                                                    {guardandoRespId === p._id
                                                        ? 'Guardando...'
                                                        : 'Guardar respuesta'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setRespondiendoId(null)}
                                                    className="px-2.5 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-md text-xs cursor-pointer"
                                                >
                                                    Cancelar
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        esDueno && (
                                            <button
                                                type="button"
                                                onClick={() => abrirRespuesta(p)}
                                                className="text-xs text-emerald-400 hover:text-emerald-300 underline cursor-pointer"
                                            >
                                                {p.respuesta ? 'Editar respuesta' : 'Responder'}
                                            </button>
                                        )
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}

                    {!esDueno &&
                        (preguntas.length >= MAX_PREGUNTAS_POR_REGALO ? (
                            <p className="text-xs text-gray-400 italic">
                                Este regalo alcanzó el máximo de {MAX_PREGUNTAS_POR_REGALO} preguntas.
                            </p>
                        ) : (
                            <form
                                onSubmit={handleEnviarPregunta}
                                className="flex flex-col sm:flex-row gap-2"
                            >
                                <input
                                    type="text"
                                    value={nuevaPregunta}
                                    onChange={(e) => setNuevaPregunta(e.target.value)}
                                    maxLength={400}
                                    required
                                    placeholder="Pregunta anónima (ej. ¿Qué talla prefieres?)"
                                    className="flex-1 px-3 py-2 bg-gray-900/80 border border-gray-600 rounded-lg text-xs text-white focus:outline-none focus:border-red-500"
                                />
                                <button
                                    type="submit"
                                    disabled={enviando}
                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition disabled:opacity-50 cursor-pointer shrink-0"
                                >
                                    {enviando ? 'Enviando...' : 'Preguntar'}
                                </button>
                            </form>
                        ))}
                </div>
            )}
        </div>
    )
}
