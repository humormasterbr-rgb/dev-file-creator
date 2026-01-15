
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../store';
import { Product, ModifierGroup } from '../types';

export const AdminProducts: React.FC = () => {
  const { products, categories, saveProduct, deleteProduct: apiDeleteProduct } = useAppContext();
  const [view, setView] = useState<'list' | 'form'>('list');
  const [isSaving, setIsSaving] = useState(false);
  
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  
  const [editingProduct, setEditingProduct] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    promotionPrice: 0,
    active: true,
    onOffer: false,
    isIntegrated: false,
    category: '',
    modifiers: [],
    galleryUrls: [],
    ref: ''
  });
  
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'new') {
      setEditingProduct({ 
        category: categories[0]?.name || '', 
        active: true, 
        modifiers: [], 
        galleryUrls: [],
        onOffer: false, 
        isIntegrated: false,
        name: '',
        description: '',
        price: 0,
        promotionPrice: 0,
        ref: ''
      });
      setView('form');
    } else {
      setView('list');
    }
  }, [location, categories]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct?.price) return alert('Preencha os campos obrigatórios.');
    
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      if (!editingProduct.category && categories.length > 0) {
        editingProduct.category = categories[0].name;
      }
      await saveProduct(editingProduct);
      setView('list');
      navigate('/admin/products');
    } catch (error) {
      alert('Erro ao salvar produto.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingProduct(prev => ({ ...prev!, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      // Fix: Added explicit type (file: File) to ensure 'file' is recognized as a Blob for readAsDataURL.
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setEditingProduct(prev => ({ 
            ...prev, 
            galleryUrls: [...(prev.galleryUrls || []), reader.result as string] 
          }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeGalleryImage = (index: number) => {
    setEditingProduct(prev => ({
      ...prev,
      galleryUrls: prev.galleryUrls?.filter((_, i) => i !== index)
    }));
  };

  if (view === 'form') {
    return (
      <div className="p-8 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        {isSaving && (
          <div className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-300">
            <div className="relative mb-8">
              <svg className="animate-spin h-20 w-20 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            <div className="text-center space-y-1">
              <h2 className="text-white text-2xl font-black tracking-tight uppercase">Salvando produto...</h2>
              <p className="text-white/60 text-lg font-bold">Aguarde a finalização</p>
            </div>
          </div>
        )}

        <header className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-700 rounded-2xl flex items-center justify-center text-white text-2xl shadow-xl shadow-blue-100">
               <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            </div>
            <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tighter italic uppercase">
                {editingProduct.id ? 'Editar Produto' : 'Novo Produto'}
              </h1>
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1 italic">Preencha os detalhes para publicar</p>
            </div>
          </div>
          <button onClick={() => setView('list')} className="text-[10px] font-black uppercase text-gray-400 hover:text-blue-700 transition-colors tracking-widest flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m15 18-6-6 6-6"/></svg>
            Voltar
          </button>
        </header>

        <form onSubmit={handleSave} className="space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* Coluna de Imagens */}
            <div className="lg:col-span-1 space-y-8">
              {/* Capa Principal */}
              <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm text-center">
                 <h3 className="text-[10px] font-black text-gray-900 uppercase tracking-widest mb-6 italic border-b pb-4">Capa do Produto</h3>
                 {/* Fix: Corrected typo 'handleCoverCoverUpload' to 'handleCoverUpload' */}
                 <input type="file" accept="image/*" className="hidden" ref={coverInputRef} onChange={handleCoverUpload} />
                 
                 <div onClick={() => coverInputRef.current?.click()} className="relative aspect-square bg-gray-50 rounded-2xl border-2 border-dashed border-gray-100 flex items-center justify-center cursor-pointer overflow-hidden group hover:border-blue-200 transition-all">
                    {editingProduct.imageUrl ? (
                      <img src={editingProduct.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-gray-300 group-hover:text-blue-400 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                        <span className="text-[9px] font-black uppercase">Clique para enviar</span>
                      </div>
                    )}
                 </div>
                 
                 <p className="mt-4 text-[9px] font-black text-gray-400 uppercase tracking-widest italic">Mínimo recomendado: 800x800px (1:1)</p>
              </div>

              {/* Galeria Secundária */}
              <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm text-center">
                 <h3 className="text-[10px] font-black text-gray-900 uppercase tracking-widest mb-6 italic border-b pb-4">Galeria de Fotos</h3>
                 <input type="file" multiple accept="image/*" className="hidden" ref={galleryInputRef} onChange={handleGalleryUpload} />
                 
                 <div className="grid grid-cols-2 gap-4 mb-6">
                    {editingProduct.galleryUrls?.map((url, i) => (
                      <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-gray-100 group shadow-sm">
                         <img src={url} className="w-full h-full object-cover" />
                         <button onClick={() => removeGalleryImage(i)} className="absolute top-1 right-1 bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">×</button>
                      </div>
                    ))}
                    <button 
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="aspect-square bg-gray-50 border-2 border-dashed border-gray-100 rounded-xl flex flex-col items-center justify-center text-gray-300 hover:text-blue-400 hover:border-blue-200 transition-all gap-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M12 5v14M5 12h14"/></svg>
                      <span className="text-[8px] font-black uppercase">Add Foto</span>
                    </button>
                 </div>
                 <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest italic">Mínimo recomendado: 800x800px</p>
              </div>
            </div>

            {/* Coluna de Informações */}
            <div className="lg:col-span-2 space-y-8">
               <div className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Nome do Produto</label>
                       <input 
                         required type="text" placeholder="Ex: Classic Burger"
                         value={editingProduct.name}
                         onChange={e => setEditingProduct({...editingProduct, name: e.target.value})}
                         className="w-full bg-gray-50 border-none rounded-2xl p-4 font-bold text-gray-800 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Categoria</label>
                       <select 
                         value={editingProduct.category}
                         onChange={e => setEditingProduct({...editingProduct, category: e.target.value})}
                         className="w-full bg-gray-50 border-none rounded-2xl p-4 font-bold text-gray-800 outline-none"
                       >
                         {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                       </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Preço Base (R$)</label>
                       <input 
                         required type="number" step="0.01" placeholder="0,00"
                         value={editingProduct.price || ''}
                         onChange={e => setEditingProduct({...editingProduct, price: parseFloat(e.target.value)})}
                         className="w-full bg-gray-50 border-none rounded-2xl p-4 font-bold text-gray-800 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Referência / SKU (Opcional)</label>
                       <input 
                         type="text" placeholder="Ex: BUR-001"
                         value={editingProduct.ref}
                         onChange={e => setEditingProduct({...editingProduct, ref: e.target.value})}
                         className="w-full bg-gray-50 border-none rounded-2xl p-4 font-bold text-gray-400 outline-none"
                       />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Descrição Detalhada</label>
                    <textarea 
                      placeholder="Descreva seu produto com detalhes para convencer o cliente..."
                      value={editingProduct.description}
                      onChange={e => setEditingProduct({...editingProduct, description: e.target.value})}
                      className="w-full bg-gray-50 border-none rounded-3xl p-6 font-medium text-gray-600 outline-none focus:ring-2 focus:ring-blue-100 transition-all h-40 resize-none"
                    />
                  </div>
               </div>

               {/* Seção de Oferta */}
               <div className="bg-gray-50 p-10 rounded-[40px] border border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-6">
                     <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl shadow-lg ${editingProduct.onOffer ? 'bg-red-600 text-white' : 'bg-white text-gray-300'}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                     </div>
                     <div>
                        <h3 className="text-xs font-black uppercase text-gray-800 tracking-wider italic">Ativar Oferta Especial</h3>
                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Destaque este item na loja com valor promocional</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-6">
                     {editingProduct.onOffer && (
                       <div className="animate-in slide-in-from-right duration-300">
                          <input 
                            type="number" step="0.01" placeholder="R$ 0,00"
                            value={editingProduct.promotionPrice || ''}
                            onChange={e => setEditingProduct({...editingProduct, promotionPrice: parseFloat(e.target.value)})}
                            className="bg-white border-none rounded-xl px-6 py-4 font-black text-red-600 w-32 outline-none shadow-inner"
                          />
                       </div>
                     )}
                     <button 
                       type="button"
                       onClick={() => setEditingProduct({...editingProduct, onOffer: !editingProduct.onOffer})}
                       className={`w-16 h-8 rounded-full transition-all relative ${editingProduct.onOffer ? 'bg-green-500' : 'bg-gray-300'}`}
                     >
                       <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${editingProduct.onOffer ? 'left-9 shadow-lg' : 'left-1 shadow-sm'}`} />
                     </button>
                  </div>
               </div>

               <button type="submit" className="w-full bg-blue-700 text-white py-6 rounded-3xl font-black uppercase tracking-[0.2em] text-xs shadow-2xl hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-4">
                  Publicar Produto no Cardápio
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
               </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="p-10 max-w-7xl mx-auto animate-in fade-in duration-500 font-sans">
      <header className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-black text-gray-900 uppercase tracking-tighter italic">Cardápio Digital</h1>
          <p className="text-gray-400 font-black uppercase text-[11px] tracking-widest mt-2">Personalize seus itens e impulsione suas vendas</p>
        </div>
        <button 
          onClick={() => navigate('/admin/products?action=new')}
          className="bg-blue-700 text-white px-10 py-5 rounded-[24px] font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl hover:scale-105 transition-all active:scale-95 flex items-center gap-3"
        >
          <span className="text-lg">+</span> Adicionar Novo Item
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {products.map(p => (
          <div key={p.id} className="bg-white rounded-[48px] border border-gray-100 shadow-sm overflow-hidden group hover:shadow-2xl transition-all duration-500 border-b-4 border-b-transparent hover:border-b-blue-700">
            <div className="aspect-square relative overflow-hidden bg-gray-50">
              <img src={p.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={p.name} />
              {p.onOffer && (
                <div className="absolute top-6 left-6 bg-red-600 text-white text-[9px] font-black px-3 py-1.5 rounded-full uppercase italic shadow-lg">Oferta</div>
              )}
              {p.galleryUrls && p.galleryUrls.length > 0 && (
                <div className="absolute bottom-6 right-6 bg-black/60 backdrop-blur-md text-white text-[9px] font-black px-3 py-1.5 rounded-full uppercase flex items-center gap-2">
                   <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                   +{p.galleryUrls.length} Fotos
                </div>
              )}
            </div>
            <div className="p-10 text-center">
              <h3 className="font-black text-xl mb-2 uppercase italic tracking-tighter text-gray-900 group-hover:text-blue-700 transition-colors">{p.name}</h3>
              <div className="flex flex-col items-center gap-1 mb-8">
                 {p.onOffer ? (
                    <div className="flex items-center gap-3">
                       <span className="text-xs font-bold text-gray-300 line-through">R$ {p.price.toFixed(2)}</span>
                       <span className="text-xl font-black text-red-600 italic">R$ {p.promotionPrice?.toFixed(2)}</span>
                    </div>
                 ) : (
                    <span className="text-xl font-black text-blue-700 italic">R$ {p.price.toFixed(2)}</span>
                 )}
              </div>
              <div className="flex gap-3">
                 <button onClick={() => { setEditingProduct(p); setView('form'); }} className="flex-1 py-4 bg-gray-50 rounded-2xl text-[10px] font-black uppercase tracking-widest text-gray-500 hover:bg-blue-700 hover:text-white transition-all shadow-inner">Editar</button>
                 <button onClick={() => apiDeleteProduct(p.id)} className="w-14 h-14 flex items-center justify-center bg-red-50 text-red-500 rounded-2xl hover:bg-red-600 hover:text-white transition-all shadow-sm">
                   <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                 </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
