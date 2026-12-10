import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import LightRope from './christmas/LightRope'
import {
    PixelGiftIcon,
    PixelMoonIcon,
    PixelSunIcon,
    PixelSnowflakeIcon,
    PixelMusicIcon,
    PixelMusicOffIcon
} from './christmas/PixelIcons'

const NAV_ITEMS = [
    { to: '/familia', label: 'Familia' },
    { to: '/mi-lista', label: 'Mi Lista' },
    { to: '/mis-compras', label: 'Mis Compras' },
    { to: '/sorteo', label: 'Sorteo' }
]

export default function Navbar() {
    const { user, logout } = useAuth()
    const { isNight, toggleTheme, snowEnabled, toggleSnow, musicEnabled, toggleMusic } = useTheme()

    const linkClass = ({ isActive }) =>
        `px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition duration-200 ${
            isActive ? 'ss-btn-primary text-white' : 'ss-text-muted hover:opacity-100'
        }`

    return (
        <header className="sticky top-0 z-30">
            <nav
                className="backdrop-blur-md border-b"
                style={{
                    background: 'var(--ss-nav-bg)',
                    borderColor: 'var(--ss-border)'
                }}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16 gap-3">
                        {/* Logotipo / Título */}
                        <NavLink to="/familia" className="flex items-center gap-2.5 shrink-0">
                            <PixelGiftIcon className="w-6 h-6" />
                            <span className="font-display ss-text font-extrabold text-lg tracking-wide">
                                SantaSorteo
                            </span>
                        </NavLink>

                        {/* Navegación Desktop */}
                        {user && (
                            <div className="hidden md:flex items-center gap-2">
                                {NAV_ITEMS.map((item) => (
                                    <NavLink key={item.to} to={item.to} className={linkClass}>
                                        {item.label}
                                    </NavLink>
                                ))}
                            </div>
                        )}

                        {/* Controles festivos + Usuario + Salir */}
                        {user && (
                            <div className="flex items-center gap-2 sm:gap-3">
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={toggleTheme}
                                        title={isNight ? 'Cambiar a Nieve Clara' : 'Cambiar a Noche Navideña'}
                                        aria-label={
                                            isNight
                                                ? 'Cambiar a Nieve Clara'
                                                : 'Cambiar a Noche Navideña'
                                        }
                                        className="w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer"
                                        style={{
                                            background: 'var(--ss-gold-soft)',
                                            color: 'var(--ss-gold)',
                                            border: '1px solid var(--ss-border-strong)'
                                        }}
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
                                        className="w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer ss-btn-secondary"
                                        style={{
                                            color: snowEnabled ? '#38bdf8' : 'var(--ss-text-muted)',
                                            opacity: snowEnabled ? 1 : 0.6
                                        }}
                                    >
                                        <PixelSnowflakeIcon className="w-4 h-4" />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={toggleMusic}
                                        title={musicEnabled ? 'Silenciar música' : 'Música navideña'}
                                        aria-label={
                                            musicEnabled ? 'Silenciar música' : 'Música navideña'
                                        }
                                        className="w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer ss-btn-secondary"
                                        style={{
                                            color: musicEnabled
                                                ? 'var(--ss-gold)'
                                                : 'var(--ss-text-muted)'
                                        }}
                                    >
                                        {musicEnabled ? (
                                            <PixelMusicIcon className="w-4 h-4" />
                                        ) : (
                                            <PixelMusicOffIcon className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>

                                <div className="text-right hidden lg:block">
                                    <span className="block text-sm font-semibold ss-text leading-tight">
                                        {user.name}
                                    </span>
                                    <span className="block text-xs ss-text-muted">
                                        {user.email || 'Miembro de la familia'}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={logout}
                                    className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold transition duration-200 cursor-pointer"
                                    style={{
                                        background: 'var(--ss-crimson-soft)',
                                        color: 'var(--ss-crimson)',
                                        border: '1px solid var(--ss-danger-border)'
                                    }}
                                >
                                    Salir
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Navegación Móvil */}
                    {user && (
                        <div className="flex md:hidden items-center justify-center flex-wrap gap-1.5 pb-3">
                            {NAV_ITEMS.map((item) => (
                                <NavLink key={item.to} to={item.to} className={linkClass}>
                                    {item.label}
                                </NavLink>
                            ))}
                        </div>
                    )}
                </div>
            </nav>

            <LightRope />
        </header>
    )
}
