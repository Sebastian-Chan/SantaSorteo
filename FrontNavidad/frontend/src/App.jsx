import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Home from './pages/Home'
import MiLista from './pages/MiLista'
import ListaFamiliar from './pages/ListaFamiliar'
import MisCompras from './pages/MisCompras'
import Sorteo from './pages/Sorteo'

function PantallaCarga() {
    return (
        <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
            <p className="text-gray-400 text-sm">Verificando sesión...</p>
        </div>
    )
}

function ProtectedLayout() {
    const { user, loading } = useAuth()

    if (loading) return <PantallaCarga />
    if (!user) return <Navigate to="/login" replace />

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <Navbar />
            <Outlet />
        </div>
    )
}

function PublicOnlyRoute({ children }) {
    const { user, loading } = useAuth()

    if (loading) return <PantallaCarga />
    if (user) return <Navigate to="/familia" replace />

    return children
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route
                        path="/login"
                        element={
                            <PublicOnlyRoute>
                                <Login />
                            </PublicOnlyRoute>
                        }
                    />

                    <Route element={<ProtectedLayout />}>
                        <Route path="/" element={<Navigate to="/familia" replace />} />
                        <Route path="/familia" element={<Home />} />
                        <Route path="/familia/:userId" element={<ListaFamiliar />} />
                        <Route path="/mi-lista" element={<MiLista />} />
                        <Route path="/mis-compras" element={<MisCompras />} />
                        <Route path="/sorteo" element={<Sorteo />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/familia" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    )
}
