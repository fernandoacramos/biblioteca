import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
    BookPlus, Edit, Trash2, Search, CheckCircle2, 
    Loader2, ArrowLeft, BookOpen, ChevronLeft, ChevronRight 
} from 'lucide-react';

export default function Publicacoes() {
    const [publicacoes, setPublicacoes] = useState([]);
    const [generos, setGeneros] = useState([]);
    const [autores, setAutores] = useState([]);
    const [localizacoes, setLocalizacoes] = useState([]);
    
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [view, setView] = useState('list'); 
    const [searchTerm, setSearchTerm] = useState('');

    // --- ESTADOS DA PAGINAÇÃO ---
    const [paginaAtual, setPaginaAtual] = useState(1);
    const itensPorPagina = 10; // Quantidade de livros por página

    const [formData, setFormData] = useState({
        id_publicacao: null, titulo: '', id_autor: '', id_genero: '', id_localizacao: '',
        isbn: '', editora: '', ano_publicacao: '', num_paginas: '',
        tipo_documento: 'Livro', status: 'Disponível', qtd_total: 1, observacoes: ''
    });

    useEffect(() => { carregarDados(); }, []);

    // Quando o usuário digitar na busca, volta sempre para a página 1
    useEffect(() => { setPaginaAtual(1); }, [searchTerm]);

    const carregarDados = async () => {
        try {
            setLoading(true);
            const [resPub, resGen, resAut, resLoc] = await Promise.all([
                api.get('/publicacoes'), api.get('/generos'),
                api.get('/autores'), api.get('/localizacao')
            ]);
            setPublicacoes(resPub.data);
            setGeneros(resGen.data);
            setAutores(resAut.data);
            setLocalizacoes(resLoc.data);
        } catch (err) { console.error(err); } 
        finally { setLoading(false); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const payload = {
                ...formData,
                id_autor: Number(formData.id_autor),
                id_genero: Number(formData.id_genero),
                id_localizacao: Number(formData.id_localizacao),
                qtd_total: Number(formData.qtd_total),
                ano_publicacao: formData.ano_publicacao ? Number(formData.ano_publicacao) : null,
                num_paginas: formData.num_paginas ? Number(formData.num_paginas) : null
            };

            if (formData.id_publicacao) {
                await api.put(`/publicacoes/${formData.id_publicacao}`, payload);
            } else {
                await api.post('/publicacoes', payload);
            }
            
            setView('list');
            carregarDados();
        } catch (err) {
            alert(err.response?.data?.mensagem || "Erro ao salvar publicação.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (pub) => {
        setFormData({
            ...pub,
            id_autor: pub.id_autor || '', id_genero: pub.id_genero || '',
            id_localizacao: pub.id_localizacao || '', ano_publicacao: pub.ano_publicacao || '',
            num_paginas: pub.num_paginas || '', observacoes: pub.observacoes || ''
        });
        setView('form');
    };

    const handleDelete = async (id) => {
        if (window.confirm("Deseja excluir esta publicação permanentemente?")) {
            try {
                await api.delete(`/publicacoes/${id}`);
                carregarDados();
            } catch (err) { alert("Erro ao excluir registro."); }
        }
    };

    const handleNovo = () => {
        setFormData({
            id_publicacao: null, titulo: '', id_autor: '', id_genero: '', id_localizacao: '',
            isbn: '', editora: '', ano_publicacao: '', num_paginas: '',
            tipo_documento: 'Livro', status: 'Disponível', qtd_total: 1, observacoes: ''
        });
        setView('form');
    };

    // --- LÓGICA DE FILTRO E PAGINAÇÃO ---
    const filtrados = publicacoes.filter(p => 
        p.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.autor_nome?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const indiceUltimoItem = paginaAtual * itensPorPagina;
    const indicePrimeiroItem = indiceUltimoItem - itensPorPagina;
    // Pega apenas os 10 itens da página atual
    const itensAtuais = filtrados.slice(indicePrimeiroItem, indiceUltimoItem); 
    const totalPaginas = Math.ceil(filtrados.length / itensPorPagina);

    return (
        <div className="p-6 max-w-[1400px] mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl"><BookOpen size={28} /></div>
                    <div>
                        <h1 className="text-2xl font-bold text-stone-800">Acervo Bibliográfico</h1>
                        <p className="text-sm text-stone-500">Gestão completa de publicações</p>
                    </div>
                </div>
                {view === 'list' ? (
                    <button onClick={handleNovo} className="bg-stone-900 hover:bg-black text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg text-sm">
                        <BookPlus size={18} /> Nova Publicação
                    </button>
                ) : (
                    <button onClick={() => setView('list')} className="bg-stone-100 hover:bg-stone-200 text-stone-600 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all text-sm">
                        <ArrowLeft size={18} /> Voltar para Consulta
                    </button>
                )}
            </div>

            {view === 'list' ? (
                <>
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 group-focus-within:text-amber-600 transition-colors" size={20} />
                        <input 
                            type="text" placeholder="Buscar por título ou autor..."
                            className="w-full pl-12 pr-4 py-4 bg-white border border-stone-200 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500 transition-all shadow-sm"
                            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-stone-200 flex flex-col">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-stone-50 border-b border-stone-200">
                                    <tr className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                                        <th className="p-5">Publicação</th>
                                        <th className="p-5">Gênero / Tipo</th>
                                        <th className="p-5">Localização</th>
                                        <th className="p-5">Estoque</th>
                                        <th className="p-5 text-center">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100">
                                    {loading ? (
                                        <tr><td colSpan="5" className="p-10 text-center"><Loader2 className="animate-spin mx-auto text-amber-500" /></td></tr>
                                    ) : itensAtuais.length === 0 ? (
                                        <tr><td colSpan="5" className="p-10 text-center text-stone-500">Nenhuma publicação encontrada.</td></tr>
                                    ) : itensAtuais.map(pub => (
                                        <tr key={pub.id_publicacao} className="hover:bg-stone-50/50 transition-colors">
                                            <td className="p-5">
                                                <div className="font-bold text-stone-800">{pub.titulo}</div>
                                                <div className="text-xs text-stone-400 italic">{pub.autor_nome}</div>
                                            </td>
                                            <td className="p-5">
                                                <div className="text-sm font-medium text-stone-600">{pub.genero_nome}</div>
                                                <div className="text-[10px] text-stone-400 uppercase">{pub.tipo_documento}</div>
                                            </td>
                                            <td className="p-5">
                                                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-lg border border-amber-100">
                                                    {pub.localizacao_nome}
                                                </span>
                                            </td>
                                            <td className="p-5">
                                                <div className="text-sm font-bold text-stone-700">{pub.qtd_total} un.</div>
                                                <div className={`text-[10px] font-black uppercase mt-1 ${pub.status === 'Disponível' ? 'text-green-600' : 'text-red-600'}`}>
                                                    {pub.status}
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <div className="flex justify-center gap-2">
                                                    <button onClick={() => handleEdit(pub)} className="p-2 text-stone-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"><Edit size={18}/></button>
                                                    <button onClick={() => handleDelete(pub.id_publicacao)} className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"><Trash2 size={18}/></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* CONTROLES DE PAGINAÇÃO NO RODAPÉ DA TABELA */}
                        {!loading && filtrados.length > 0 && (
                            <div className="px-6 py-4 border-t border-stone-200 bg-stone-50 flex items-center justify-between rounded-b-2xl">
                                <span className="text-xs text-stone-500 font-medium">
                                    Mostrando {indicePrimeiroItem + 1} a {Math.min(indiceUltimoItem, filtrados.length)} de {filtrados.length} registros
                                </span>
                                
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={() => setPaginaAtual(p => Math.max(1, p - 1))}
                                        disabled={paginaAtual === 1}
                                        className="p-2 rounded-lg border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>
                                    
                                    <span className="text-xs font-bold text-stone-700 px-2">
                                        Página {paginaAtual} de {totalPaginas}
                                    </span>

                                    <button 
                                        onClick={() => setPaginaAtual(p => Math.min(totalPaginas, p + 1))}
                                        disabled={paginaAtual === totalPaginas}
                                        className="p-2 rounded-lg border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </>
            ) : (
                /* FORMULÁRIO COMPLETO MANTIDO IGUAL... */
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200">
                    {/* ... (O form continua idêntico à versão anterior) ... */}
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div>
                            <h3 className="text-sm font-bold text-stone-800 border-b pb-2 mb-4">Dados Principais</h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <div className="md:col-span-3">
                                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-2">Título *</label>
                                    <input type="text" required className="w-full p-3.5 bg-stone-50 border rounded-xl outline-none focus:border-amber-500" value={formData.titulo} onChange={e => setFormData({...formData, titulo: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-2">Tipo de Documento</label>
                                    <select className="w-full p-3.5 bg-white border rounded-xl outline-none focus:border-amber-500" value={formData.tipo_documento} onChange={e => setFormData({...formData, tipo_documento: e.target.value})}>
                                        <option value="Livro">Livro</option>
                                        <option value="Revista">Revista</option>
                                        <option value="Artigo">Artigo</option>
                                        <option value="TCC">TCC</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-stone-800 border-b pb-2 mb-4">Classificação e Autoria</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-2">Autor *</label>
                                    <select required className="w-full p-3.5 bg-white border rounded-xl outline-none focus:border-amber-500" value={formData.id_autor} onChange={e => setFormData({...formData, id_autor: e.target.value})}>
                                        <option value="">Selecione um autor...</option>
                                        {autores.map(a => <option key={a.id_autor} value={a.id_autor}>{a.nome}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-2">Gênero *</label>
                                    <select required className="w-full p-3.5 bg-white border rounded-xl outline-none focus:border-amber-500" value={formData.id_genero} onChange={e => setFormData({...formData, id_genero: e.target.value})}>
                                        <option value="">Selecione um gênero...</option>
                                        {generos.map(g => <option key={g.id_genero} value={g.id_genero}>{g.nome}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-2">Localização *</label>
                                    <select required className="w-full p-3.5 bg-white border rounded-xl outline-none focus:border-amber-500" value={formData.id_localizacao} onChange={e => setFormData({...formData, id_localizacao: e.target.value})}>
                                        <option value="">Onde está guardado?</option>
                                        {localizacoes.map(l => <option key={l.id_localizacao} value={l.id_localizacao}>{l.descricao}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-stone-800 border-b pb-2 mb-4">Detalhes da Edição</h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <div>
                                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-2">ISBN</label>
                                    <input type="text" placeholder="Ex: 978-3-16-148410-0" className="w-full p-3.5 bg-white border rounded-xl outline-none focus:border-amber-500" value={formData.isbn} onChange={e => setFormData({...formData, isbn: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-2">Editora</label>
                                    <input type="text" className="w-full p-3.5 bg-white border rounded-xl outline-none focus:border-amber-500" value={formData.editora} onChange={e => setFormData({...formData, editora: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-2">Ano Publicação</label>
                                    <input type="number" min="1500" max={new Date().getFullYear()} className="w-full p-3.5 bg-white border rounded-xl outline-none focus:border-amber-500" value={formData.ano_publicacao} onChange={e => setFormData({...formData, ano_publicacao: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-2">Nº Páginas</label>
                                    <input type="number" min="1" className="w-full p-3.5 bg-white border rounded-xl outline-none focus:border-amber-500" value={formData.num_paginas} onChange={e => setFormData({...formData, num_paginas: e.target.value})} />
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-stone-800 border-b pb-2 mb-4">Controle de Estoque</h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <div>
                                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-2">Qtd Total (Acervo) *</label>
                                    <input type="number" min="1" required className="w-full p-3.5 bg-white border rounded-xl outline-none focus:border-amber-500" value={formData.qtd_total} onChange={e => setFormData({...formData, qtd_total: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-2">Status do Item</label>
                                    <select className="w-full p-3.5 bg-white border rounded-xl outline-none focus:border-amber-500" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                                        <option value="Disponível">Disponível</option>
                                        <option value="Manutenção">Em Manutenção</option>
                                        <option value="Perdido">Perdido</option>
                                    </select>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-[11px] font-bold text-stone-500 uppercase mb-2">Observações</label>
                                    <input type="text" placeholder="Estado de conservação, doação, etc." className="w-full p-3.5 bg-white border rounded-xl outline-none focus:border-amber-500" value={formData.observacoes} onChange={e => setFormData({...formData, observacoes: e.target.value})} />
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 pt-6 border-t border-stone-100">
                            <button type="submit" disabled={isSubmitting} className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-4 rounded-xl font-bold uppercase tracking-widest text-xs transition-all flex justify-center items-center gap-3 shadow-lg disabled:opacity-50">
                                {isSubmitting ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={18} />}
                                Finalizar Registro
                            </button>
                            <button type="button" onClick={() => setView('list')} className="px-10 bg-stone-100 text-stone-600 rounded-xl font-bold uppercase text-xs hover:bg-stone-200 transition-all">
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}   