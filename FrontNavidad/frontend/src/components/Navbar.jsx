import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV_ITEMS = [
    { to: '/familia', label: 'Familia' },
    { to: '/mi-lista', label: 'Mi Lista' },
    { to: '/mis-compras', label: 'Mis Compras' },
    { to: '/sorteo', label: 'Sorteo' }
]

export default function Navbar() {
    const { user, logout } = useAuth()

    const linkClass = ({ isActive }) =>
        `px-3 py-2 rounded-lg text-sm font-medium transition duration-200 ${
            isActive
                ? 'bg-red-600 text-white shadow'
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
        }`

    return (
        <nav className="bg-gray-800 border-b border-gray-700 shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 gap-4">
                    {/* Logotipo / Título */}
                    <NavLink to="/familia" className="flex items-center space-x-2 shrink-0">
                        <span className="text-2xl">🎁</span>
                        <span className="text-white font-bold text-lg tracking-wider">
                            SantaSorteo
                        </span>
                    </NavLink>

                    {/* Navegación Desktop */}
                    {user && (
                        <div className="hidden md:flex items-center space-x-2">
                            {NAV_ITEMS.map((item) => (
                                <NavLink key={item.to} to={item.to} className={linkClass}>
                                    {item.label}
                                </NavLink>
                            ))}
                        </div>
                    )}

                    {/* Información del usuario y botón de salir */}
                    {user && (
                        <div className="flex items-center space-x-4">
                            <div className="text-right hidden sm:block">
                                <span className="block text-sm font-medium text-white">
                                    {user.name}
                                </span>
                                <span className="block text-xs text-gray-400">
                                    {user.email || 'Miembro de la familia'}
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={logout}
                                className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white px-4 py-2 rounded-lg text-sm font-semibold border border-red-500/30 transition duration-200 cursor-pointer"
                            >
                                Cerrar Sesión
                            </button>
                        </div>
                    )}
                </div>

                {/* Navegación Móvil */}
                {user && (
                    <div className="flex md:hidden items-center justify-center space-x-2 pb-3">
                        {NAV_ITEMS.map((item) => (
                            <NavLink key={item.to} to={item.to} className={linkClass}>
                                {item.label}
                            </NavLink>
                        ))}
                    </div>
                )}
            </div>
        </nav>
    )
}
