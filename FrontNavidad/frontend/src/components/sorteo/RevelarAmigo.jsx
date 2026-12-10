import { Link } from 'react-router-dom'
import { PixelSnowflakeIcon, PixelTreeAnimatedIcon } from '../christmas/PixelIcons'

export default function RevelarAmigo({ estado, asignacionInfo, revelado, onToggleRevelado }) {
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleRevelado(!revelado)
        }
    }

    return (
        <section className="ss-glass rounded-3xl p-6 sm:p-8 text-center">
            {estado !== 'sorteado' ? (
                <div className="space-y-3 py-4 flex flex-col items-center">
                    <PixelTreeAnimatedIcon className="btn-pixel-tree w-10 h-11" />
                    <h2 className="font-display text-xl font-bold ss-text">
                        El sorteo aún no se ha ejecutado
                    </h2>
                    <p className="text-sm ss-text-muted max-w-md mx-auto">
                        Cuando el organizador ejecute el sorteo, aquí podrás abrir tu sobre
                        navideño y revelar en privado a tu amigo secreto.
                    </p>
                </div>
            ) : !asignacionInfo?.asignado ? (
                <div className="space-y-3 py-4 flex flex-col items-center">
                    <PixelSnowflakeIcon className="w-9 h-9 text-sky-400" />
                    <h2 className="font-display text-xl font-bold ss-text">Sin asignación</h2>
                    <p className="text-sm ss-text-muted max-w-md mx-auto">
                        {asignacionInfo?.mensaje ||
                            'No tienes una asignación en el sorteo actual.'}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    <div>
                        <h2 className="font-display text-xl sm:text-2xl font-bold ss-text">
                            Tu Amigo Secreto está listo
                        </h2>
                        <p className="text-xs sm:text-sm ss-text-muted mt-1">
                            {revelado
                                ? 'Guarda el secreto y revisa su lista de deseos.'
                                : 'Asegúrate de que nadie esté viendo tu pantalla antes de abrir el sobre.'}
                        </p>
                    </div>

                    {/* Sobre Navideño Pixel Art (blanco y rojo con sello de corazón) */}
                    <div className="px-xmas-stage">
                        <div
                            className={`px-xmas-env ${revelado ? 'is-open' : ''}`}
                            onClick={() => onToggleRevelado(!revelado)}
                            onKeyDown={handleKeyDown}
                            role="button"
                            tabIndex={0}
                            aria-label={
                                revelado
                                    ? 'Cerrar sobre navideño'
                                    : 'Abrir sobre navideño para revelar amigo secreto'
                            }
                        >
                            <div className="px-xmas-back" />

                            <div className="px-xmas-card">
                                <div
                                    className="text-[11px] font-bold uppercase tracking-wider"
                                    style={{ color: '#e62e3d' }}
                                >
                                    Te tocó regalarle a
                                </div>
                                <div
                                    className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight break-words max-w-full"
                                    style={{ color: '#1b0e12' }}
                                >
                                    {asignacionInfo.asignado.name}
                                </div>
                                <div
                                    className="w-full pt-2 flex items-center justify-between text-[11px] font-semibold"
                                    style={{
                                        borderTop: '2px dashed #e62e3d',
                                        color: '#a81825'
                                    }}
                                >
                                    <span>AMIGO SECRETO</span>
                                    <span>25 DIC</span>
                                </div>
                            </div>

                            <div className="px-xmas-front">
                                <svg
                                    viewBox="0 0 85 55"
                                    width="100%"
                                    height="100%"
                                    preserveAspectRatio="none"
                                    shapeRendering="crispEdges"
                                >
                                    <rect x="0" y="0" width="85" height="55" fill="#ffffff" />
                                    <polygon points="0,2 36,28 0,55" fill="#f7eff1" />
                                    <polygon points="85,2 49,28 85,55" fill="#f7eff1" />
                                    <polygon points="0,55 42.5,24 85,55" fill="#ffffff" />
                                    <polygon
                                        points="0,53 42.5,22 85,53 85,55 42.5,24 0,55"
                                        fill="#d4bec3"
                                    />
                                    <rect x="0" y="51" width="85" height="4" fill="#e62e3d" />
                                    <rect x="4" y="51" width="5" height="4" fill="#ffffff" />
                                    <rect x="14" y="51" width="5" height="4" fill="#ffffff" />
                                    <rect x="24" y="51" width="5" height="4" fill="#ffffff" />
                                    <rect x="34" y="51" width="5" height="4" fill="#ffffff" />
                                    <rect x="44" y="51" width="5" height="4" fill="#ffffff" />
                                    <rect x="54" y="51" width="5" height="4" fill="#ffffff" />
                                    <rect x="64" y="51" width="5" height="4" fill="#ffffff" />
                                    <rect x="74" y="51" width="5" height="4" fill="#ffffff" />
                                    <rect x="0" y="0" width="4" height="51" fill="#e62e3d" />
                                    <rect x="0" y="5" width="4" height="5" fill="#ffffff" />
                                    <rect x="0" y="15" width="4" height="5" fill="#ffffff" />
                                    <rect x="0" y="25" width="4" height="5" fill="#ffffff" />
                                    <rect x="0" y="35" width="4" height="5" fill="#ffffff" />
                                    <rect x="81" y="0" width="4" height="51" fill="#e62e3d" />
                                    <rect x="81" y="5" width="4" height="5" fill="#ffffff" />
                                    <rect x="81" y="15" width="4" height="5" fill="#ffffff" />
                                    <rect x="81" y="25" width="4" height="5" fill="#ffffff" />
                                    <rect x="81" y="35" width="4" height="5" fill="#ffffff" />
                                </svg>
                            </div>

                            <div className="px-xmas-flap">
                                <svg
                                    viewBox="0 0 85 32"
                                    width="100%"
                                    height="100%"
                                    preserveAspectRatio="none"
                                    shapeRendering="crispEdges"
                                >
                                    <polygon points="0,2 42.5,32 85,2" fill="#2b1318" />
                                    <polygon points="0,0 42.5,29 85,0" fill="#ffffff" />
                                    <polygon
                                        points="4,0 42.5,26 81,0 75,0 42.5,22 10,0"
                                        fill="#e62e3d"
                                    />
                                    <rect x="0" y="0" width="85" height="3" fill="#e62e3d" />
                                    <rect x="4" y="0" width="5" height="3" fill="#ffffff" />
                                    <rect x="14" y="0" width="5" height="3" fill="#ffffff" />
                                    <rect x="24" y="0" width="5" height="3" fill="#ffffff" />
                                    <rect x="34" y="0" width="5" height="3" fill="#ffffff" />
                                    <rect x="44" y="0" width="5" height="3" fill="#ffffff" />
                                    <rect x="54" y="0" width="5" height="3" fill="#ffffff" />
                                    <rect x="64" y="0" width="5" height="3" fill="#ffffff" />
                                    <rect x="74" y="0" width="5" height="3" fill="#ffffff" />
                                </svg>
                            </div>

                            <div className="px-xmas-seal">
                                <svg
                                    viewBox="0 0 11 11"
                                    width="100%"
                                    height="100%"
                                    shapeRendering="crispEdges"
                                >
                                    <path
                                        d="M2,1 h2 v1 h1 v1 h1 v-1 h1 v-1 h2 v1 h1 v3 h-1 v2 h-1 v1 h-1 v1 h-1 v1 h-1 v-1 h-1 v-1 h-1 v-1 h-1 v-2 h-1 v-3 h1 z"
                                        fill="#2b1318"
                                    />
                                    <path
                                        d="M2,2 h2 v1 h1 v1 h1 v-1 h1 v-1 h2 v3 h-1 v2 h-1 v1 h-1 v1 h-1 v-1 h-1 v-1 h-1 v-2 h-1 z"
                                        fill="#e62e3d"
                                    />
                                    <rect x="2" y="3" width="1" height="2" fill="#ffffff" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => onToggleRevelado(!revelado)}
                            className="ss-btn-primary px-6 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
                        >
                            {revelado ? 'Cerrar sobre' : 'Abrir sobre'}
                        </button>

                        {revelado && (
                            <Link
                                to={`/familia/${asignacionInfo.asignado._id}`}
                                state={{ memberName: asignacionInfo.asignado.name }}
                                className="ss-btn-pine px-5 py-2.5 rounded-xl text-sm font-bold"
                            >
                                Ver su lista de deseos →
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </section>
    )
}
