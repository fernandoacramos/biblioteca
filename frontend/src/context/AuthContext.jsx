import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    try {
      const raw = localStorage.getItem('usuario')
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })
  const [carregando, setCarregando] = useState(true)

  // Verifica token ao montar
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { setCarregando(false); return }

    api.get('/auth/me')
      .then(res => setUsuario(res.data.usuario))
      .catch(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('usuario')
        setUsuario(null)
      })
      .finally(() => setCarregando(false))
  }, [])

  const login = useCallback(async ({ email, senha }) => {
    const res = await api.post('/auth/login', { email, senha })
    const { token, usuario: user } = res.data
    localStorage.setItem('token', token)
    localStorage.setItem('usuario', JSON.stringify(user))
    setUsuario(user)
    return user
  }, [])

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout') } catch {}
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
  }, [])

  const isAdmin = usuario?.tipo === 'ADMIN'
  const isBibliotecario = usuario?.tipo === 'bibliotecario' || isAdmin
  const isAutenticado = !!usuario

  return (
    <AuthContext.Provider value={{ usuario, carregando, login, logout, isAdmin, isBibliotecario, isAutenticado }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}
