import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import api from '../services/api';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [busca, setBusca] = useState('');

  // Estados do formulário atualizados com os novos campos
  const [idEmEdicao, setIdEmEdicao] = useState(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cpf, setCpf] = useState('');
  const [tipo, setTipo] = useState(''); 
  const [matricula, setMatricula] = useState('');
  const [status, setStatus] = useState('ativo'); 
  const [dataNascimento, setDataNascimento] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [senha, setSenha] = useState('');
  const [erroForm, setErroForm] = useState('');

  const carregarUsuarios = async () => {
    try {
      setCarregando(true);
      const resposta = await api.get('/usuarios');
      setUsuarios(resposta.data);
    } catch (erro) {
      console.error('Erro ao buscar usuários:', erro);
      alert('Não foi possível carregar os usuários.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarUsuarios();
  }, []);

  const fecharELimparFormulario = () => {
    setNome('');
    setEmail('');
    setTelefone('');
    setCpf('');
    setTipo('');
    setMatricula('');
    setStatus('ativo');
    setDataNascimento('');
    setObservacoes('');
    setSenha('');
    setIdEmEdicao(null);
    setErroForm('');
    setMostrarForm(false);
  };

  const handleEditClick = (usuario) => {
    setIdEmEdicao(usuario.id_usuario);
    setNome(usuario.nome);
    setEmail(usuario.email);
    setTelefone(usuario.telefone || '');
    setCpf(usuario.cpf || '');
    setTipo(usuario.tipo);
    setMatricula(usuario.matricula || '');
    setStatus(usuario.status || 'ativo');
    
    // Formata a data de nascimento para YYYY-MM-DD para o input type="date"
    if (usuario.data_nascimento) {
      setDataNascimento(usuario.data_nascimento.split('T')[0]);
    } else {
      setDataNascimento('');
    }

    setObservacoes(usuario.observacoes || '');
    setSenha(''); // A senha sempre vem vazia por segurança
    setErroForm('');
    setMostrarForm(true);
  };

  const handleSalvar = async (e) => {
    e.preventDefault();
    setErroForm('');

    if (!nome || !email || !tipo || (!idEmEdicao && !senha)) {
      setErroForm('Nome, e-mail, nível de acesso e senha são obrigatórios.');
      return;
    }

    // Montando o payload com os novos campos
    const dados = { 
      nome, 
      email, 
      telefone, 
      cpf,
      tipo, 
      matricula, 
      status,
      data_nascimento: dataNascimento || null, // Envia null se estiver vazio
      observacoes,
      senha 
    };

    try {
      if (idEmEdicao) {
        await api.put(`/usuarios/${idEmEdicao}`, dados);
      } else {
        await api.post('/usuarios', dados);
      }
      
      fecharELimparFormulario();
      carregarUsuarios();
    } catch (erro) {
      console.error('Erro ao salvar usuário:', erro);
      if (erro.response?.status === 409) {
        setErroForm(erro.response.data.mensagem);
      } else {
        setErroForm('Erro ao salvar o usuário. Verifique os dados e tente novamente.');
      }
    }
  };

  const handleDeletar = async (id_usuario, nome_usuario) => {
    if (!window.confirm(`Tem certeza que deseja remover o usuário "${nome_usuario}"?`)) {
      return;
    }

    try {
      await api.delete(`/usuarios/${id_usuario}`);
      carregarUsuarios();
    } catch (erro) {
      console.error('Erro ao deletar usuário:', erro);
      alert(erro.response?.data?.mensagem || 'Erro ao remover o usuário.');
    }
  };

  // Filtra por nome, e-mail, matrícula ou CPF
  const usuariosFiltrados = usuarios.filter(u => {
    const termo = busca.toLowerCase().trim();
    const matchNome = u.nome?.toLowerCase().includes(termo);
    const matchEmail = u.email?.toLowerCase().includes(termo);
    const matchMatricula = u.matricula?.toLowerCase().includes(termo);
    const matchCpf = u.cpf?.toLowerCase().includes(termo);
    return matchNome || matchEmail || matchMatricula || matchCpf;
  });

  // Função atualizada para formatar o Tipo (agora os dados do banco vem em MAIÚSCULO)
  const BadgeTipo = ({ tipo }) => {
    if (!tipo) return null;
    const tipoLower = tipo.toLowerCase();
    const cores = {
      admin: 'bg-red-100 text-red-700',
      bibliotecario: 'bg-blue-100 text-blue-700',
      leitor: 'bg-emerald-100 text-emerald-700',
      professor: 'bg-purple-100 text-purple-700',
      aluno: 'bg-orange-100 text-orange-700',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${cores[tipoLower] || 'bg-gray-100 text-gray-700'}`}>
        {tipo.charAt(0).toUpperCase() + tipoLower.slice(1)}
      </span>
    );
  };

  // Novo visual para o Status
  const BadgeStatus = ({ status }) => {
    if (!status) return null;
    const statusLower = status.toLowerCase();
    const cores = {
      ativo: 'bg-green-100 text-green-700',
      inativo: 'bg-gray-100 text-gray-700',
      bloqueado: 'bg-red-100 text-red-700',
      pendente: 'bg-yellow-100 text-yellow-700',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${cores[statusLower] || 'bg-gray-100 text-gray-700'}`}>
        {status.charAt(0).toUpperCase() + statusLower.slice(1)}
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-semibold text-gray-800">Usuários</h1>
          <p className="text-sm text-stone-500 mt-1">Gerencie os acessos ao sistema e os leitores da biblioteca.</p>
        </div>
        
        <button 
          onClick={() => mostrarForm ? fecharELimparFormulario() : setMostrarForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg  transition-colors shadow-sm"
        >
          {mostrarForm ? <X size={18} /> : <Plus size={18} />}
          {mostrarForm ? 'Cancelar' : 'Novo Usuário'}
        </button>
      </div>

      {/* Formulário */}
      {mostrarForm && (
        <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-sm animate-in fade-in slide-in-from-top-4 duration-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            {idEmEdicao ? `Editar Usuário: ${usuarios.find(u => u.id_usuario === idEmEdicao)?.nome}` : 'Cadastrar Novo Usuário'}
          </h2>
          
          {erroForm && <p className="text-sm text-red-600 mb-4">{erroForm}</p>}

          <form onSubmit={handleSalvar} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo *</label>
                <input 
                  type="text" value={nome} onChange={(e) => setNome(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none text-sm"
                  autoFocus required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">E-mail *</label>
                <input 
                  type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CPF</label>
                <input 
                  type="text" value={cpf} onChange={(e) => setCpf(e.target.value)}
                  placeholder="000.000.000-00"
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                <input 
                  type="text" value={telefone} onChange={(e) => setTelefone(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data de Nascimento</label>
                <input 
                  type="date" value={dataNascimento} onChange={(e) => setDataNascimento(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Matrícula</label>
                <input 
                  type="text" value={matricula} onChange={(e) => setMatricula(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nível de Acesso *</label>
                <select 
                  value={tipo} 
                  onChange={(e) => setTipo(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none text-sm bg-white"
                  required 
                >
                  <option value="" disabled>Selecione...</option>
                  <option value="LEITOR">Leitor</option>
                  <option value="ALUNO">Aluno</option> 
                  <option value="PROFESSOR">Professor</option>
                  <option value="BIBLIOTECARIO">Bibliotecário</option>
                  <option value="ADMIN">Administrador</option>
                </select>
              </div>  

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select 
                  value={status} 
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none text-sm bg-white"
                >
                  <option value="ativo">Ativo</option>
                  <option value="inativo">Inativo</option> 
                  <option value="bloqueado">Bloqueado</option>
                  <option value="pendente">Pendente</option>
                </select>
              </div>

              <div className="lg:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Observações</label>
                <textarea 
                  value={observacoes} onChange={(e) => setObservacoes(e.target.value)}
                  rows="2"
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none text-sm resize-none"
                ></textarea>
              </div>

              <div className="lg:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {idEmEdicao ? 'Nova Senha (deixe em branco para não alterar)' : 'Senha de Acesso *'}
                </label>
                <input 
                  type="password" value={senha} onChange={(e) => setSenha(e.target.value)}
                  className="w-full max-w-md px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none text-sm"
                  required={!idEmEdicao} 
                />
              </div>

            </div>
            
            <div className="flex justify-end mt-4 pt-4 border-t border-stone-100">
              <button 
                type="submit" 
                className="px-6 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors"
              >
                {idEmEdicao ? 'Salvar Alterações' : 'Cadastrar Usuário'}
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
          placeholder="Buscar por nome, e-mail, CPF ou matrícula..." 
          className="flex-1 bg-transparent border-none focus:outline-none text-sm text-gray-700 placeholder:text-stone-400"
        />
      </div>

      {/* Tabela */}
      <div className="bg-white border border-stone-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200">
                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Nome & CPF</th>
                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Contato</th>
                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Matrícula</th>
                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Acesso</th>
                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {carregando ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-sm text-stone-500">
                    Carregando usuários...
                  </td>
                </tr>
              ) : usuariosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-sm text-stone-500">
                    Nenhum usuário encontrado.
                  </td>
                </tr>
              ) : (
                usuariosFiltrados.map((usuario) => (
                  <tr key={usuario.id_usuario} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-800">{usuario.nome}</div>
                      {usuario.cpf && <div className="text-xs text-stone-400 mt-0.5">CPF: {usuario.cpf}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-stone-600">{usuario.email}</div>
                      {usuario.telefone && <div className="text-xs text-stone-400 mt-0.5">{usuario.telefone}</div>}
                    </td>
                    <td className="px-6 py-4 text-sm text-stone-500">{usuario.matricula || '-'}</td>
                    <td className="px-6 py-4"><BadgeTipo tipo={usuario.tipo} /></td>
                    <td className="px-6 py-4"><BadgeStatus status={usuario.status} /></td>
                    <td className="px-6 py-4 text-sm text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => handleEditClick(usuario)}
                          className="p-1.5 text-stone-400 hover:text-brand-600 hover:bg-brand-50 rounded-md transition-colors" 
                          title="Editar"
                        >
                          <Pencil size={18} />
                        </button>
                        <button 
                          onClick={() => handleDeletar(usuario.id_usuario, usuario.nome)}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" 
                          title="Excluir Usuário"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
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