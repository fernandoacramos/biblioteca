import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import api from '../services/api';

export default function Generos() {
  const [generos, setGeneros] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [busca, setBusca] = useState('');

  // Estados para o formulário
  // [NOVO] Adicionamos idEmEdicao para saber se estamos criando ou editando
  const [idEmEdicao, setIdEmEdicao] = useState(null); 
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [erroForm, setErroForm] = useState('');

  const carregarGeneros = async () => {
    try {
      setCarregando(true);
      const resposta = await api.get('/generos');
      setGeneros(resposta.data);
    } catch (erro) {
      console.error('Erro ao buscar gêneros:', erro);
      alert('Não foi possível carregar os gêneros.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarGeneros();
  }, []);

  // [NOVO] Função para resetar o formulário e fechar
  const fecharELimparFormulario = () => {
    setNome('');
    setDescricao('');
    setIdEmEdicao(null);
    setErroForm('');
    setMostrarForm(false);
  };

  // [NOVO] Função chamada ao clicar no ícone do Lápis
  const handleEditClick = (genero) => {
    // 1. Preenche os estados do formulário com os dados do gênero clicado
    setIdEmEdicao(genero.id_genero);
    setNome(genero.nome);
    setDescricao(genero.descricao || '');
    setErroForm('');
    // 2. Abre o formulário
    setMostrarForm(true);
  };

  // Função para criar OU atualizar (unificada)
  const handleSalvar = async (e) => {
    e.preventDefault();
    setErroForm('');

    if (!nome.trim()) {
      setErroForm('O nome do gênero é obrigatório.');
      return;
    }

    try {
      if (idEmEdicao) {
        // [NOVO] Se tem ID, estamos EDITANDO (PUT)
        await api.put(`/generos/${idEmEdicao}`, { nome, descricao });
      } else {
        // Se NÃO tem ID, estamos CRIANDO (POST)
        await api.post('/generos', { nome, descricao });
      }
      
      fecharELimparFormulario(); // Limpa e fecha
      carregarGeneros(); // Recarrega a tabela
    } catch (erro) {
      console.error('Erro ao salvar gênero:', erro);
      if (erro.response?.status === 409) {
        setErroForm('Este gênero já está cadastrado.');
      } else {
        setErroForm('Erro ao salvar o gênero. Tente novamente.');
      }
    }
  };

  const handleDeletar = async (id_genero, nome_genero) => {
    if (!window.confirm(`Tem certeza que deseja excluir o gênero "${nome_genero}"?`)) {
      return;
    }

    try {
      await api.delete(`/generos/${id_genero}`);
      carregarGeneros();
    } catch (erro) {
      console.error('Erro ao deletar gênero:', erro);
      alert('Erro ao excluir o gênero.');
    }
  };

 // Filtra os gêneros na tela APENAS pelo nome
  const generosFiltrados = generos.filter(g => {
    const termo = busca.toLowerCase().trim();
    return g.nome ? g.nome.toLowerCase().includes(termo) : false;
  });

  return (
   <div className="p-6 max-w-[1400px] mx-auto space-y-6">
    
      {/* Cabeçalho */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
        <div>
          <h1 className="text-2xl font-display font-semibold text-gray-800">Gêneros Literários</h1>
          <p className="text-sm text-stone-500 mt-1">Gerencie as categorias dos livros da biblioteca.</p>
        </div>
        
        <button 
          // [NOVO] Usamos a função de limpar ao fechar/cancelar
          onClick={() => mostrarForm ? fecharELimparFormulario() : setMostrarForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
        >
          {mostrarForm ? <X size={18} /> : <Plus size={18} />}
          {/* [NOVO] Título muda baseado se estamos editando ou criando */}
          {mostrarForm ? 'Cancelar' : 'Novo Gênero'}
        </button>
      </div>

      {/* Formulário (Aparece ao clicar no botão ou no lápis) */}
      {mostrarForm && (
        <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-sm animate-in fade-in slide-in-from-top-4 duration-200">
          {/* [NOVO] Título do form muda */}
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            {idEmEdicao ? `Editar Gênero: ${generos.find(g=>g.id_genero === idEmEdicao)?.nome}` : 'Cadastrar Novo Gênero'}
          </h2>
          
          {erroForm && <p className="text-sm text-red-600 mb-4">{erroForm}</p>}

          <form onSubmit={handleSalvar} className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                <input 
                  type="text" 
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: Ficção Científica"
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm"
                  autoFocus
                />
              </div>
              <div className="flex-[2]">
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <input 
                  type="text" 
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Breve descrição da categoria..."
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end mt-2">
              <button 
                type="submit" 
                className="px-6 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors"
              >
                {/* [NOVO] Texto do botão muda */}
                {idEmEdicao ? 'Salvar Alterações' : 'Salvar Gênero'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Barra de Pesquisa */}
      <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex items-center gap-3">
        <Search size={20} className="text-stone-400" />
        <input 
          type="text" 
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar gênero por nome ou descrição..." 
          className="flex-1 bg-transparent border-none focus:outline-none text-sm text-gray-700 placeholder:text-stone-400"
        />
      </div>

      {/* Tabela */}
      <div className="bg-white border border-stone-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200">
                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Nome</th>
                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Descrição</th>
                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {carregando ? (
                <tr>
                  <td colSpan="3" className="px-6 py-8 text-center text-sm text-stone-500">
                    Carregando gêneros...
                  </td>
                </tr>
              ) : generosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="3" className="px-6 py-8 text-center text-sm text-stone-500">
                    Nenhum gênero encontrado.
                  </td>
                </tr>
              ) : (
                generosFiltrados.map((genero) => (
                  <tr key={genero.id_genero} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-800">{genero.nome}</td>
                    <td className="px-6 py-4 text-sm text-stone-500 truncate max-w-md">{genero.descricao || '-'}</td>
                    <td className="px-6 py-4 text-sm text-right flex justify-end gap-3">
                      {/* [NOVO] Agora o botão tem onClick e título correto */}
                      <button 
                        onClick={() => handleEditClick(genero)} // Chama a função de edição
                        className="p-1.5 text-stone-400 hover:text-brand-600 hover:bg-brand-50 rounded-md transition-colors" 
                        title="Editar"
                      >
                        <Pencil size={18} />
                      </button>
                      <button 
                        onClick={() => handleDeletar(genero.id_genero, genero.nome)}
                        className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" 
                        title="Excluir"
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
    </div>
  );
}