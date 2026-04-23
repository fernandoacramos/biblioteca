import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { BookPlus, Edit, Trash2, X, Search, CheckCircle2, Loader2, Info } from 'lucide-react';

export default function Publicacoes() {
    const [generos, setGeneros] = useState([]);
    const [autores, setAutores] = useState([]);
    const [localizacoes, setLocalizacoes] = useState([]);
    const [publicacoes, setPublicacoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    
    const [formData, setFormData] = useState({
        id_publicacao: null,
        titulo: '',
        id_autor: '',
        id_genero: '', 
        id_localizacao: '',
        isbn: '',
        editora: '',
        ano_publicacao: '', 
        num_paginas: '',
        tipo_documento: 'Livro', 
        status: 'Disponível',
        qtd_total: 1,
        observacoes: ''
    });

    const handleEdit = (pub) => {
    setFormData({
        id_publicacao: pub.id_publicacao,
        titulo: pub.titulo,
        id_autor: pub.id_autor,
        id_genero: pub.id_genero,
        id_localizacao: pub.id_localizacao,
        isbn: pub.isbn || '',
        editora: pub.editora || '',
        ano_publicacao: pub.ano_publicacao || '',
        num_paginas: pub.num_paginas || '',
        tipo_documento: pub.tipo_documento || 'Livro',
        status: pub.status || 'Disponível',
        qtd_total: pub.qtd_total || 1,
        observacoes: pub.observacoes || ''
    });

    setMostrarFormulario(true);
};

const handleDelete = async (id) => {
    if (!confirm('Deseja excluir esta publicação?')) return;

    try {
        await api.delete(`/publicacoes/${id}`);
        carregarDados();
    } catch (err) {
        console.error(err);
        alert('Erro ao excluir');
    }
};


    
    useEffect(() => { carregarDados(); }, []);

    const carregarDados = async () => {
        try {
            const [g, a, l, p] = await Promise.all([
                api.get('/generos'), api.get('/autores'),
                api.get('/localizacao'), api.get('/publicacoes')
            ]);
            setGeneros(g.data); setAutores(a.data); 
            setLocalizacoes(l.data); setPublicacoes(p.data);
        } finally { setLoading(false); }
    };

   const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
        // 🔹 Monta o payload garantindo tipos corretos
        const payload = {
            ...formData,
            id_autor: formData.id_autor ? Number(formData.id_autor) : null,
            id_genero: formData.id_genero ? Number(formData.id_genero) : null,
            id_localizacao: formData.id_localizacao ? Number(formData.id_localizacao) : null,
            qtd_total: formData.qtd_total ? Number(formData.qtd_total) : 1,
            ano_publicacao: formData.ano_publicacao ? Number(formData.ano_publicacao) : null,
            num_paginas: formData.num_paginas ? Number(formData.num_paginas) : null
        };

        // 🔹 Validação básica (mesma regra do backend)
        if (!payload.titulo || !payload.id_autor || !payload.id_genero || !payload.id_localizacao) {
            alert('Preencha os campos obrigatórios: Título, Autor, Gênero e Localização.');
            return;
        }

        // 🔹 Decide entre INSERT ou UPDATE
        if (formData.id_publicacao) {
            // ✏️ UPDATE
            await api.put(`/publicacoes/${formData.id_publicacao}`, payload);
        } else {
            // ➕ INSERT
            await api.post('/publicacoes', payload);
        }

        // 🔹 Reset do formulário
        setFormData({
            id_publicacao: null,
            titulo: '',
            id_autor: '',
            id_genero: '',
            id_localizacao: '',
            isbn: '',
            editora: '',
            ano_publicacao: '',
            num_paginas: '',
            tipo_documento: 'Livro',
            status: 'Disponível',
            qtd_total: 1,
            observacoes: ''
        });

        // 🔹 Fecha formulário
        setMostrarFormulario(false);

        // 🔹 Recarrega lista
        await carregarDados();

    } catch (err) {
        console.error('Erro ao salvar:', err);

        // 🔹 Mensagem mais amigável
        if (err.response?.data?.mensagem) {
            alert(err.response.data.mensagem);
        } else {
            alert('Erro ao salvar publicação.');
        }

    } finally {
        setIsSubmitting(false);
    }
};

    return (
        <div className="p-8 max-w-[1400px] mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
                <h1 className="text-2xl font-bold text-stone-800">Acervo Bibliográfico</h1>
                <button onClick={() => setMostrarFormulario(!mostrarFormulario)} className="bg-amber-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-amber-700 transition-all">
                    {mostrarFormulario ? <X size={18}/> : <BookPlus size={18}/>}
                    {mostrarFormulario ? 'Fechar' : 'Adicionar Obra'}
                </button>
            </div>

            {mostrarFormulario && (
                <div className="bg-white p-8 rounded-2xl shadow-xl border border-stone-200 animate-in fade-in slide-in-from-top-4">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div className="md:col-span-3">
                                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-2">Título da Obra *</label>
                                <input type="text" required className="w-full p-3 bg-stone-50 border rounded-xl outline-none focus:ring-2 focus:ring-amber-500" value={formData.titulo} onChange={e => setFormData({...formData, titulo: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-2">Tipo</label>
                                <select className="w-full p-3 bg-stone-50 border rounded-xl outline-none" value={formData.tipo_documento} onChange={e => setFormData({...formData, tipo_documento: e.target.value})}>
                                    <option value="Livro">Livro</option>
                                    <option value="Revista">Revista</option>
                                    <option value="TCC/Artigo">TCC/Artigo</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-2">Autor *</label>
                                <select required className="w-full p-3 border rounded-xl outline-none" value={formData.id_autor} onChange={e => setFormData({...formData, id_autor: e.target.value})}>
                                    <option value="">Selecione...</option>
                                    {autores.map(a => <option key={a.id_autor} value={a.id_autor}>{a.nome}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-2">Gênero *</label>
                                <select required className="w-full p-3 border rounded-xl outline-none" value={formData.id_genero} onChange={e => setFormData({...formData, id_genero: e.target.value})}>
                                    <option value="">Selecione...</option>
                                    {generos.map(g => <option key={g.id_genero} value={g.id_genero}>{g.nome}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-2">Localização *</label>
                                <select required className="w-full p-3 border rounded-xl outline-none" value={formData.id_localizacao} onChange={e => setFormData({...formData, id_localizacao: e.target.value})}>
                                    <option value="">Selecione...</option>
                                    {localizacoes.map(l => <option key={l.id_localizacao} value={l.id_localizacao}>{l.descricao}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-2">ISBN</label>
                                <input type="text" className="w-full p-3 border rounded-xl outline-none" value={formData.isbn} onChange={e => setFormData({...formData, isbn: e.target.value})} />
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-2">Editora</label>
                                <input type="text" className="w-full p-3 border rounded-xl outline-none" value={formData.editora} onChange={e => setFormData({...formData, editora: e.target.value})} />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-[10px] font-bold text-stone-500 uppercase mb-2">Ano</label>
                                    <input type="number" className="w-full p-3 border rounded-xl outline-none" value={formData.ano_publicacao} onChange={e => setFormData({...formData, ano_publicacao: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-stone-500 uppercase mb-2">Págs</label>
                                    <input type="number" className="w-full p-3 border rounded-xl outline-none" value={formData.num_paginas} onChange={e => setFormData({...formData, num_paginas: e.target.value})} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-2">Quantidade Total</label>
                                <input type="number" className="w-full p-3 border rounded-xl outline-none" value={formData.qtd_total} onChange={e => setFormData({...formData, qtd_total: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-2">Status</label>
                                <select className="w-full p-3 border rounded-xl outline-none" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                                    <option value="Disponível">Disponível</option>
                                    <option value="Manutenção">Manutenção</option>
                                    <option value="Extraviado">Extraviado</option>
                                </select>
                            </div>

                            <div className="md:col-span-4">
                                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-2">Observações</label>
                                <textarea className="w-full p-3 border rounded-xl outline-none h-20 resize-none" value={formData.observacoes} onChange={e => setFormData({...formData, observacoes: e.target.value})}></textarea>
                            </div>
                        </div>

                        <button type="submit" disabled={isSubmitting} className="w-full bg-stone-900 text-white py-4 rounded-xl font-bold uppercase tracking-[0.2em] text-xs hover:bg-black transition-all flex justify-center items-center gap-3 shadow-lg">
                            {isSubmitting ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={18} />}
                            {formData.id_publicacao ? 'Atualizar Obra' : 'Salvar no Acervo'}
                        </button>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-stone-50 border-b border-stone-200">
                        <tr className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                            <th className="p-5">Obra / Autor</th>
                            <th className="p-5">Gênero / Tipo</th>
                            <th className="p-5">Localização</th>
                            <th className="p-5">Status</th>
                            <th className="p-5 text-center">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                        {publicacoes.map(pub => (
                            <tr key={pub.id_publicacao} className="hover:bg-stone-50/50 transition-colors">
                                <td className="p-5">
                                    <div className="font-bold text-stone-800">{pub.titulo}</div>
                                    <div className="text-xs text-stone-400">{pub.autor_nome}</div>
                                </td>
                                <td className="p-5 text-xs text-stone-600">
                                    <div className="font-medium">{pub.genero_nome}</div>
                                    <div className="text-[10px] opacity-60">{pub.tipo_documento}</div>
                                </td>
                                <td className="p-5">
                                    <div className="text-sm font-medium text-amber-800 bg-amber-50 px-3 py-1 rounded-lg inline-block">{pub.localizacao_nome}</div>
                                </td>
                                <td className="p-5">
                                    <span className={`text-[9px] font-bold uppercase px-2 py-1 rounded-md ${pub.status === 'Disponível' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {pub.status}
                                    </span>
                                </td>
                                <td className="p-5 flex justify-center gap-1">
                                    <button onClick={() => handleEdit(pub)} className="p-2 hover:bg-stone-100 rounded-lg text-stone-600 transition-all"><Edit size={16}/></button>
                                    <button onClick={() => handleDelete(pub.id_publicacao)} className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-all"><Trash2 size={16}/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}