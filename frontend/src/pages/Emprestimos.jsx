import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api'; // Configuração do Axios
import { 
  Plus, Search, Eye, X, BookOpen, ArrowLeftRight, 
  ChevronLeft, ChevronRight, Edit, Trash2 // Importado Edit e Trash2
} from 'lucide-react';

const Emprestimos = () => {
  const navigate = useNavigate();
  
  // ── ESTADOS PARA DADOS ──
  const [emprestimos, setEmprestimos] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [carregando, setCarregando] = useState(true);

  // ── ESTADOS DE PAGINAÇÃO ──
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [itensPorPagina, setItensPorPagina] = useState(10);

  // ── ESTADOS DO MODAL (VISUALIZAÇÃO) ──
  const [modalAberto, setModalAberto] = useState(false);
  const [itensModal, setItensModal] = useState([]);
  const [carregandoModal, setCarregandoModal] = useState(false);

  // Busca inicial dos empréstimos ao carregar a página
  useEffect(() => {
    buscarDados();
  }, []);

  const buscarDados = async () => {
    try {
      setCarregando(true);
      const res = await api.get('/emprestimos');
      // Garante que os dados sejam um array, verificando diferentes estruturas de retorno
      const dados = Array.isArray(res.data) ? res.data : (res.data.emprestimos || []);
      setEmprestimos(dados);
    } catch (erro) {
      console.error('❌ Erro ao buscar empréstimos:', erro);
    } finally {
      setCarregando(false);
    }
  };

  // Lógica de busca detalhada dos itens para o Modal de visualização
  const abrirGerenciamento = async (id) => {
    setModalAberto(true);
    setCarregandoModal(true);
    try {
      const res = await api.get(`/emprestimos/${id}`);
      setItensModal(res.data);
    } catch (erro) {
      console.error('Erro ao buscar itens:', erro);
    } finally {
      setCarregandoModal(false);
    }
  };

  // ── LÓGICA DE FILTRO E PESQUISA ──
  const emprestimosFiltrados = emprestimos.filter(emp => 
    emp.usuario_nome?.toLowerCase().includes(filtro.toLowerCase()) ||
    emp.usuario_cpf?.includes(filtro) ||
    emp.id_emprestimo?.toString().includes(filtro)
  );

  // ── LÓGICA DE PAGINAÇÃO ──
  const totalPaginas = Math.ceil(emprestimosFiltrados.length / itensPorPagina);
  const indiceInicio = (paginaAtual - 1) * itensPorPagina;
  const itensExibidos = emprestimosFiltrados.slice(indiceInicio, indiceInicio + itensPorPagina);

  return (
    <div className="p-4 lg:p-8 max-w-[1600px] mx-auto animate-in fade-in duration-500">
      
      {/* CABEÇALHO DA TELA */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tight flex items-center gap-3">
            <div className="p-2 bg-orange-500 rounded-lg text-white">
              <ArrowLeftRight size={24} />
            </div>
            GESTÃO DE EMPRÉSTIMOS
          </h1>
          <p className="text-stone-400 text-sm font-medium mt-1">
            Consulte, edite e acompanhe as devoluções de livros.
          </p>
        </div>

        <button 
          onClick={() => navigate('/emprestimos/novo')}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-black text-xs transition-all shadow-md shadow-orange-200 uppercase tracking-wider"
        >
          <Plus size={18} strokeWidth={3} /> NOVO EMPRÉSTIMO
        </button>
      </div>

      {/* ÁREA DE BUSCA E FILTROS */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text"
            placeholder="Pesquisar por leitor, CPF ou código..."
            className="w-full pl-11 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-orange-500 transition-all"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          />
        </div>
      </div>

      {/* TABELA DE DADOS */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-[10px] font-black text-stone-400 uppercase tracking-widest">ID</th>
                <th className="px-6 py-4 text-[10px] font-black text-stone-400 uppercase tracking-widest">Leitor</th>
                <th className="px-6 py-4 text-[10px] font-black text-stone-400 uppercase tracking-widest text-center">Itens</th>
                <th className="px-6 py-4 text-[10px] font-black text-stone-400 uppercase tracking-widest">Data Emp.</th>
                <th className="px-6 py-4 text-[10px] font-black text-stone-400 uppercase tracking-widest">Previsão</th>
                <th className="px-6 py-4 text-[10px] font-black text-stone-400 uppercase tracking-widest text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {carregando ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-stone-400 font-medium">Carregando dados...</td>
                </tr>
              ) : itensExibidos.length > 0 ? (
                itensExibidos.map((emp) => (
                  <tr key={emp.id_emprestimo} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-stone-400">#{emp.id_emprestimo}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs">
                          {emp.usuario_nome?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-800">{emp.usuario_nome}</p>
                          <p className="text-[10px] text-stone-400 font-medium">{emp.usuario_cpf}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg text-[10px] font-black">
                        {emp.total_itens} {emp.total_itens === 1 ? 'LIVRO' : 'LIVROS'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs font-bold text-gray-600">
                        {new Date(emp.data_emprestimo).toLocaleDateString('pt-BR')}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs font-bold text-orange-600">
                        {new Date(emp.data_prevista_devolucao).toLocaleDateString('pt-BR')}
                      </p>
                    </td>
                    <td className="px-6 py-4 flex items-center justify-center gap-2">
                      {/* Botão de Visualizar/Gerir */}
                      <button 
                        onClick={() => abrirGerenciamento(emp.id_emprestimo)}
                        className="inline-flex items-center gap-2 px-3 py-2 border border-gray-200 text-orange-600 hover:bg-orange-500 hover:text-white rounded-xl transition-all text-[10px] font-black shadow-sm"
                        title="Ver detalhes"
                      >
                        <Eye size={14} /> GERIR
                      </button>

                      {/* NOVO: Botão de Editar */}
                      <button 
                        onClick={() => navigate(`/emprestimos/editar/${emp.id_emprestimo}`)}
                        className="inline-flex items-center gap-2 px-3 py-2 border border-gray-200 text-blue-600 hover:bg-blue-500 hover:text-white rounded-xl transition-all text-[10px] font-black shadow-sm"
                        title="Editar itens ou leitor"
                      >
                        <Edit size={14} /> EDITAR
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-stone-400 font-medium">Nenhum empréstimo encontrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINAÇÃO */}
        <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">
            Página {paginaAtual} de {totalPaginas || 1}
          </p>
          <div className="flex items-center gap-2">
            <button 
              disabled={paginaAtual === 1}
              onClick={() => setPaginaAtual(prev => prev - 1)}
              className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50 transition-all"
            >
              <ChevronLeft size={18} />
            </button>
            <button 
              disabled={paginaAtual === totalPaginas || totalPaginas === 0}
              onClick={() => setPaginaAtual(prev => prev + 1)}
              className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50 transition-all"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* MODAL DE DETALHES (EXIBE OS LIVROS) */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-orange-500">
              <h3 className="font-black text-white text-sm uppercase tracking-widest flex items-center gap-3">
                <BookOpen size={20} /> Itens do Empréstimo
              </h3>
              <button onClick={() => setModalAberto(false)} className="text-white/80 hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-8">
              {carregandoModal ? (
                <div className="flex flex-col items-center py-10 gap-3">
                  <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">Buscando livros...</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {itensModal.map((livro) => (
                    <div key={livro.id_item} className="p-4 rounded-xl border border-gray-100 bg-gray-50/30 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-gray-800 leading-tight">{livro.publicacao_titulo}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">ID: {livro.id_publicacao}</p>
                      </div>
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full border ${
                        livro.status === 'ATIVO' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                      }`}>
                        {livro.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="px-8 py-5 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button 
                onClick={() => setModalAberto(false)}
                className="px-8 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl text-xs font-black shadow-sm hover:bg-gray-50 transition-colors uppercase tracking-widest"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Emprestimos;