import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './components/PrivateRoute'
import Sidebar from './components/Sidebar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Usuarios from './pages/Usuarios'
import Generos from './pages/Generos' 
import Publicacao from './pages/Publicacao' // ✅ Importação do componente real
import Autores from './pages/Autores'; // Importe a nova página
import Localizacao from './pages/Localizacao'; // Importe a nova página
import Emprestimos from './pages/Emprestimos';
import NovoEmprestimo from './pages/NovoEmprestimo';
import EditarEmprestimo from './pages/EditarEmprestimo';

// Placeholder para módulos que ainda serão desenvolvidos no futuro
const Placeholder = ({ titulo }) => (
  <div className="flex items-center justify-center h-64">
    <div className="text-center">
      <div className="text-4xl mb-3">🚧</div>
      <h2 className="font-display text-xl font-semibold text-gray-700">{titulo}</h2>
      <p className="text-stone-400 text-sm mt-1">Módulo em desenvolvimento</p>
    </div>
  </div>
)

// Estrutura de Layout que envolve as páginas com a Sidebar
function AppLayout({ children }) {
  return <Sidebar>{children}</Sidebar>
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* ─── ROTAS PÚBLICAS ────────────────────────────────── */}
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* ─── ROTAS PROTEGIDAS (REQUER LOGIN) ───────────────── */}
          <Route element={<PrivateRoute />}>
            
                    {/* Dashboard Principal */}
                    <Route path="/dashboard" element={<AppLayout><Dashboard /></AppLayout>} />
                    
                    {/* ✅ Gestão de Publicações (AGORA CONECTADO) */}
                    <Route path="/publicacoes" element={<AppLayout><Publicacao /></AppLayout>} />
                    
                    {/* ✅ Gestão de Gêneros */}
                    <Route path="/generos" element={<AppLayout><Generos /></AppLayout>} />
                    
                    {/* Gestão de Usuários */}
                    <Route path="/usuarios" element={<AppLayout><Usuarios /></AppLayout>} />
                    
                    {/* Gestão de Autores */}
                    <Route path="/autores" element={<AppLayout><Autores /></AppLayout>} />

                    {/* Gestão de Localização */}
                    <Route path="/localizacao" element={<AppLayout><Localizacao /></AppLayout>} />

                    {/* Gestão de Empréstimo */}
                    <Route path="/emprestimos" element={<AppLayout><Emprestimos /></AppLayout>} />
                    <Route path="/emprestimos/novo" element={<AppLayout><NovoEmprestimo /></AppLayout>} />
                    
                    {/* NOVA ROTA: Rota de edição que recebe o ID como parâmetro dinâmico (:id) */}
                    <Route path="/emprestimos/editar/:id" element={<AppLayout><EditarEmprestimo /></AppLayout>} />
                    
                    {/* Módulos que continuam em desenvolvimento */}
                    <Route path="/estoque" element={<AppLayout><Placeholder titulo="Estoque" /></AppLayout>} />
                    <Route path="/emprestimos" element={<AppLayout><Placeholder titulo="Empréstimos" /></AppLayout>} />

                    {/* Rotas restritas para Admin / Bibliotecário */}
                    <Route element={<PrivateRoute tiposPermitidos={['admin', 'bibliotecario']} />}>
                      <Route path="/escolas" element={<AppLayout><Placeholder titulo="Escolas" /></AppLayout>} />
                    </Route>
                    
          </Route>

          {/* ─── ROTA DE REDIRECIONAMENTO (404) ────────────────── */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}