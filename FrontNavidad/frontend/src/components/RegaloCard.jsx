import { getPrioridadInfo, formatearPrecio, esEnlaceSeguro } from '../utils/prioridades'

export default function RegaloCard({
    regalo,
    className = 'ss-glass rounded-2xl p-5',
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
                        <h3 className="font-display text-lg font-bold ss-text break-words">
                            {regalo.titulo}
                        </h3>
                        <span
                            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${prioridadInfo.badgeClass}`}
                        >
                            {prioridadInfo.etiqueta}
                        </span>
                        {precioFormateado && (
                            <span
                                className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
                                style={{
                                    background: 'var(--ss-pine-soft)',
                                    color: 'var(--ss-pine)',
                                    border: '1px solid var(--ss-success-border)'
                                }}
                            >
                                ~ {precioFormateado}
                            </span>
                        )}
                    </div>

                    {regalo.descripcion && (
                        <p className="text-sm ss-text-muted whitespace-pre-line break-words">
                            {regalo.descripcion}
                        </p>
                    )}

                    {tieneEnlaceSeguro && (
                        <a
                            href={regalo.enlace}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block text-xs font-semibold underline"
                            style={{ color: 'var(--ss-crimson)' }}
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
