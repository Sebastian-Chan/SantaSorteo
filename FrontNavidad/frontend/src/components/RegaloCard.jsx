import { getPrioridadInfo, formatearPrecio, esEnlaceSeguro } from '../utils/prioridades'

export default function RegaloCard({
    regalo,
    className = 'bg-gray-800 border border-gray-700 rounded-xl p-5 shadow',
    extraHeader = null,
    extraContent = null,
    acciones = null,
    footer = null
}) {
    const prioridadInfo = getPrioridadInfo(regalo.prioridad)
    const precioFormateado = formatearPrecio(regalo.precioAprox)
    const tieneEnlaceSeguro = esEnlaceSeguro(regalo.enlace)

    return (
        <article className={className}>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="space-y-2 min-w-0">
                    {extraHeader}

                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-semibold text-white break-words">
                            {regalo.titulo}
                        </h3>
                        <span
                            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${prioridadInfo.badgeClass}`}
                        >
                            {prioridadInfo.etiqueta}
                        </span>
                        {precioFormateado && (
                            <span className="text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                                ~ {precioFormateado}
                            </span>
                        )}
                    </div>

                    {regalo.descripcion && (
                        <p className="text-sm text-gray-300 whitespace-pre-line break-words">
                            {regalo.descripcion}
                        </p>
                    )}

                    {tieneEnlaceSeguro && (
                        <a
                            href={regalo.enlace}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block text-xs text-red-400 hover:text-red-300 underline"
                        >
                            Ver enlace de referencia ↗
                        </a>
                    )}

                    {extraContent}
                </div>

                {acciones}
            </div>

            {footer}
        </article>
    )
}
