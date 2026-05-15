import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  BookOpen, LayoutDashboard, Users, BookMarked,
  Warehouse, School, ArrowLeftRight, LogOut,
  ChevronLeft, ChevronRight, Menu, Tags, MapPin
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

// Itens do Menu Lateral
const navItems = [
  { to: '/dashboard',   label: 'Dashboard',   Icon: LayoutDashboard },
  { to: '/publicacoes', label: 'Publicações', Icon: BookMarked },
  { to: '/autores',     label: 'Autores',     Icon: Users },
  { to: '/estoque',     label: 'Estoque',     Icon: Warehouse },
  { to: '/escolas',     label: 'Escolas',     Icon: School },
  { to: '/emprestimos', label: 'Empréstimos', Icon: ArrowLeftRight },
  { to: '/generos',     label: 'Gêneros',     Icon: Tags },
  { to: '/usuarios',    label: 'Usuários',    Icon: Users },
  { to: '/localizacao', label: 'Localização', Icon: MapPin }, // Use MapPin aqui
]

export default function Sidebar({ children }) {
  const { usuario, logout, isAdmin } = useAuth()
  const navigate  = useNavigate()
  const [mini, setMini] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  // Define os itens baseados no tipo do usuário logado
  const visibleItems = isAdmin 
    ? navItems 
    : navItems.filter(n => ['/dashboard', '/usuarios', '/emprestimos', '/publicacoes'].includes(n.to))

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-stone-900 text-stone-300">
      {/* Logo e Botão de Retrair (Desktop) */}
      <div className={`p-6 flex items-center justify-between border-b border-stone-800 ${mini ? 'px-2 justify-center' : ''}`}>
        <div className="flex items-center gap-3 overflow-hidden">
          <BookOpen size={28} className="text-amber-500 shrink-0" />
          {!mini && <span className="font-bold text-xl text-white tracking-tight truncate">Biblioteca</span>}
        </div>
        {!mini && (
          <button onClick={() => setMini(true)} className="hidden lg:block p-1.5 hover:bg-stone-800 rounded-md transition-colors text-stone-500">
            <ChevronLeft size={18} />
          </button>
        )}
      </div>

      {/* Navegação */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
        {mini && (
          <button onClick={() => setMini(false)} className="hidden lg:flex w-full items-center justify-center p-2.5 mb-4 hover:bg-stone-800 rounded-lg text-amber-500 transition-colors">
            <ChevronRight size={20} />
          </button>
        )}

        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group
              ${isActive 
                ? 'bg-amber-500/10 text-amber-500 font-medium' 
                : 'hover:bg-stone-800 hover:text-white'}
              ${mini ? 'justify-center' : ''}
            `}
            title={mini ? item.label : ''}
          >
            <item.Icon size={20} className="shrink-0" />
            {!mini && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer do Menu: Usuário e Sair */}
      <div className="p-4 border-t border-stone-800 space-y-2">
        {!mini && (
          <div className="px-3 py-2 mb-2 bg-stone-800/50 rounded-lg overflow-hidden border border-stone-800">
            <p className="text-xs font-bold text-amber-500 uppercase truncate">{usuario?.nome}</p>
            <p className="text-[10px] text-stone-500 truncate">{usuario?.email}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={`flex items-center gap-3 w-full px-3 py-2.5 text-stone-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all ${mini ? 'justify-center' : ''}`}
        >
          <LogOut size={20} />
          {!mini && <span className="font-medium">Sair</span>}
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-stone-100 font-sans">
      {/* Sidebar Desktop */}
      <aside className={`hidden lg:flex flex-col border-r border-stone-200 transition-all duration-300 bg-stone-900 ${mini ? 'w-20' : 'w-64'}`}>
        <SidebarContent />
      </aside>
      
      {/* Sidebar Mobile Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-stone-900/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex flex-col w-64 shadow-2xl animate-in slide-in-from-left">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Conteúdo Principal */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Header Mobile */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-stone-200 sticky top-0 z-40">
          <button onClick={() => setMobileOpen(true)} className="p-1.5 text-stone-500 hover:bg-stone-100 rounded-md">
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <BookOpen size={20} className="text-amber-600" />
            <span className="font-bold text-gray-800">Biblioteca</span>
          </div>
        </header>

        {/* Área onde as páginas (como Autores.jsx) são exibidas */}
        <main className="flex-1 relative overflow-y-auto overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  )
}