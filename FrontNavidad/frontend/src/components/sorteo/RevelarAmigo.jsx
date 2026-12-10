import { Link } from 'react-router-dom'

export default function RevelarAmigo({ estado, asignacionInfo, revelado, onToggleRevelado }) {
    return (
        <section className="bg-gray-800 border border-gray-700 rounded-2xl p-8 shadow-xl text-center">
            {estado !== 'sorteado' ? (
                <div className="space-y-2">
                    <span className="text-4xl">🎄</span>
                    <h2 className="text-xl font-bold text-white">
                        El sorteo aún no se ha ejecutado
                    </h2>
                    <p className="text-sm text-gray-400 max-w-md mx-auto">
                        Cuando el organizador ejecute el sorteo, aquí podrás revelar en privado a tu amigo secreto.
                    </p>
                </div>
            ) : !asignacionInfo?.asignado ? (
                <div className="space-y-2">
                    <span className="text-4xl">❄️</span>
                    <h2 className="text-xl font-bold text-white">Sin asignación</h2>
                    <p className="text-sm text-gray-400 max-w-md mx-auto">
                        {asignacionInfo?.mensaje ||
                            'No tienes una asignación en el sorteo actual.'}
                    </p>
                </div>
            ) : (
                <div className="space-y-5">
                    <span className="text-4xl">🎁</span>
                    <h2 className="text-xl font-bold text-white">Tu Amigo Secreto está listo</h2>

                    {revelado ? (
                        <div className="space-y-4">
                            <div className="inline-block px-8 py-4 bg-red-600/20 border border-red-500/40 rounded-xl">
                                <span className="block text-xs uppercase tracking-wider text-red-300">
                                    Te tocó regalarle a:
                                </span>
                                <span className="block text-3xl font-extrabold text-white mt-1">
                                    {asignacionInfo.asignado.name}
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center justify-center gap-3">
                                <Link
                                    to={`/familia/${asignacionInfo.asignado._id}`}
                                    state={{ memberName: asignacionInfo.asignado.name }}
                                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold transition shadow"
                                >
                                    Ver su lista de deseos →
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => onToggleRevelado(false)}
                                    className="px-4 py-2.5 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-lg text-sm font-medium transition cursor-pointer"
                                >
                                    Ocultar nombre
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <p className="text-sm text-gray-400">
                                Asegúrate de que nadie esté viendo tu pantalla antes de revelar.
                            </p>
                            <button
                                type="button"
                                onClick={() => onToggleRevelado(true)}
                                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-bold transition shadow-lg cursor-pointer"
                            >
                                Revelar mi amigo secreto 🎅
                            </button>
                        </div>
                    )}
                </div>
            )}
        </section>
    )
}
