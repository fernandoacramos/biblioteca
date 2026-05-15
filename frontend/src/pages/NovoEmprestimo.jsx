import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api'; 
import { gerarComprovantePDF } from '../utils/relatorioPDF'; // Importação do nosso utilitário
import { Book, User, ArrowLeft, Save, X, Plus, Trash2, BookOpen } from 'lucide-react';

const NovoEmprestimo = () => {
  const navigate = useNavigate();

  // ── ESTADOS (STATE) ──
  const [usuarios, setUsuarios] = useState([]);
  const [publicacoes, setPublicacoes] = useState([]);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState('');
  const [publicacaoSelecionada, setPublicacaoSelecionada] = useState('');
  const [carrinho, setCarrinho] = useState([]);
  const [carregando, setCarregando] = useState(false); // Adicionado para controle de UI

  // ── BUSCA INICIAL DE DADOS ──
  useEffect(() => {
    const carregarDados = async () => {
      try {
        const resUsuarios = await api.get('/usuarios');
        const resPublicacoes = await api.get('/publicacoes');
        
        setUsuarios(resUsuarios.data.usuarios || resUsuarios.data || []);
        setPublicacoes(resPublicacoes.data.publicacoes || resPublicacoes.data || []);
      } catch (erro) {
        console.error("Erro ao carregar dados iniciais:", erro);
      }
    };
    carregarDados();
  }, []);

  // ── LÓGICA DO CARRINHO ──
  const adicionarAoCarrinho = () => {
    if (!publicacaoSelecionada) return;

    const livro = publicacoes.find(p => p.id_publicacao === parseInt(publicacaoSelecionada));
    
    if (carrinho.some(item => item.id_publicacao === livro.id_publicacao)) {
      alert("Esta publicação já foi adicionada à lista.");
      return;
    }

    const dataPadrao = new Date();
    dataPadrao.setDate(dataPadrao.getDate() + 7);

    setCarrinho([...carrinho, {
      ...livro,
      data_prevista_devolucao: dataPadrao.toISOString().split('T')[0],
      id_estoque: livro.id_estoque || 1 
    }]);

    setPublicacaoSelecionada(''); 
  };

  const removerDoCarrinho = (idPublicacao) => {
    setCarrinho(carrinho.filter(item => item.id_publicacao !== idPublicacao));
  };

  const alterarDataDevolucao = (idPublicacao, novaData) => {
    setCarrinho(carrinho.map(item => 
      item.id_publicacao === idPublicacao 
        ? { ...item, data_prevista_devolucao: novaData } 
        : item
    ));
  };

  // ── SUBMISSÃO COM AUTOMAÇÃO DE PDF ──
  const handleFinalizar = async () => {
    if (!usuarioSelecionado) {
      alert("Por favor, selecione um utilizador.");
      return;
    }
    if (carrinho.length === 0) {
      alert("Adicione pelo menos uma publicação ao empréstimo.");
      return;
    }

    const payload = {
      id_usuario: parseInt(usuarioSelecionado),
      itens: carrinho.map(item => ({
        id_publicacao: item.id_publicacao,
        id_estoque: item.id_estoque,
        data_prevista_devolucao: item.data_prevista_devolucao
      }))
    };

    try {
      setCarregando(true);
      const response = await api.post('/emprestimos', payload);
      
      // Captura o ID do empréstimo criado (ajuste conforme o retorno da sua API)
      const novoIdEmprestimo = response.data.id_emprestimo || response.data.id || "N/A";

      // ── AUTOMAÇÃO DE IMPRESSÃO ──
      const desejaImprimir = window.confirm("Empréstimo registado com sucesso! \n\nDeseja gerar o comprovante em PDF agora?");

      if (desejaImprimir) {
        // Busca o nome do usuário para o PDF
        const usuarioAtivo = usuarios.find(u => u.id_usuario === parseInt(usuarioSelecionado));
        const nomeLeitor = usuarioAtivo ? usuarioAtivo.nome : "Leitor não identificado";
        
        gerarComprovantePDF(novoIdEmprestimo, nomeLeitor, carrinho);
      }

      navigate('/emprestimos');
    } catch (erro) {
      console.error("Erro ao registar:", erro);
      alert("Erro ao registar o empréstimo. Verifique a consola.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      
      {/* CABEÇALHO */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
            <BookOpen className="text-orange-500" size={28} />
            Novo Empréstimo
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            Registo de saída de acervo (Múltiplos itens suportados)
          </p>
        </div>
        
        <button 
          onClick={() => navigate('/emprestimos')}
          className="px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 hover:text-gray-800 font-medium transition-colors flex items-center gap-2 shadow-sm"
        >
          <ArrowLeft size={18} /> Voltar para Consulta
        </button>
      </div>

      <div className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ${carregando ? 'opacity-50 pointer-events-none' : ''}`}>
        
        {/* SECÇÃO 1: DADOS DO UTILIZADOR */}
        <div className="p-6 border-b border-gray-100 bg-gray-50/30">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <User size={20} className="text-orange-500" />
            Dados do Leitor
          </h2>
          <div className="w-full md:w-1/2">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Selecionar Utilizador *</label>
            <select
              value={usuarioSelecionado}
              onChange={(e) => setUsuarioSelecionado(e.target.value)}
              disabled={carrinho.length > 0}
              className={`w-full p-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${carrinho.length > 0 ? 'bg-gray-100 cursor-not-allowed border-gray-200' : 'bg-white border-gray-300'}`}
            >
              <option value="">Selecione um utilizador...</option>
              {usuarios.map(u => (
                <option key={u.id_usuario} value={u.id_usuario}>
                  {u.nome}
                </option>
              ))}
            </select>

            {carrinho.length > 0 && (
              <p className="text-[10px] text-orange-600 font-bold mt-1 uppercase tracking-tight">
                Utilizador bloqueado enquanto houver lançamentos no carrinho.
              </p>
            )}
          </div>
        </div>

        {/* SECÇÃO 2: ADICIONAR LIVROS */}
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Book size={20} className="text-orange-500" />
            Adicionar Livros
          </h2>

          <div className="flex flex-col sm:flex-row items-end gap-3 mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
            <div className="flex-1 w-full">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Buscar Publicação</label>
              <select 
                value={publicacaoSelecionada}
                onChange={(e) => setPublicacaoSelecionada(e.target.value)}
                className="w-full p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
              >
                <option value="">-- Escolha um livro para adicionar --</option>
                {publicacoes.map(p => (
                  <option key={p.id_publicacao} value={p.id_publicacao}>
                    {p.titulo} {p.genero ? `(${p.genero})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <button 
              onClick={adicionarAoCarrinho}
              className="w-full sm:w-auto px-5 py-2.5 bg-gray-800 hover:bg-gray-900 text-white rounded-lg flex items-center justify-center gap-2 transition-colors font-medium shadow-sm"
            >
              <Plus size={20} /> Adicionar
            </button>
          </div>

          {/* TABELA DE CARRINHO */}
          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Gênero / Tipo</th>
                  <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Título / Edição</th>
                  <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Previsão de Devolução</th>
                  <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {carrinho.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-5 py-10 text-center text-gray-400 bg-gray-50/50 italic">
                      Nenhuma publicação selecionada.
                    </td>
                  </tr>
                ) : (
                  carrinho.map((item) => (
                    <tr key={item.id_publicacao} className="hover:bg-gray-50/30 transition-colors">
                      <td className="px-5 py-4">
                        <span className="px-2 py-0.5 bg-stone-100 text-stone-600 rounded text-[10px] font-bold border border-stone-200 uppercase">
                          {item.genero || 'LIVRO'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-gray-800">{item.titulo}</div>
                        <div className="text-[10px] text-gray-400">ID: {item.id_publicacao}</div>
                      </td>
                      <td className="px-5 py-4">
                        <input 
                          type="date" 
                          value={item.data_prevista_devolucao}
                          onChange={(e) => alterarDataDevolucao(item.id_publicacao, e.target.value)}
                          className="p-1.5 border border-gray-200 rounded-lg text-sm text-gray-700 focus:ring-1 focus:ring-orange-500 focus:outline-none"
                        />
                      </td>
                      <td className="px-5 py-4 text-center">
                        <button 
                          onClick={() => removerDoCarrinho(item.id_publicacao)}
                          className="p-2 text-red-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* RODAPÉ */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex flex-col-reverse sm:flex-row justify-end gap-3">
          <button 
            onClick={() => navigate('/emprestimos')}
            className="w-full sm:w-auto px-6 py-2.5 bg-white border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-100 font-bold transition-all shadow-sm"
          >
            CANCELAR
          </button>
          <button 
            onClick={handleFinalizar}
            disabled={carregando}
            className="w-full sm:w-auto px-6 py-2.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-bold transition-all shadow-md flex items-center justify-center gap-2 active:scale-95 disabled:bg-gray-400"
          >
            <Save size={20} /> {carregando ? 'A GUARDAR...' : 'FINALIZAR REGISTO'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default NovoEmprestimo;