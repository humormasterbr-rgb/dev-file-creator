
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../store';
import { Category } from '../types';

export const AdminCategories: React.FC = () => {
  const { categories, saveCategory, deleteCategory } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingCategory, setEditingCategory] = useState<Partial<Category>>({
    name: '',
    order_index: 0,
    active: true
  });

  // Monitorar URL para abrir formulário de nova categoria
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'new') {
      setEditingCategory({ name: '', order_index: categories.length + 1, active: true });
      setView('form');
    } else {
      setView('list');
    }
  }, [location, categories.length]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory?.name) return alert('O nome da categoria é obrigatório.');
    
    await saveCategory(editingCategory);
    navigate('/admin/categories');
    setView('list');
  };

  const startEdit = (cat: Category) => {
    setEditingCategory(cat);
    setView('form');
  };

  if (view === 'form') {
    return (
      <div className="p-8 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Header da Página */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-700 rounded-xl flex items-center justify-center text-white text-2xl shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
              {editingCategory.id ? 'Editar categoria' : 'Adicionar categoria'}
            </h1>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
            <span className="cursor-pointer hover:text-blue-700" onClick={() => navigate('/admin')}>🏠</span>
            <span>/</span>
            <span className="cursor-pointer hover:text-blue-700" onClick={() => setView('list')}>Categorias</span>
            <span>/</span>
            <span className="text-gray-600">{editingCategory.id ? 'Editar' : 'Adicionar'}</span>
          </div>
        </div>

        {/* Formulário Estilo Referência */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-12">
          <form onSubmit={handleSave} className="max-w-3xl space-y-8">
            {/* Nome */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700">Nome:</label>
              <input 
                required
                type="text" 
                placeholder="Nome"
                value={editingCategory.name}
                onChange={e => setEditingCategory({...editingCategory, name: e.target.value})}
                className="w-full bg-gray-50 border-none rounded-lg p-4 font-medium text-gray-600 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
              />
            </div>

            {/* Posição */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700">Posição na Loja:</label>
              <div className="bg-gray-50 border-l-4 border-gray-300 px-4 py-2 mb-2">
                 <p className="text-[11px] text-gray-400 font-medium">Ordem em que a categoria será apresentada na sua loja</p>
              </div>
              <input 
                type="number" 
                placeholder="Posição"
                value={editingCategory.order_index}
                onChange={e => setEditingCategory({...editingCategory, order_index: parseInt(e.target.value)})}
                className="w-full bg-gray-50 border-none rounded-lg p-4 font-medium text-gray-600 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
              />
            </div>

            {/* Visibilidade */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700">Categoria visível?</label>
              <div className="bg-gray-50 border-l-4 border-gray-300 px-4 py-2 mb-4">
                 <p className="text-[11px] text-gray-400 font-medium">
                   Se habilitado a categoria irá aparecer em todo site, caso contrário, irá aparecer apenas para quem você compartilhar o link.
                 </p>
              </div>
              <div className="flex gap-4">
                 <label className={`flex-1 flex items-center justify-center gap-3 p-4 rounded-lg cursor-pointer transition-all border ${editingCategory.active ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-transparent'}`}>
                    <input 
                      type="radio" 
                      name="active" 
                      checked={editingCategory.active === true} 
                      onChange={() => setEditingCategory({...editingCategory, active: true})}
                      className="w-4 h-4 text-blue-700 focus:ring-blue-700"
                    />
                    <span className="text-sm font-bold text-gray-700">Sim</span>
                 </label>
                 <label className={`flex-1 flex items-center justify-center gap-3 p-4 rounded-lg cursor-pointer transition-all border ${!editingCategory.active ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-transparent'}`}>
                    <input 
                      type="radio" 
                      name="active" 
                      checked={editingCategory.active === false} 
                      onChange={() => setEditingCategory({...editingCategory, active: false})}
                      className="w-4 h-4 text-blue-700 focus:ring-blue-700"
                    />
                    <span className="text-sm font-bold text-gray-700">Não</span>
                 </label>
              </div>
            </div>

            {/* Footer do Formulário */}
            <div className="flex items-center justify-between pt-8 border-t border-gray-50">
               <button 
                type="button"
                onClick={() => navigate('/admin/categories')}
                className="flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors"
               >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                  Voltar
               </button>
               <button 
                type="submit"
                className="bg-blue-700 text-white px-10 py-4 rounded-xl font-bold text-sm flex items-center gap-3 shadow-xl hover:brightness-110 active:scale-95 transition-all"
               >
                  {editingCategory.id ? 'Atualizar' : 'Cadastrar'}
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m9 18 6-6-6-6"/></svg>
               </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      {/* Listagem de Categorias */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-700 rounded-lg flex items-center justify-center text-white text-xl shadow-md">📂</div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tighter uppercase">Categorias</h1>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
           <span>🏠</span>
           <span>/</span>
           <span className="text-gray-600">Categorias</span>
        </div>
      </div>

      <div className="bg-blue-700 rounded-xl p-5 flex items-center justify-between mb-8 shadow-xl">
         <h3 className="text-white font-black uppercase text-sm tracking-widest flex items-center gap-3">
           <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
           Filtrar Categorias
         </h3>
      </div>

      <div className="flex items-center justify-between mb-6">
         <div className="flex items-center gap-3">
            <span className="bg-blue-50 text-blue-700 font-black px-4 py-1.5 rounded-lg text-xs border border-blue-100">{categories.length}</span>
            <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest">Registros Encontrados</h2>
         </div>
         <button 
           onClick={() => navigate('/admin/categories?action=new')}
           className="bg-white text-gray-600 border border-gray-100 hover:border-blue-200 hover:text-blue-700 transition-all px-6 py-3 rounded-xl text-xs font-black uppercase flex items-center gap-3 shadow-sm group"
         >
            Adicionar Nova
            <span className="bg-blue-700 text-white w-6 h-6 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">+</span>
         </button>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 border-b border-gray-100">
            <tr className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">
              <th className="px-8 py-5 w-24 text-center">Ordem</th>
              <th className="px-8 py-5">Nome da Categoria</th>
              <th className="px-8 py-5 text-center">Visibilidade</th>
              <th className="px-8 py-5 text-center">Status</th>
              <th className="px-8 py-5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-blue-50/30 transition-colors group">
                <td className="px-8 py-5 text-center font-black text-gray-400 group-hover:text-blue-700">{c.order_index}</td>
                <td className="px-8 py-5 font-bold text-gray-700">{c.name}</td>
                <td className="px-8 py-5 text-center">
                   <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full ${c.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                     {c.active ? 'Público' : 'Privado'}
                   </span>
                </td>
                <td className="px-8 py-5 text-center">
                   <div className={`w-2.5 h-2.5 rounded-full mx-auto ${c.active ? 'bg-green-500 shadow-sm shadow-green-200' : 'bg-gray-200'}`}></div>
                </td>
                <td className="px-8 py-5 text-right">
                   <div className="flex justify-end gap-3">
                      <button onClick={() => startEdit(c)} className="w-9 h-9 flex items-center justify-center bg-gray-50 text-gray-400 hover:bg-blue-700 hover:text-white rounded-lg transition-all shadow-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                      </button>
                      <button onClick={() => deleteCategory(c.id)} className="w-9 h-9 flex items-center justify-center bg-gray-50 text-gray-400 hover:bg-red-600 hover:text-white rounded-lg transition-all shadow-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                      </button>
                   </div>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={5} className="px-8 py-24 text-center">
                  <div className="flex flex-col items-center gap-4">
                     <div className="text-4xl opacity-20">📂</div>
                     <p className="text-xs font-black text-gray-300 uppercase tracking-widest">Nenhuma categoria encontrada</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
