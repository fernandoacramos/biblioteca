import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Redireciona para /login se não estiver autenticado
export default function PrivateRoute({ tiposPermitidos }) {
  const { isAutenticado, carregando, usuario } = useAuth()

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-stone-500">Carregando...</span>
        </div>
      </div>
    )
  }

  if (!isAutenticado) return <Navigate to="/login" replace />

  if (tiposPermitidos && !tiposPermitidos.includes(usuario?.tipo)) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
