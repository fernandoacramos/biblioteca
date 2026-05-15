import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, X, User, Mail, Phone, CreditCard, Hash, Calendar, Shield, Info, Lock } from 'lucide-react';
import api from '../services/api';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [busca, setBusca] = useState('');

  // Estados do formulário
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
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => { carregarUsuarios(); }, []);

  // Sincroniza os dados quando clica em editar
  useEffect(() => {
    if (idEmEdicao && usuarios.length > 0) {
      const u = usuarios.find(user => user.id_usuario === idEmEdicao);
      if (u) {
        setNome(u.nome || '');
        setEmail(u.email || '');
        setTelefone(u.telefone || '');
        setCpf(u.cpf || '');
        setMatricula(u.matricula || '');
        setTipo(u.tipo ? String(u.tipo).toUpperCase() : '');
        setStatus(u.status || 'ativo');
        setObservacoes(u.observacoes || '');
        if (u.data_nascimento) setDataNascimento(u.data_nascimento.split('T')[0]);
      }
    }
  }, [idEmEdicao, usuarios]);

  const fecharELimparFormulario = () => {
    setIdEmEdicao(null);
    setNome(''); setEmail(''); setTelefone(''); setCpf('');
    setTipo(''); setMatricula(''); setStatus('ativo');
    setDataNascimento(''); setObservacoes(''); setSenha('');
    setErroForm(''); setMostrarForm(false);
  };

  const handleSalvar = async (e) => {
    e.preventDefault();
    const dados = { nome, email, telefone, cpf, tipo, matricula, status, data_nascimento: dataNascimento || null, observacoes, senha };
    try {
      if (idEmEdicao) await api.put(`/usuarios/${idEmEdicao}`, dados);
      else await api.post('/usuarios', dados);
      fecharELimparFormulario();
      carregarUsuarios();
    } catch (erro) {
      setErroForm("Erro ao salvar o usuário. Verifique os dados.");
    }
  };

  const handleDeletar = async (id, nomeUser) => {
    if (window.confirm(`Excluir ${nomeUser}?`)) {
      try { await api.delete(`/usuarios/${id}`); carregarUsuarios(); } 
      catch (e) { alert("Erro ao deletar"); }
    }
  };

  const usuariosFiltrados = usuarios.filter(u => 
    u.nome?.toLowerCase().includes(busca.toLowerCase()) || 
    u.email?.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 mx-6 mt-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
        <div>
          <h1 className="text-2xl font-display font-semibold text-gray-800">Usuários</h1>
          <p className="text-sm text-stone-500 mt-1">Gerencie os acessos ao sistema e os leitores da biblioteca.</p>
        </div>
        
        <button 
          onClick={() => mostrarForm ? fecharELimparFormulario() : setMostrarForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
        >
          {mostrarForm ? <X size={18} /> : <Plus size={18} />}
          {mostrarForm ? 'Cancelar' : 'Novo Usuário'}
        </button>
      </div>

      {mostrarForm && (
        <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-sm animate-in fade-in slide-in-from-top-4 duration-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            {idEmEdicao ? `Editar Usuário: ${nome}` : 'Cadastrar Novo Usuário'}
          </h2>
          
          <form onSubmit={handleSalvar} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo *</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 text-stone-400" size={18} />
                  <input type="text" value={nome} onChange={e => setNome(e.target.value)} required 
                    className="w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">E-mail *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 text-stone-400" size={18} />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required 
                    className="w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CPF</label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-2.5 text-stone-400" size={18} />
                  <input type="text" value={cpf} onChange={e => setCpf(e.target.value)} placeholder="000.000.000-00"
                    className="w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 text-stone-400" size={18} />
                  <input type="text" value={telefone} onChange={e => setTelefone(e.target.value)} placeholder="(00) 00000-0000"
                    className="w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data de Nascimento</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 text-stone-400" size={18} />
                  <input type="date" value={dataNascimento} onChange={e => setDataNascimento(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Matrícula</label>
                <div className="relative">
                  <Hash className="absolute left-3 top-2.5 text-stone-400" size={18} />
                  <input type="text" value={matricula} onChange={e => setMatricula(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nível de Acesso *</label>
                <div className="relative">
                  <Shield className="absolute left-3 top-2.5 text-stone-400" size={18} />
                  <select value={tipo} onChange={e => setTipo(e.target.value)} required 
                    className="w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-sm bg-white">
                    <option value="">Selecione...</option>
                    <option value="LEITOR">Leitor</option>
                    <option value="ALUNO">Aluno</option>
                    <option value="PROFESSOR">Professor</option>
                    <option value="BIBLIOTECARIO">Bibliotecário</option>
                    <option value="ADMIN">Administrador</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Senha {idEmEdicao && '(Opcional)'}</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 text-stone-400" size={18} />
                  <input type="password" value={senha} onChange={e => setSenha(e.target.value)} required={!idEmEdicao}
                    className="w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-sm" />
                </div>
              </div>

              <div className="lg:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Observações</label>
                <div className="relative">
                  <Info className="absolute left-3 top-2.5 text-stone-400" size={18} />
                  <textarea value={observacoes} onChange={e => setObservacoes(e.target.value)} rows="2"
                    className="w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-sm resize-none" />
                </div>
              </div>
            </div>

            {erroForm && <p className="text-sm text-red-600">{erroForm}</p>}
            
            <div className="flex justify-end mt-4 pt-4 border-t border-stone-100">
              <button type="submit" className="px-6 py-2 bg-amber-600 text-white text-sm font-medium rounded-lg hover:bg-amber-700 transition-colors">
                {idEmEdicao ? 'Salvar Alterações' : 'Cadastrar Usuário'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Barra de Busca */}
      <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex items-center gap-3">
        <Search size={20} className="text-stone-400" />
        <input type="text" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar por nome ou e-mail..." 
          className="flex-1 bg-transparent border-none focus:outline-none text-sm text-gray-700 placeholder:text-stone-400" />
      </div>

      {/* Tabela Restaurada */}
      <div className="bg-white border border-stone-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200">
              <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase">Usuário</th>
              <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase">Contacto</th>
              <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase">Acesso</th>
              <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {usuariosFiltrados.map(u => (
              <tr key={u.id_usuario} className="hover:bg-stone-50">
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-800">{u.nome}</div>
                  <div className="text-xs text-stone-400">{u.matricula || 'Sem matrícula'}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-stone-600">{u.email}</div>
                  <div className="text-xs text-stone-400">{u.telefone || '-'}</div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-stone-100 rounded text-xs font-medium text-stone-600">{u.tipo}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => setIdEmEdicao(u.id_usuario) || setMostrarForm(true)} className="p-1.5 text-stone-400 hover:text-amber-600 mr-2 transition-colors"><Pencil size={18}/></button>
                  <button onClick={() => handleDeletar(u.id_usuario, u.nome)} className="p-1.5 text-stone-400 hover:text-red-600 transition-colors"><Trash2 size={18}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}