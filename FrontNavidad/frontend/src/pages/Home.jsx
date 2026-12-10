import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useApi } from '../hooks/useApi'
import CountdownNavidad from '../components/christmas/CountdownNavidad'
import { PixelGiftIcon } from '../components/christmas/PixelIcons'

export default function Home() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const { data, loading, error } = useApi('/users/familia', {
        initialData: [],
        errorMessage: 'Error al cargar los miembros de la familia'
    })
    const { data: estadoSorteo } = useApi('/sorteo/estado', {
        initialData: null
    })

    const members = (data || []).filter((member) => member._id !== user?._id)

    return (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-10 space-y-8">
            <CountdownNavidad
                fechaIntercambio={estadoSorteo?.fechaIntercambio}
                titulo={estadoSorteo?.titulo}
            />

            <div className="text-center">
                <div className="inline-flex items-center justify-center gap-2.5">
                    <PixelGiftIcon className="w-7 h-7" />
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight ss-text">
                        Intercambio Navideño
                    </h1>
                </div>
                <p className="ss-text-muted mt-2 text-sm">
                    Selecciona a un familiar para ver su lista de deseos y apartar regalos
                </p>
            </div>

            {loading && (
                <div className="text-center py-20 ss-text-muted">Cargando familiares...</div>
            )}

            {error && (
                <div className="max-w-md mx-auto p-4 ss-alert-error rounded-xl text-center text-sm">
                    {error}
                </div>
            )}

            {!loading && !error && members.length === 0 && (
                <div className="text-center py-20 ss-text-muted ss-glass-soft rounded-2xl">
                    No hay más familiares registrados en tu grupo todavía.
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6">
                {members.map((member) => (
                    <button
                        type="button"
                        key={member._id}
                        onClick={() =>
                            navigate(`/familia/${member._id}`, {
                                state: { memberName: member.name }
                            })
                        }
                        className="ss-glass ss-glass-hover rounded-2xl p-6 cursor-pointer flex flex-col items-center text-center group"
                    >
                        <div
                            className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-display font-bold mb-4 group-hover:scale-110 transition duration-200"
                            style={{
                                background:
                                    'linear-gradient(135deg, rgba(225,29,56,0.22), rgba(244,193,82,0.22))',
                                border: '1px solid var(--ss-border-strong)',
                                color: 'var(--ss-gold)'
                            }}
                        >
                            {member.name ? (
                                member.name.charAt(0).toUpperCase()
                            ) : (
                                <PixelGiftIcon className="w-6 h-6" />
                            )}
                        </div>
                        <h3 className="font-display text-lg font-bold ss-text">{member.name}</h3>
                        <span
                            className="mt-4 text-xs font-semibold px-3.5 py-1.5 rounded-full"
                            style={{
                                background: 'var(--ss-pine-soft)',
                                color: 'var(--ss-pine)',
                                border: '1px solid var(--ss-success-border)'
                            }}
                        >
                            Ver Lista de Deseos →
                        </span>
                    </button>
                ))}
            </div>
        </main>
    )
}
