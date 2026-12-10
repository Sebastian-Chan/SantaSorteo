export const PRIORIDADES = [
    {
        valor: 1,
        etiqueta: 'Bajo',
        badgeClass: 'bg-gray-700/70 text-gray-300 border-gray-600'
    },
    {
        valor: 2,
        etiqueta: 'Medio',
        badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30'
    },
    {
        valor: 3,
        etiqueta: 'Alto',
        badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30'
    },
    {
        valor: 4,
        etiqueta: '¡Lo necesito ya!',
        badgeClass: 'bg-red-500/20 text-red-300 border-red-500/40'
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
