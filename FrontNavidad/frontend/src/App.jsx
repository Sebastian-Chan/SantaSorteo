import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import Navbar from './components/Navbar'
import Snowfall from './components/christmas/Snowfall'
import Login from './pages/Login'
import Home from './pages/Home'
import MiLista from './pages/MiLista'
import ListaFamiliar from './pages/ListaFamiliar'
import MisCompras from './pages/MisCompras'
import Sorteo from './pages/Sorteo'

function PantallaCarga() {
    return (
        <div className="min-h-screen flex items-center justify-center relative z-10">
            <p className="ss-text-muted text-sm">Verificando sesión...</p>
        </div>
    )
}

function ProtectedLayout() {
    const { user, loading } = useAuth()

    if (loading) return <PantallaCarga />
    if (!user) return <Navigate to="/login" replace />

    return (
        <div className="min-h-screen relative z-10">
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
        <ThemeProvider>
            <Snowfall />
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
        </ThemeProvider>
    )
}
