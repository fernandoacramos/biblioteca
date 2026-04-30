import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Book, Plus, Pencil, Trash2, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom'; // 👈 Adicionado para a navegação
import api from '../services/api';

const Emprestimos = () => {
  const [emprestimos, setEmprestimos] = useState([]);
  const navigate = useNavigate(); // 👈 Hook instanciado aqui

  useEffect(() => {
    fetchEmprestimos();
  }, []);

 const fetchEmprestimos = async () => {
    try {
      // 👈 Mudou de axios.get(...) para api.get(...)
      const response = await api.get('/emprestimos'); 
      setEmprestimos(response.data);
    } catch (error) {
      console.error("Erro ao buscar empréstimos:", error);
    }
  };

  const handleExcluir = async (id) => {
    if (confirm("Deseja realmente arquivar este empréstimo?")) {
      try {
        // 👈 Mudou de axios.delete(...) para api.delete(...)
        await api.delete(`/emprestimos/${id}`);
        fetchEmprestimos();
      } catch (error) {
        alert("Erro ao excluir registro.");
      }
    }
  };

  return (
    <div className="p-6">
      {/* Cabeçalho seguindo o padrão da imagem 7c9335 */}
      <div className="flex justify-between items-center bg-white p-6 rounded-t-xl border-b">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
            <Book size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Gestão de Empréstimos</h1>
            <p className="text-gray-500 text-sm">Controle de saídas e devoluções de publicações</p>
          </div>
        </div>
        
        {/* 👇 Botão atualizado com o onClick apontando para a nova rota */}
        <button 
          onClick={() => navigate('/emprestimos/novo')}
          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus size={20} /> Novo Empréstimo
        </button>
      </div>

      {/* Barra de Pesquisa */}
      <div className="bg-white p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar por usuário ou livro..." 
            className="w-full pl-10 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      {/* Tabela TailWind */}
      <div className="bg-white rounded-b-xl shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 text-xs uppercase font-semibold">
            <tr>
              <th className="px-6 py-4">Usuário</th>
              <th className="px-6 py-4">Publicação</th>
              <th className="px-6 py-4">Data Empréstimo</th>
              <th className="px-6 py-4">Previsão</th>
              <th className="px-6 py-4 text-center">Status</th>
              <th className="px-6 py-4 text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {emprestimos.map((emp) => (
              <tr key={emp.id_emprestimo} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-bold text-gray-800">{emp.usuario_nome}</div>
                  <div className="text-xs text-gray-400">{emp.usuario_email}</div>
                </td>
                <td className="px-6 py-4 text-gray-700 text-sm">{emp.publicacao_titulo}</td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {new Date(emp.data_emprestimo).toLocaleDateString('pt-BR')}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                  {new Date(emp.data_prevista_devolucao).toLocaleDateString('pt-BR')}
                </td>
                <td className="px-6 py-4 text-center">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                    emp.status === 'ATIVO' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {emp.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-center gap-2">
                    <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                      <Pencil size={18} />
                    </button>
                    <button 
                      onClick={() => handleExcluir(emp.id_emprestimo)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Emprestimos;