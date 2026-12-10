import { createContext, useContext, useEffect, useRef, useState } from 'react'

const ThemeContext = createContext(null)

const THEME_STORAGE_KEY = 'santasorteo_theme'
const SNOW_STORAGE_KEY = 'santasorteo_snow'

const MELODY = [
    [659.25, 0.3],
    [659.25, 0.3],
    [659.25, 0.6],
    [659.25, 0.3],
    [659.25, 0.3],
    [659.25, 0.6],
    [659.25, 0.3],
    [783.99, 0.3],
    [523.25, 0.45],
    [587.33, 0.15],
    [659.25, 0.9]
]

function leerStorage(key, fallback) {
    try {
        const val = localStorage.getItem(key)
        return val === null ? fallback : val
    } catch {
        return fallback
    }
}

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        const saved = leerStorage(THEME_STORAGE_KEY, 'night')
        return saved === 'snow' ? 'snow' : 'night'
    })

    const [snowEnabled, setSnowEnabled] = useState(() => {
        return leerStorage(SNOW_STORAGE_KEY, 'true') !== 'false'
    })

    const [musicEnabled, setMusicEnabled] = useState(false)

    const audioCtxRef = useRef(null)
    const timerRef = useRef(null)
    const playingRef = useRef(false)

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)
        try {
            localStorage.setItem(THEME_STORAGE_KEY, theme)
        } catch {
            // ignore storage errors
        }
    }, [theme])

    useEffect(() => {
        try {
            localStorage.setItem(SNOW_STORAGE_KEY, String(snowEnabled))
        } catch {
            // ignore storage errors
        }
    }, [snowEnabled])

    useEffect(() => {
        return () => {
            playingRef.current = false
            if (timerRef.current) clearTimeout(timerRef.current)
            if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
                audioCtxRef.current.close().catch(() => {})
            }
        }
    }, [])

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'night' ? 'snow' : 'night'))
    }

    const toggleSnow = () => {
        setSnowEnabled((prev) => !prev)
    }

    const toggleMusic = () => {
        if (playingRef.current) {
            playingRef.current = false
            if (timerRef.current) clearTimeout(timerRef.current)
            setMusicEnabled(false)
            return
        }

        const AudioContextClass = window.AudioContext || window.webkitAudioContext
        if (!AudioContextClass) return

        if (!audioCtxRef.current) {
            audioCtxRef.current = new AudioContextClass()
        }
        const ctx = audioCtxRef.current
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {})
        }

        playingRef.current = true
        setMusicEnabled(true)

        let idx = 0
        const playNext = () => {
            if (!playingRef.current) return
            const [freq, dur] = MELODY[idx % MELODY.length]
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.type = 'sine'
            osc.frequency.value = freq
            gain.gain.setValueAtTime(0.001, ctx.currentTime)
            gain.gain.exponentialRampToValueAtTime(0.04, ctx.currentTime + 0.03)
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur * 1.35)
            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.start()
            osc.stop(ctx.currentTime + dur * 1.35)
            idx += 1
            timerRef.current = setTimeout(playNext, dur * 1000)
        }
        playNext()
    }

    return (
        <ThemeContext.Provider
            value={{
                theme,
                isNight: theme === 'night',
                toggleTheme,
                snowEnabled,
                toggleSnow,
                musicEnabled,
                toggleMusic
            }}
        >
            {children}
        </ThemeContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
    const ctx = useContext(ThemeContext)
    if (!ctx) {
        throw new Error('useTheme debe usarse dentro de ThemeProvider')
    }
    return ctx
}
