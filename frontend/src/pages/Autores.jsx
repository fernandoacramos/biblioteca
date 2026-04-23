import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  Edit, Trash2, X, Globe, User, 
  Loader2, Search, CheckCircle2, Plus 
} from 'lucide-react';

export default function Autores() {
    const [autores, setAutores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [formData, setFormData] = useState({ nome: '', nacionalidade: '' });

    useEffect(() => {
        carregarAutores();
    }, []);

    const carregarAutores = async () => {
        try {
            setLoading(true);
            const res = await api.get('/autores');
            setAutores(res.data);
        } catch (err) {
            console.error("Erro ao carregar autores:", err);
        } finally {
            setLoading(false);
        }
    };

    const autoresFiltrados = autores.filter(autor => 
        autor.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (autor.nacionalidade && autor.nacionalidade.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (formData.id_autor) {
                await api.put(`/autores/${formData.id_autor}`, formData);
            } else {
                await api.post('/autores', formData);
            }
            fecharFormulario();
            carregarAutores();
        } catch (err) {
            alert("Erro na operação.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (autor) => {
        setFormData({ ...autor });
        setMostrarFormulario(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const fecharFormulario = () => {
        setFormData({ nome: '', nacionalidade: '' });
        setMostrarFormulario(false);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Deseja excluir este autor?")) {
            try {
                await api.delete(`/autores/${id}`);
                carregarAutores();
            } catch (err) {
                alert("Erro ao excluir. Verifique dependências.");
            }
        }
    };

    return (
        /* ESTA CLASSE ABAIXO É A CHAVE: 
           p-6 md:p-10 (Margem interna igual a Usuários)
           max-w-[1600px] mx-auto (Centraliza e limita a largura)
        */
        <div className="p-6 md:p-10 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
            
            {/* TÍTULO E BOTÃO NOVO */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-6">
                <div>
                    <h1 className="text-3xl font-bold text-stone-900 tracking-tight font-display">Autores</h1>
                    <p className="text-stone-500 mt-1">Gerencie os escritores e colaboradores do acervo técnico.</p>
                </div>
                {!mostrarFormulario && (
                    <button 
                        onClick={() => setMostrarFormulario(true)}
                        className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-lg font-bold text-sm transition-all shadow-sm active:scale-95"
                    >
                        <Plus size={18} /> Novo Autor
                    </button>
                )}
            </div>

            {/* FORMULÁRIO (PADRÃO DE RENDERIZAÇÃO INTEGRADA) */}
            {mostrarFormulario && (
                <div className="bg-white rounded-xl shadow-md border border-stone-200 overflow-hidden animate-in slide-in-from-top-4 duration-300">
                    <div className="p-4 bg-stone-50 border-b border-stone-200 flex justify-between items-center px-8">
                        <span className="text-xs font-black uppercase tracking-widest text-stone-400">
                            {formData.id_autor ? 'Editar Autor' : 'Cadastrar Novo Autor'}
                        </span>
                        <button onClick={fecharFormulario} className="text-stone-400 hover:text-stone-600 p-1">
                            <X size={20} />
                        </button>
                    </div>
                    
                    <form onSubmit={handleSubmit} className="p-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="block text-xs font-bold text-stone-600 uppercase ml-1">Nome Completo *</label>
                                <div className="relative group">
                                    <User className="absolute left-3 top-3.5 text-stone-300 group-focus-within:text-amber-500 transition-colors" size={20} />
                                    <input 
                                        type="text" required
                                        className="w-full pl-11 p-3 bg-white border border-stone-200 rounded-xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all"
                                        value={formData.nome}
                                        onChange={e => setFormData({...formData, nome: e.target.value})}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-xs font-bold text-stone-600 uppercase ml-1">Nacionalidade</label>
                                <div className="relative group">
                                    <Globe className="absolute left-3 top-3.5 text-stone-300 group-focus-within:text-amber-500 transition-colors" size={20} />
                                    <input 
                                        type="text"
                                        className="w-full pl-11 p-3 bg-white border border-stone-200 rounded-xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all"
                                        value={formData.nacionalidade || ''}
                                        onChange={e => setFormData({...formData, nacionalidade: e.target.value})}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 flex justify-end gap-3 border-t border-stone-100 pt-6">
                            <button 
                                type="button" onClick={fecharFormulario}
                                className="px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-stone-500 hover:bg-stone-100 transition-all"
                            >
                                Cancelar
                            </button>
                            <button 
                                type="submit" disabled={isSubmitting}
                                className="flex items-center gap-2 bg-stone-900 hover:bg-black text-white px-8 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95 disabled:opacity-50"
                            >
                                {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                                {formData.id_autor ? 'Salvar Alterações' : 'Cadastrar Autor'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* LISTAGEM / CONSULTA */}
            <div className="space-y-6">
                <div className="relative max-w-md group">
                    <Search className="absolute left-4 top-3.5 text-stone-400 group-focus-within:text-amber-600 transition-colors" size={20} />
                    <input 
                        type="text"
                        placeholder="Buscar por nome ou nacionalidade..."
                        className="w-full pl-12 pr-4 py-3.5 bg-white border border-stone-200 rounded-2xl shadow-sm focus:ring-4 focus:ring-amber-500/10 outline-none transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-stone-50/50 border-b border-stone-200">
                            <tr>
                                <th className="p-5 text-[10px] font-bold text-stone-400 uppercase tracking-widest text-center w-24 border-r border-stone-100">ID</th>
                                <th className="p-5 text-[10px] font-bold text-stone-400 uppercase tracking-widest">Nome do Autor</th>
                                <th className="p-5 text-[10px] font-bold text-stone-400 uppercase tracking-widest">Nacionalidade</th>
                                <th className="p-5 text-[10px] font-bold text-stone-400 uppercase tracking-widest text-right pr-8">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="p-20 text-center text-amber-600">
                                        <Loader2 className="animate-spin mx-auto" size={32} />
                                    </td>
                                </tr>
                            ) : autoresFiltrados.map(autor => (
                                <tr key={autor.id_autor} className="hover:bg-amber-50/30 transition-colors group">
                                    <td className="p-5 text-center font-mono text-xs text-stone-400 border-r border-stone-100">
                                        #{String(autor.id_autor).padStart(3, '0')}
                                    </td>
                                    <td className="p-5">
                                        <div className="font-bold text-stone-800 text-base">{autor.nome}</div>
                                    </td>
                                    <td className="p-5">
                                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-stone-100 text-stone-600 text-xs font-medium border border-stone-200 uppercase">
                                            {autor.nacionalidade || '---'}
                                        </span>
                                    </td>
                                    <td className="p-5 text-right pr-8">
                                        <div className="flex justify-end gap-2">
                                            <button 
                                                onClick={() => handleEdit(autor)}
                                                className="p-2.5 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all"
                                            >
                                                <Edit size={18} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(autor.id_autor)}
                                                className="p-2.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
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
        </div>
    );
}