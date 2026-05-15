import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { gerarComprovantePDF } from '../utils/relatorioPDF';
import { 
  User, 
  ArrowLeft, 
  Save, 
  Plus, 
  Trash2, 
  RefreshCw, 
  CheckCircle, 
  Clock,
  Printer 
} from 'lucide-react';

const EditarEmprestimo = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // ── ESTADOS ──
  const [usuarios, setUsuarios] = useState([]);
  const [publicacoes, setPublicacoes] = useState([]);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState('');
  const [nomeUsuarioAtual, setNomeUsuarioAtual] = useState('Carregando...');
  const [publicacaoSelecionada, setPublicacaoSelecionada] = useState('');
  const [carrinho, setCarrinho] = useState([]);
  const [carregando, setCarregando] = useState(true);

  // ── CARREGAMENTO DE DADOS ──
  const carregarDados = async () => {
    try {
      setCarregando(true);
      const [resUsers, resBooks, resLoanItems] = await Promise.all([
        api.get('/usuarios'),
        api.get('/publicacoes'),
        api.get(`/emprestimos/${id}`)
      ]);

      const listaUsuarios = resUsers.data.usuarios || resUsers.data || [];
      setUsuarios(listaUsuarios);
      setPublicacoes(resBooks.data.publicacoes || resBooks.data || []);

      if (resLoanItems.data && resLoanItems.data.length > 0) {
        const dados = resLoanItems.data[0];
        const idEncontrado = dados.id_usuario || dados.usuario_id;
        
        if (idEncontrado) {
          setUsuarioSelecionado(idEncontrado);
          const nomePelaLista = listaUsuarios.find(u => Number(u.id_usuario) === Number(idEncontrado))?.nome;
          setNomeUsuarioAtual(dados.usuario_nome || nomePelaLista || "Utilizador identificado");
        }

        const itensFormatados = resLoanItems.data.map(item => ({
          id_item: item.id_item, 
          id_publicacao: item.id_publicacao,
          titulo: item.publicacao_titulo || item.titulo,
          status: item.status || 'ATIVO', 
          data_prevista_devolucao: item.data_prevista_devolucao ? item.data_prevista_devolucao.split('T')[0] : '',
          // Ajustado para bater com o nome vindo do banco ou usar data_devolucao
          data_devolucao_real: item.data_devolucao_real || item.data_devolucao || null,
          id_estoque: item.id_estoque || 1
        }));
        
        setCarrinho(itensFormatados);
      }
    } catch (erro) {
      console.error("Erro ao carregar edição:", erro);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    if (id) carregarDados();
  }, [id]);

  // ── MARCAR PARA DEVOLVER (NA TELA) ──
  const handleDevolverItem = (idItem) => {
    setCarrinho(carrinho.map(item => {
      if (item.id_item === idItem) {
        return { ...item, status: 'MARCADO_PARA_DEVOLVER' };
      }
      return item;
    }));
  };

  // ── GESTÃO DO CARRINHO ──
  const adicionarAoCarrinho = () => {
    if (!publicacaoSelecionada) return;
    const livro = publicacoes.find(p => p.id_publicacao === parseInt(publicacaoSelecionada));
    
    if (carrinho.some(item => item.id_publicacao === livro.id_publicacao)) {
      alert("Este livro já está na lista.");
      return;
    }

    const dataPadrao = new Date();
    dataPadrao.setDate(dataPadrao.getDate() + 7);

    setCarrinho([...carrinho, {
      id_item: null, 
      id_publicacao: livro.id_publicacao,
      titulo: livro.titulo,
      status: 'ATIVO',
      data_prevista_devolucao: dataPadrao.toISOString().split('T')[0],
      id_estoque: livro.id_estoque || 1 
    }]);
    setPublicacaoSelecionada('');
  };

  const removerDoCarrinho = (idPublicacao) => {
    setCarrinho(carrinho.filter(item => item.id_publicacao !== idPublicacao));
  };

  // ── SALVAMENTO EM LOTE COM LÓGICA DE ENCERRAMENTO ──
  const handleAtualizarGeral = async () => {
    if (carrinho.length === 0) {
      alert("O empréstimo não pode ficar vazio.");
      return;
    }

    try {
      // 1. Processa devoluções marcadas
      const itensParaDevolver = carrinho.filter(item => item.status === 'MARCADO_PARA_DEVOLVER');
      for (const item of itensParaDevolver) {
        await api.patch(`/emprestimos/item/${item.id_item}/devolucao`);
      }

      // 2. Prepara o payload para atualizar o empréstimo pai e novos itens
      const payload = {
        id_usuario: parseInt(usuarioSelecionado),
        itens: carrinho.map(item => ({
          id_item: item.id_item,
          id_publicacao: item.id_publicacao,
          id_estoque: item.id_estoque,
          data_prevista_devolucao: item.data_prevista_devolucao,
          status: item.status === 'MARCADO_PARA_DEVOLVER' ? 'DEVOLVIDO' : item.status
        }))
      };

      await api.put(`/emprestimos/${id}`, payload);

      // 3. LÓGICA DE VERIFICAÇÃO: Todos os itens foram devolvidos?
      const todosEntregues = carrinho.every(item => 
        item.status === 'DEVOLVIDO' || item.status === 'MARCADO_PARA_DEVOLVER'
      );

      if (todosEntregues) {
        alert("Sucesso! Todos os itens foram devolvidos e o empréstimo foi encerrado.");
      } else {
        alert("Dados atualizados com sucesso!");
      }

      navigate('/emprestimos');
    } catch (erro) {
      console.error(erro);
      alert("Erro ao salvar alterações.");
    }
  };

  if (carregando) return <div className="p-20 text-center font-bold text-gray-500">Carregando...</div>;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 animate-in fade-in duration-500">
      
      {/* CABEÇALHO */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <RefreshCw className="text-blue-500" size={28} /> Editar Empréstimo #{id}
          </h1>
          <p className="text-gray-500 text-sm">Gerencie a entrega de exemplares e prazos.</p>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => gerarComprovantePDF(id, nomeUsuarioAtual, carrinho)}
            className="px-4 py-2 bg-gray-800 text-white rounded-lg flex items-center gap-2 text-sm font-medium hover:bg-black transition-colors shadow-md"
          >
            <Printer size={18} /> Imprimir Comprovante
          </button>

          <button onClick={() => navigate('/emprestimos')} className="px-4 py-2 bg-white border border-gray-200 rounded-lg flex items-center gap-2 text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm">
            <ArrowLeft size={18} /> Voltar
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        
        {/* LEITOR */}
        <div className="p-6 border-b border-gray-100 bg-gray-50/50">
          <label className="block text-[10px] font-black text-stone-400 uppercase tracking-widest mb-2 ml-1">Utilizador</label>
          <div className="relative w-full md:w-1/2">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500" size={18} />
            <input type="text" readOnly value={nomeUsuarioAtual} className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 cursor-not-allowed shadow-sm" />
          </div>
        </div>

        {/* LIVROS */}
        <div className="p-6">
          <div className="flex flex-col sm:flex-row gap-3 mb-6 bg-blue-50/30 p-4 rounded-xl border border-blue-100">
            <div className="flex-1">
              <select value={publicacaoSelecionada} onChange={(e) => setPublicacaoSelecionada(e.target.value)} className="w-full p-2.5 border border-gray-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">-- Adicionar novo livro ao acervo --</option>
                {publicacoes.map(p => <option key={p.id_publicacao} value={p.id_publicacao}>{p.titulo}</option>)}
              </select>
            </div>
            <button onClick={adicionarAoCarrinho} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-bold flex items-center gap-2 hover:bg-blue-700 transition-shadow shadow-md">
              <Plus size={20} /> ADICIONAR
            </button>
          </div>

          <div className="border border-gray-100 rounded-xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-black">
                <tr>
                  <th className="px-5 py-4">Livro</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Data Prevista</th>
                  <th className="px-5 py-4 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {carrinho.map((item) => {
                  const isBloqueado = item.status === 'DEVOLVIDO' || item.status === 'MARCADO_PARA_DEVOLVER';

                  return (
                    <tr key={item.id_publicacao} className={`hover:bg-gray-50/50 transition-colors ${isBloqueado ? 'opacity-60 bg-green-50/20' : ''}`}>
                      <td className="px-5 py-4">
                        <div className="font-bold text-gray-800">{item.titulo}</div>
                        <div className="text-[10px] text-gray-400">ID: {item.id_publicacao}</div>                          
                      </td>
                      <td className="px-5 py-4">
                        {item.status === 'DEVOLVIDO' && (
                          <div className="flex flex-col gap-1">
                            <span className="flex items-center gap-1 text-green-600 text-xs font-bold uppercase">
                              <CheckCircle size={14} /> Devolvido
                            </span>
                            {item.data_devolucao_real && (
                              <div className="text-[10px] text-gray-400 font-bold">
                                Em: {new Date(item.data_devolucao_real).toLocaleDateString('pt-BR')}
                              </div>
                            )}
                          </div>
                        )}
                        {item.status === 'MARCADO_PARA_DEVOLVER' && (
                          <span className="flex items-center gap-1 text-blue-600 text-xs font-bold uppercase">
                            <CheckCircle size={14} /> A Salvar...
                          </span>
                        )}
                        {item.status === 'ATIVO' && (
                          <span className="flex items-center gap-1 text-orange-500 text-xs font-bold uppercase">
                            <Clock size={14} /> Pendente
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <input 
                          type="date" 
                          disabled={isBloqueado}
                          value={item.data_prevista_devolucao}
                          onChange={(e) => setCarrinho(carrinho.map(c => c.id_publicacao === item.id_publicacao ? {...c, data_prevista_devolucao: e.target.value} : c))}
                          className={`p-2 border border-gray-200 rounded-lg text-sm ${isBloqueado ? 'bg-transparent border-transparent cursor-default' : 'bg-white'}`}
                        />
                      </td>
                      <td className="px-5 py-4 text-center">
                        <div className="flex justify-center gap-2">
                          {item.status === 'ATIVO' && item.id_item && (
                            <button 
                              onClick={() => handleDevolverItem(item.id_item)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-[10px] font-black hover:bg-green-200 transition-colors uppercase"
                            >
                              <CheckCircle size={14} /> Devolver
                            </button>
                          )}
                          {!isBloqueado && (
                            <button onClick={() => removerDoCarrinho(item.id_publicacao)} className="p-2 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all" title="Remover da lista">
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* RODAPÉ */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
          <button onClick={() => navigate('/emprestimos')} className="px-6 py-2.5 border border-gray-300 rounded-lg font-bold text-gray-600 hover:bg-white transition-colors">
            CANCELAR
          </button>
          <button onClick={handleAtualizarGeral} className="px-6 py-2.5 bg-orange-500 text-white rounded-lg font-bold hover:bg-orange-600 shadow-md flex items-center gap-2 transition-all active:scale-95">
            <Save size={20} /> SALVAR ALTERAÇÕES
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditarEmprestimo;