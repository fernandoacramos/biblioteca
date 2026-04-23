import { BookMarked, Users, Warehouse, ArrowLeftRight, Clock, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const stats = [
  { label: 'Livros Cadastrados', valor: '—', Icon: BookMarked,      cor: 'bg-brand-50   text-brand-700' },
  { label: 'Usuários Ativos',    valor: '—', Icon: Users,           cor: 'bg-blue-50    text-blue-700'  },
  { label: 'Itens em Estoque',   valor: '—', Icon: Warehouse,       cor: 'bg-emerald-50 text-emerald-700' },
  { label: 'Empréstimos Ativos', valor: '—', Icon: ArrowLeftRight,  cor: 'bg-amber-50   text-amber-700' },
]

//Menu principal lado esquerdo
const acoesRapidas = [
  { label: 'Novo Empréstimo',   href: '/emprestimos', cor: 'bg-brand-600 hover:bg-brand-700 text-white' },
  { label: 'Cadastrar Livro',   href: '/livros',      cor: 'bg-white hover:bg-stone-50 text-gray-700 border border-stone-300' },
  { label: 'Novo Usuário',      href: '/usuarios',    cor: 'bg-white hover:bg-stone-50 text-gray-700 border border-stone-300' },
]

export default function Dashboard() {
  const { usuario } = useAuth()

  const hora = new Date().getHours()
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-gray-900">
          {saudacao}, {usuario?.nome?.split(' ')[0]}!
        </h1>
        <p className="text-stone-500 text-sm mt-1">
          {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, valor, Icon, cor }) => (
          <div key={label} className="bg-white rounded-xl border border-stone-200 p-4 shadow-sm">
            <div className={`w-9 h-9 rounded-lg ${cor} flex items-center justify-center mb-3`}>
              <Icon size={18} />
            </div>
            <p className="text-2xl font-display font-semibold text-gray-900">{valor}</p>
            <p className="text-xs text-stone-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Ações rápidas */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm">
          <h2 className="font-medium text-gray-800 mb-4 flex items-center gap-2">
            <Clock size={16} className="text-brand-600" /> Ações rápidas
          </h2>
          <div className="space-y-2">
            {acoesRapidas.map(a => (
              <a
                key={a.label}
                href={a.href}
                className={`flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium transition-all active:scale-[0.98] ${a.cor}`}
              >
                {a.label}
                <span>→</span>
              </a>
            ))}
          </div>
        </div>

        {/* Avisos */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-stone-200 p-5 shadow-sm">
          <h2 className="font-medium text-gray-800 mb-4 flex items-center gap-2">
            <AlertCircle size={16} className="text-amber-500" /> Avisos do sistema
          </h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-100 rounded-lg">
              <AlertCircle size={15} className="text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-800">Módulos em desenvolvimento</p>
                <p className="text-xs text-amber-600 mt-0.5">
                  Os dados das estatísticas serão carregados conforme os outros módulos forem integrados.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-green-50 border border-green-100 rounded-lg">
              <span className="text-green-600 text-sm shrink-0 mt-0.5">✓</span>
              <div>
                <p className="text-sm font-medium text-green-800">Autenticação ativa</p>
                <p className="text-xs text-green-600 mt-0.5">
                  Você está logado como <strong>{usuario?.tipo}</strong> — token JWT válido.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
