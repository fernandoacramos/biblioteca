import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from 'axios';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

// Validação com Yup
const schema = yup.object({
  id_usuario: yup.string().required('Selecione um utilizador.'),
  id_publicacao: yup.string().required('Selecione uma publicação.'),
  data_prevista_devolucao: yup.date()
    .transform((curr, orig) => orig === '' ? null : curr)
    .required('A data de devolução é obrigatória.')
    .min(new Date(), 'A data não pode ser no passado.')
}).required();

const NovoEmprestimo = () => {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState([]);
  const [publicacoes, setPublicacoes] = useState([]);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema)
  });

  // Carregar dados para os selects ao iniciar o ecrã
  useEffect(() => {
    const buscarDados = async () => {
      try {
        const resUsuarios = await api.get('/usuarios');
        const resPublicacoes = await api.get('/publicacoes');
        setUsuarios(resUsuarios.data);
        setPublicacoes(resPublicacoes.data);
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      }
    };
    buscarDados();
  }, []);

  const onSubmit = async (data) => {
    try {
      // Formatar a data para o padrão do MySQL (YYYY-MM-DD)
      const payload = {
        ...data,
        data_prevista_devolucao: new Date(data.data_prevista_devolucao).toISOString().split('T')[0],
        id_estoque: 1 // Temporário, dependendo de como está a gerir o estoque no backend
      };

      await api.post('/emprestimos', payload);
      alert('Empréstimo registado com sucesso!');
      navigate('/emprestimos'); // Volta para a lista
    } catch (error) {
      alert('Erro ao registar: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Cabeçalho seguindo o padrão image_7c929f.png */}
      <div className="flex justify-between items-center bg-white p-6 rounded-t-xl border-b mb-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
            <svg xmlns="http://www.000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Novo Empréstimo</h1>
            <p className="text-gray-500 text-sm">Registo de saída de publicações</p>
          </div>
        </div>
        <button 
          onClick={() => navigate('/emprestimos')}
          className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-medium"
        >
          <ArrowLeft size={18} /> Voltar para Consulta
        </button>
      </div>

      {/* Formulário */}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-8 rounded-xl shadow-sm border">
        <h2 className="text-lg font-bold text-gray-800 mb-6 border-b pb-2">Dados do Empréstimo</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Select de Utilizador */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Utilizador *</label>
            <select 
              {...register("id_usuario")}
              className={`w-full p-3 border rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none ${errors.id_usuario ? 'border-red-500' : 'border-gray-200'}`}
            >
              <option value="">Selecione um utilizador...</option>
              {usuarios.map(u => (
                <option key={u.id_usuario} value={u.id_usuario}>{u.nome}</option>
              ))}
            </select>
            {errors.id_usuario && <span className="text-red-500 text-xs mt-1">{errors.id_usuario.message}</span>}
          </div>

          {/* Select de Publicação */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Publicação *</label>
            <select 
              {...register("id_publicacao")}
              className={`w-full p-3 border rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none ${errors.id_publicacao ? 'border-red-500' : 'border-gray-200'}`}
            >
              <option value="">Selecione uma publicação...</option>
              {publicacoes.map(p => (
                <option key={p.id_publicacao} value={p.id_publicacao}>{p.titulo}</option>
              ))}
            </select>
            {errors.id_publicacao && <span className="text-red-500 text-xs mt-1">{errors.id_publicacao.message}</span>}
          </div>

          {/* Data de Devolução */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Previsão de Devolução *</label>
            <input 
              type="date" 
              {...register("data_prevista_devolucao")}
              className={`w-full p-3 border rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none ${errors.data_prevista_devolucao ? 'border-red-500' : 'border-gray-200'}`}
            />
            {errors.data_prevista_devolucao && <span className="text-red-500 text-xs mt-1">{errors.data_prevista_devolucao.message}</span>}
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="flex gap-4 pt-4 border-t">
          <button 
            type="submit" 
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-lg transition-colors flex justify-center items-center gap-2"
          >
            FINALIZAR REGISTO
          </button>
          <button 
            type="button" 
            onClick={() => navigate('/emprestimos')}
            className="px-8 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-lg transition-colors"
          >
            CANCELAR
          </button>
        </div>
      </form>
    </div>
  );
};

export default NovoEmprestimo;