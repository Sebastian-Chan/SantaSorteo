import { useAuth } from '../context/AuthContext'

export default function Navbar() {
    const { user, logout } = useAuth()

    return (
        <nav className="bg-gray-800 border-b border-gray-700 shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    
                    {/* Logotipo / Título */}
                    <div className="flex items-center space-x-3">
                        <span className="text-2xl">🎁</span>
                        <span className="text-white font-bold text-lg tracking-wider">
                            Lista Navideña
                        </span>
                    </div>

                    {/* Información del usuario y botón de salir */}
                    {user && (
                        <div className="flex items-center space-x-4">
                            <div className="text-right hidden sm:block">
                                <span className="block text-sm font-medium text-white">
                                    {user.name}
                                </span>
                                <span className="block text-xs text-gray-400">
                                    Familia: {user.codigoFamilia || 'Conectado'}
                                </span>
                            </div>

                            <button
                                onClick={logout}
                                className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white px-4 py-2 rounded-lg text-sm font-semibold border border-red-500/30 transition duration-200"
                            >
                                Cerrar Sesión
                            </button>
                        </div>
                    )}

                </div>
            </div>
        </nav>
    )
}