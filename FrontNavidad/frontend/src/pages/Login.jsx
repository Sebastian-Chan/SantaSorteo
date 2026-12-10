import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { PASSWORD_MIN_LENGTH } from '../utils/constants'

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
        <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
            <div className="max-w-md w-full bg-gray-800 rounded-xl shadow-2xl p-8 border border-gray-700">
                <div className="text-center mb-8">
                    <span className="text-4xl">🎄</span>
                    <h2 className="text-2xl font-bold text-white mt-2">
                        {isLogin ? '¡Bienvenido de nuevo!' : 'Crea tu cuenta'}
                    </h2>
                    <p className="text-sm text-gray-400 mt-1">
                        {isLogin
                            ? 'Entra para ver y apartar tus regalos'
                            : 'Únete al intercambio familiar'}
                    </p>
                </div>

                {infoMsg && (
                    <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-sm rounded-lg text-center">
                        {infoMsg}
                    </div>
                )}

                {error && (
                    <div className="mb-4 p-3 bg-red-500/10 border border-red-500 text-red-400 text-sm rounded-lg text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <div>
                            <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                                Nombre
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required={!isLogin}
                                maxLength={60}
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                                placeholder="Tu nombre"
                            />
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                            Correo Electrónico
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                            placeholder="correo@ejemplo.com"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                            Contraseña
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={isLogin ? undefined : PASSWORD_MIN_LENGTH}
                            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                            placeholder={
                                isLogin ? '••••••••' : `Mínimo ${PASSWORD_MIN_LENGTH} caracteres`
                            }
                        />
                    </div>

                    {!isLogin && (
                        <div>
                            <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                                Código de Familia
                            </label>
                            <input
                                type="text"
                                value={codigoFamilia}
                                onChange={(e) => setCodigoFamilia(e.target.value)}
                                required={!isLogin}
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                                placeholder="Ej. FAMILIA2026"
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition duration-200 shadow-lg disabled:opacity-50"
                    >
                        {loading ? 'Procesando...' : isLogin ? 'Iniciar Sesión' : 'Registrarse'}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <button
                        type="button"
                        onClick={() => {
                            setIsLogin(!isLogin)
                            setError('')
                            setInfoMsg('')
                        }}
                        className="text-sm text-red-400 hover:underline focus:outline-none"
                    >
                        {isLogin
                            ? '¿No tienes cuenta? Regístrate aquí'
                            : '¿Ya tienes cuenta? Inicia sesión'}
                    </button>
                </div>
            </div>
        </div>
    )
}
