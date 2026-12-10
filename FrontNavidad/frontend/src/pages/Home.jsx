import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchApi } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Home() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [members, setMembers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchApi('/users/familia')
            .then((data) => {
                const otrosMiembros = data.filter((member) => member._id !== user?._id)
                setMembers(otrosMiembros)
                setLoading(false)
            })
            .catch((err) => {
                setError(err.message || 'Error al cargar los miembros de la familia')
                setLoading(false)
            })
    }, [user?._id])

    return (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center mb-10">
                <h1 className="text-3xl font-bold tracking-tight">Intercambio Navideño 🎄</h1>
                <p className="text-gray-400 mt-2">
                    Selecciona a un familiar para ver su lista de deseos y apartar regalos
                </p>
            </div>

            {loading && (
                <div className="text-center py-20 text-gray-400">Cargando familiares...</div>
            )}

            {error && (
                <div className="max-w-md mx-auto p-4 bg-red-500/10 border border-red-500 text-red-400 rounded-lg text-center">
                    {error}
                </div>
            )}

            {!loading && !error && members.length === 0 && (
                <div className="text-center py-20 text-gray-400">
                    No hay más familiares registrados en tu grupo todavía.
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {members.map((member) => (
                    <button
                        type="button"
                        key={member._id}
                        onClick={() =>
                            navigate(`/familia/${member._id}`, {
                                state: { memberName: member.name }
                            })
                        }
                        className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-lg hover:border-red-500 transition duration-200 cursor-pointer flex flex-col items-center text-center group"
                    >
                        <div className="w-16 h-16 bg-red-600/20 text-red-400 border border-red-500/30 rounded-full flex items-center justify-center text-2xl font-bold mb-4 group-hover:scale-110 transition duration-200">
                            {member.name ? member.name.charAt(0).toUpperCase() : '🎁'}
                        </div>
                        <h3 className="text-lg font-semibold text-white">{member.name}</h3>
                        <span className="mt-4 text-xs font-semibold text-red-400 bg-red-500/10 px-3 py-1 rounded-full border border-red-500/20">
                            Ver Lista de Deseos →
                        </span>
                    </button>
                ))}
            </div>
        </main>
    )
}
