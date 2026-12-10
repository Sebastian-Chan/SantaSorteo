export const PRIORIDADES = [
    {
        valor: 1,
        etiqueta: 'Bajo',
        badgeClass: 'bg-slate-500/15 text-slate-400 border-slate-500/35'
    },
    {
        valor: 2,
        etiqueta: 'Medio',
        badgeClass: 'bg-sky-500/15 text-sky-500 border-sky-500/35'
    },
    {
        valor: 3,
        etiqueta: 'Alto',
        badgeClass: 'bg-amber-500/15 text-amber-500 border-amber-500/40'
    },
    {
        valor: 4,
        etiqueta: '¡Lo necesito ya!',
        badgeClass: 'bg-rose-500/15 text-rose-500 border-rose-500/40'
    }
]

export const getPrioridadInfo = (valor) => {
    return PRIORIDADES.find((p) => p.valor === Number(valor)) || PRIORIDADES[1]
}

export const formatearPrecio = (precio) => {
    if (precio === null || precio === undefined || precio === '') {
        return null
    }
    const numero = Number(precio)
    if (!Number.isFinite(numero)) {
        return null
    }
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        maximumFractionDigits: 2
    }).format(numero)
}

export const esEnlaceSeguro = (url) => {
    if (!url || typeof url !== 'string') return false
    try {
        const parsed = new URL(url.trim())
        return parsed.protocol === 'http:' || parsed.protocol === 'https:'
    } catch {
        return false
    }
}
