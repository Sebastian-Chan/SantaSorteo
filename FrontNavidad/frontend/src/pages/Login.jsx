import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { PASSWORD_MIN_LENGTH } from '../utils/constants'
import SantaHelicopter from '../components/christmas/SantaHelicopter'
import {
    PixelGiftIcon,
    PixelTreeAnimatedIcon,
    PixelStarIcon,
    PixelMoonIcon,
    PixelSunIcon,
    PixelSnowflakeIcon,
    PixelMusicIcon,
    PixelMusicOffIcon
} from '../components/christmas/PixelIcons'

export default function Login() {
    const [isLogin, setIsLogin] = useState(true)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [name, setName] = useState('')
    const [codigoFamilia, setCodigoFamilia] = useState('')
    const [error, setError] = useState('')
    const [infoMsg, setInfoMsg] = useState('')
    const [loading, setLoading] = useState(false)

    const { login, register } = useAuth()
    const { isNight, toggleTheme, snowEnabled, toggleSnow, musicEnabled, toggleMusic } = useTheme()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setInfoMsg('')
        setLoading(true)

        try {
            if (isLogin) {
                await login(email, password)
            } else {
                if (!name.trim() || !codigoFamilia.trim()) {
                    throw new Error('Por favor completa todos los campos de registro.')
                }
                if (password.length < PASSWORD_MIN_LENGTH) {
                    throw new Error(
                        `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`
                    )
                }
                const res = await register(name, email, password, codigoFamilia)
                if (res?.pendienteAprobacion) {
                    setInfoMsg(
                        res.message ||
                            'Cuenta creada. Espera a que el administrador apruebe tu registro para poder iniciar sesión.'
                    )
                    setIsLogin(true)
                    setPassword('')
                    setCodigoFamilia('')
                }
            }
        } catch (err) {
            setError(err.message || 'Ocurrió un error inesperado')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen relative z-10 flex flex-col justify-center px-4 py-8 sm:py-12">
            {/* Controles superiores discretos */}
            <div className="fixed top-4 right-4 z-30 flex items-center gap-1.5">
                <button
                    type="button"
                    onClick={toggleTheme}
                    title={isNight ? 'Cambiar a Nieve Clara' : 'Cambiar a Noche Navideña'}
                    aria-label={isNight ? 'Cambiar a Nieve Clara' : 'Cambiar a Noche Navideña'}
                    className="w-9 h-9 rounded-xl flex items-center justify-center transition cursor-pointer ss-glass"
                    style={{ color: 'var(--ss-gold)' }}
                >
                    {isNight ? (
                        <PixelMoonIcon className="w-4 h-4" />
                    ) : (
                        <PixelSunIcon className="w-4 h-4" />
                    )}
                </button>
                <button
                    type="button"
                    onClick={toggleSnow}
                    title={snowEnabled ? 'Pausar nieve' : 'Activar nieve'}
                    aria-label={snowEnabled ? 'Pausar nieve' : 'Activar nieve'}
                    className="w-9 h-9 rounded-xl flex items-center justify-center transition cursor-pointer ss-glass"
                    style={{
                        color: snowEnabled ? '#38bdf8' : 'var(--ss-text-muted)',
                        opacity: snowEnabled ? 1 : 0.65
                    }}
                >
                    <PixelSnowflakeIcon className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={toggleMusic}
                    title={musicEnabled ? 'Silenciar música' : 'Música navideña'}
                    aria-label={musicEnabled ? 'Silenciar música' : 'Música navideña'}
                    className="w-9 h-9 rounded-xl flex items-center justify-center transition cursor-pointer ss-glass"
                    style={{ color: musicEnabled ? 'var(--ss-gold)' : 'var(--ss-text-muted)' }}
                >
                    {musicEnabled ? (
                        <PixelMusicIcon className="w-4 h-4" />
                    ) : (
                        <PixelMusicOffIcon className="w-4 h-4" />
                    )}
                </button>
            </div>

            <div className="max-w-5xl w-full mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10 items-center">
                {/* Columna izquierda: Escena de Santa en Helicóptero */}
                <div
                    className="relative flex flex-col items-center justify-center text-center p-4 sm:p-6 rounded-3xl overflow-hidden"
                    style={{ background: 'var(--ss-sky-glow)' }}
                >
                    <div
                        className="stars-layer absolute inset-0 pointer-events-none"
                        aria-hidden="true"
                    >
                        <span className="star-dot absolute top-8 left-10 w-1.5 h-1.5 bg-amber-200" />
                        <span
                            className="star-dot absolute top-16 right-14 w-1 h-1 bg-white"
                            style={{ animationDelay: '0.8s' }}
                        />
                        <span
                            className="star-dot absolute top-28 left-1/4 w-1 h-1 bg-sky-200"
                            style={{ animationDelay: '1.4s' }}
                        />
                        <span
                            className="star-dot absolute bottom-24 right-12 w-1.5 h-1.5 bg-amber-200"
                            style={{ animationDelay: '0.4s' }}
                        />
                        <span
                            className="star-dot absolute bottom-16 left-12 w-1 h-1 bg-white"
                            style={{ animationDelay: '1.9s' }}
                        />
                    </div>

                    <SantaHelicopter className="w-full max-w-[185px] sm:max-w-[240px] md:max-w-[290px] mx-auto relative z-10" />

                    <div className="relative z-10 mt-1">
                        <span
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-2"
                            style={{
                                background: 'var(--ss-gold-soft)',
                                color: 'var(--ss-gold)',
                                border: '1px solid var(--ss-border-strong)'
                            }}
                        >
                            <PixelStarIcon className="w-3 h-3" />
                            Intercambio Navideño Familiar
                        </span>
                        <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight ss-text">
                            SantaSorteo
                        </h1>
                        <p className="text-xs sm:text-sm mt-1.5 max-w-xs mx-auto ss-text-muted">
                            Organiza listas de deseos, aparta regalos en secreto y descubre a tu
                            Amigo Secreto.
                        </p>
                    </div>
                </div>

                {/* Columna derecha: Tarjeta de Login / Registro */}
                <div className="ss-glass rounded-2xl p-6 sm:p-8 w-full max-w-md mx-auto">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="font-display text-2xl font-bold ss-text">
                                {isLogin ? '¡Bienvenido de nuevo!' : 'Crea tu cuenta'}
                            </h2>
                            <p className="text-xs sm:text-sm ss-text-muted mt-0.5">
                                {isLogin
                                    ? 'Entra para ver y apartar tus regalos'
                                    : 'Únete al intercambio familiar'}
                            </p>
                        </div>
                        <PixelGiftIcon className="w-8 h-8" />
                    </div>

                    {infoMsg && (
                        <div className="mb-4 p-3 ss-alert-success text-sm rounded-xl text-center">
                            {infoMsg}
                        </div>
                    )}

                    {error && (
                        <div className="mb-4 p-3 ss-alert-error text-sm rounded-xl text-center">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {!isLogin && (
                            <div>
                                <label className="block text-xs font-semibold ss-text-muted uppercase tracking-wider mb-1.5">
                                    Nombre
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required={!isLogin}
                                    maxLength={60}
                                    className="ss-input w-full px-4 py-2.5 rounded-xl text-sm"
                                    placeholder="Tu nombre"
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-semibold ss-text-muted uppercase tracking-wider mb-1.5">
                                Correo Electrónico
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="ss-input w-full px-4 py-2.5 rounded-xl text-sm"
                                placeholder="correo@ejemplo.com"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold ss-text-muted uppercase tracking-wider mb-1.5">
                                Contraseña
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={isLogin ? undefined : PASSWORD_MIN_LENGTH}
                                className="ss-input w-full px-4 py-2.5 rounded-xl text-sm"
                                placeholder={
                                    isLogin
                                        ? '••••••••'
                                        : `Mínimo ${PASSWORD_MIN_LENGTH} caracteres`
                                }
                            />
                        </div>

                        {!isLogin && (
                            <div>
                                <label className="block text-xs font-semibold ss-text-muted uppercase tracking-wider mb-1.5">
                                    Código de Familia
                                </label>
                                <input
                                    type="text"
                                    value={codigoFamilia}
                                    onChange={(e) => setCodigoFamilia(e.target.value)}
                                    required={!isLogin}
                                    className="ss-input w-full px-4 py-2.5 rounded-xl text-sm"
                                    placeholder="Ej. FAMILIA2026"
                                />
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="ss-btn-primary w-full py-2.5 rounded-xl font-bold text-sm disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2.5"
                        >
                            <PixelTreeAnimatedIcon />
                            <span>
                                {loading
                                    ? 'Procesando...'
                                    : isLogin
                                      ? 'Iniciar Sesión'
                                      : 'Registrarse'}
                            </span>
                        </button>
                    </form>

                    <div
                        className="mt-6 pt-4 text-center border-t"
                        style={{ borderColor: 'var(--ss-border)' }}
                    >
                        <button
                            type="button"
                            onClick={() => {
                                setIsLogin(!isLogin)
                                setError('')
                                setInfoMsg('')
                            }}
                            className="text-xs sm:text-sm font-semibold hover:underline focus:outline-none cursor-pointer"
                            style={{ color: 'var(--ss-gold)' }}
                        >
                            {isLogin
                                ? '¿No tienes cuenta? Regístrate aquí'
                                : '¿Ya tienes cuenta? Inicia sesión'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
