import { useEffect, useState } from 'react'
import { PixelStarIcon } from './PixelIcons'

function getTargetDate(fechaIso) {
    if (fechaIso) {
        const parsed = new Date(fechaIso)
        if (!Number.isNaN(parsed.getTime())) {
            return { date: parsed, isCustom: true }
        }
    }
    const now = new Date()
    let christmas = new Date(now.getFullYear(), 11, 25, 0, 0, 0)
    if (now > christmas) {
        christmas = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0)
    }
    return { date: christmas, isCustom: false }
}

function calcTimeLeft(targetDate) {
    const diff = Math.max(0, targetDate.getTime() - Date.now())
    return {
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
        done: diff === 0
    }
}

export default function CountdownNavidad({ fechaIntercambio = null, titulo = null }) {
    const { date: targetDate, isCustom } = getTargetDate(fechaIntercambio)
    const [timeLeft, setTimeLeft] = useState(() => calcTimeLeft(targetDate))

    useEffect(() => {
        const { date } = getTargetDate(fechaIntercambio)
        const update = () => setTimeLeft(calcTimeLeft(date))
        update()
        const id = setInterval(update, 1000)
        return () => clearInterval(id)
    }, [fechaIntercambio])

    const pad = (n) => String(n).padStart(2, '0')

    return (
        <section
            className="ss-glass rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3.5"
            style={{ borderColor: 'var(--ss-border-strong)' }}
        >
            <div className="text-center sm:text-left">
                <span
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--ss-gold)' }}
                >
                    <PixelStarIcon className="w-3 h-3" />
                    {isCustom ? 'Cuenta Regresiva al Intercambio' : 'Cuenta Regresiva a Navidad'}
                </span>
                <h2 className="font-display text-lg sm:text-2xl font-extrabold mt-0.5 ss-text">
                    {timeLeft.done
                        ? '¡Llegó el día del intercambio!'
                        : titulo || (isCustom ? 'Falta muy poco para vernos' : 'Falta muy poco para Navidad')}
                </h2>
            </div>

            <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5 w-full sm:w-auto text-center">
                <div
                    className="px-1.5 py-2 sm:px-3.5 rounded-xl"
                    style={{
                        background: 'var(--ss-input-bg)',
                        border: '1px solid var(--ss-border)'
                    }}
                >
                    <div
                        className="font-display text-lg sm:text-xl font-extrabold leading-tight"
                        style={{ color: 'var(--ss-gold)' }}
                    >
                        {pad(timeLeft.days)}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider mt-0.5 ss-text-muted">
                        Días
                    </div>
                </div>
                <div
                    className="px-1.5 py-2 sm:px-3.5 rounded-xl"
                    style={{
                        background: 'var(--ss-input-bg)',
                        border: '1px solid var(--ss-border)'
                    }}
                >
                    <div className="font-display text-lg sm:text-xl font-extrabold leading-tight ss-text">
                        {pad(timeLeft.hours)}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider mt-0.5 ss-text-muted">
                        Hrs
                    </div>
                </div>
                <div
                    className="px-1.5 py-2 sm:px-3.5 rounded-xl"
                    style={{
                        background: 'var(--ss-input-bg)',
                        border: '1px solid var(--ss-border)'
                    }}
                >
                    <div className="font-display text-lg sm:text-xl font-extrabold leading-tight ss-text">
                        {pad(timeLeft.minutes)}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider mt-0.5 ss-text-muted">
                        Min
                    </div>
                </div>
                <div
                    className="px-1.5 py-2 sm:px-3.5 rounded-xl"
                    style={{
                        background: 'var(--ss-input-bg)',
                        border: '1px solid var(--ss-border)'
                    }}
                >
                    <div
                        className="font-display text-lg sm:text-xl font-extrabold leading-tight"
                        style={{ color: 'var(--ss-crimson)' }}
                    >
                        {pad(timeLeft.seconds)}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider mt-0.5 ss-text-muted">
                        Seg
                    </div>
                </div>
            </div>
        </section>
    )
}
