import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  Edit, Trash2, X, MapPin, 
  Loader2, Search, CheckCircle2, Plus 
} from 'lucide-react';

export default function Localizacao() {
    const [localizacoes, setLocalizacoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [formData, setFormData] = useState({ descricao: '' });

    useEffect(() => {
        carregarLocalizacoes();
    }, []);

    const carregarLocalizacoes = async () => {
        try {
            setLoading(true);
            const res = await api.get('/localizacao');
            setLocalizacoes(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Erro ao carregar localizações:", err);
        } finally {
            setLoading(false);
        }
    };

    const localizacoesFiltradas = localizacoes.filter(loc => 
        loc.descricao?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (formData.id_localizacao) {
                await api.put(`/localizacao/${formData.id_localizacao}`, formData);
            } else {
                await api.post('/localizacao', formData);
            }
            fecharFormulario();
            carregarLocalizacoes();
        } catch (err) {
            alert("Erro ao processar localização.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (loc) => {
        setFormData({ ...loc });
        setMostrarFormulario(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const fecharFormulario = () => {
        setFormData({ descricao: '' });
        setMostrarFormulario(false);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Deseja excluir esta localização?")) {
            try {
                await api.delete(`/localizacao/${id}`);
                carregarLocalizacoes();
            } catch (err) {
                alert("Erro ao excluir. Verifique se há livros neste local.");
            }
        }
    };

    return (
        <div className="p-6 md:p-10 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Cabeçalho */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-6">
                <div>
                    <h1 className="text-3xl font-bold text-stone-900 tracking-tight">Localizações</h1>
                    <p className="text-stone-500 mt-1">Organização física do acervo (Estantes, Salas, Setores).</p>
                </div>
                {!mostrarFormulario && (
                    <button 
                        onClick={() => setMostrarFormulario(true)}
                        className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-lg font-bold text-sm transition-all shadow-sm active:scale-95"
                    >
                        <Plus size={18} /> Nova Localização
                    </button>
                )}
            </div>

            {/* Formulário */}
            {mostrarFormulario && (
                <div className="bg-white rounded-xl shadow-md border border-stone-200 overflow-hidden animate-in slide-in-from-top-4 duration-300">
                    <div className="p-4 bg-stone-50 border-b border-stone-200 flex justify-between items-center px-8">
                        <span className="text-xs font-black uppercase tracking-widest text-stone-400">
                            {formData.id_localizacao ? 'Editar Local' : 'Cadastrar Local'}
                        </span>
                        <button onClick={fecharFormulario} className="text-stone-400 hover:text-stone-600 p-1">
                            <X size={20} />
                        </button>
                    </div>
                    <form onSubmit={handleSubmit} className="p-8">
                        <div className="space-y-2">
                            <label className="block text-xs font-bold text-stone-600 uppercase ml-1">Descrição *</label>
                            <div className="relative group">
                                <MapPin className="absolute left-3 top-3.5 text-stone-300 group-focus-within:text-amber-500 transition-colors" size={20} />
                                <input 
                                    type="text" required
                                    placeholder="Ex: Estante 02 - Corredor B"
                                    className="w-full pl-11 p-3 bg-white border border-stone-200 rounded-xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all"
                                    value={formData.descricao}
                                    onChange={e => setFormData({...formData, descricao: e.target.value})}
                                />
                            </div>
                        </div>
                        <div className="mt-8 flex justify-end gap-3 border-t border-stone-100 pt-6">
                            <button type="button" onClick={fecharFormulario} className="px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-stone-500 hover:bg-stone-100 transition-all">Cancelar</button>
                            <button type="submit" disabled={isSubmitting} className="bg-stone-900 hover:bg-black text-white px-8 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg disabled:opacity-50 flex items-center gap-2">
                                {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                                {formData.id_localizacao ? 'Atualizar' : 'Salvar'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Listagem */}
            <div className="space-y-6">
                <div className="relative max-w-md group">
                    <Search className="absolute left-4 top-3.5 text-stone-400 group-focus-within:text-amber-600 transition-colors" size={20} />
                    <input 
                        type="text" placeholder="Buscar localização..."
                        className="w-full pl-12 pr-4 py-3.5 bg-white border border-stone-200 rounded-2xl shadow-sm outline-none transition-all"
                        value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-stone-50/50 border-b border-stone-200 text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                            <tr>
                                <th className="p-5 text-center w-24">ID</th>
                                <th className="p-5">Descrição</th>
                                <th className="p-5 text-right pr-8">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                            {loading ? (
                                <tr><td colSpan="3" className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-amber-500" size={32} /></td></tr>
                            ) : localizacoesFiltradas.map(loc => (
                                <tr key={loc.id_localizacao} className="hover:bg-amber-50/30 transition-colors group">
                                    <td className="p-5 text-center font-mono text-xs text-stone-400">#{String(loc.id_localizacao).padStart(3, '0')}</td>
                                    <td className="p-5 font-bold text-stone-800">{loc.descricao}</td>
                                    <td className="p-5 text-right pr-8">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => handleEdit(loc)} className="p-2.5 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all"><Edit size={18} /></button>
                                            <button onClick={() => handleDelete(loc.id_localizacao)} className="p-2.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={18} /></button>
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