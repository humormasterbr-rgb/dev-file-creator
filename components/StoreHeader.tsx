
import React, { useState, useRef, useEffect } from 'react';
import { StoreSettings, Category } from '../types';
import { Link } from 'react-router-dom';
import { useAppContext } from '../store';

interface StoreHeaderProps {
  store: StoreSettings;
  cartCount: number;
  onOpenCart: () => void;
  onOpenMenu: () => void;
  onOpenFilters: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectCategory: (cat: string) => void;
}

export const StoreHeader: React.FC<StoreHeaderProps> = ({ 
  store, 
  cartCount, 
  onOpenCart, 
  onOpenFilters,
  searchQuery, 
  setSearchQuery,
  onSelectCategory
}) => {
  const { categories } = useAppContext();
  const [isCatMenuOpen, setIsCatMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Fechar menu ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsCatMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-white sticky top-0 z-40 shadow-sm font-sans">
      {/* 1. TOP BAR */}
      <div style={{ backgroundColor: store.primaryColor }}>
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex justify-between items-center text-white text-[11px] font-medium">
          <div className="flex gap-5">
             <span className="flex items-center gap-1.5">
               <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
               Pedido Mínimo: R$ {store.minOrderValue.toFixed(2)}
             </span>
             <span className="flex items-center gap-1.5">
               <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
               Bem-Vindo
             </span>
          </div>
          <div className="flex items-center gap-1.5 font-semibold">
             <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
             Estabelecimento Aberto
          </div>
        </div>
      </div>

      {/* 2. MIDDLE BAR */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-5 flex items-center justify-between gap-8">
          <Link to="/" onClick={() => onSelectCategory('Tudo')} className="flex items-center gap-4 shrink-0">
             <img src={store.logoUrl} alt="Logo" className="w-12 h-12 object-contain" />
             <span className="text-2xl font-bold text-gray-900 tracking-tight">{store.name}<span style={{ color: store.primaryColor }}>.</span></span>
          </Link>

          <div className="flex-1 max-w-xl relative flex items-center gap-2 group">
             <div className="relative flex-1">
               <input 
                type="text" 
                placeholder="O que você está procurando?" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-50 rounded-lg px-5 py-2.5 pr-10 text-sm outline-none border border-gray-100 focus:border-gray-200 focus:bg-white focus:shadow-inner transition-all font-medium"
               />
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="absolute right-4 top-3 text-gray-400 pointer-events-none"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
             </div>
             
             {/* Botão de Filtros */}
             <button 
               onClick={onOpenFilters}
               className="p-2.5 bg-gray-50 border border-gray-100 rounded-lg text-gray-400 hover:text-blue-700 hover:border-blue-200 hover:bg-white transition-all shadow-sm flex items-center justify-center shrink-0"
               title="Filtros de Busca"
             >
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/></svg>
             </button>
          </div>

          <div className="flex items-center gap-5 shrink-0">
             <button onClick={onOpenCart} className="flex items-center gap-2.5 text-gray-700 group hover:text-gray-900 transition-colors">
               <span className="text-xs font-semibold">Minha Sacola</span>
               <div className="relative">
                  <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={store.primaryColor} strokeWidth="2.5"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
                  <span className="absolute -top-1.5 -right-1.5 bg-gray-900 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">{cartCount}</span>
               </div>
             </button>
          </div>
        </div>
      </div>

      {/* 3. NAV BAR */}
      <div className="bg-white border-b border-gray-100 shadow-sm relative">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-12">
           <nav className="flex items-center h-full">
              <Link to="/" onClick={() => onSelectCategory('Tudo')} className="px-5 h-full flex items-center bg-gray-50 text-[11px] font-semibold text-gray-900 border-x border-gray-100 transition-colors">Início</Link>
              
              <div className="h-full relative" ref={menuRef}>
                <button 
                  onClick={() => setIsCatMenuOpen(!isCatMenuOpen)}
                  className={`px-5 h-full flex items-center text-[11px] font-semibold transition-all border-r border-gray-100 gap-1.5 ${isCatMenuOpen ? 'bg-gray-50 text-gray-900' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}
                >
                  Categorias
                  <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className={`transition-transform duration-200 ${isCatMenuOpen ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6"/></svg>
                </button>

                {/* Dropdown Menu */}
                {isCatMenuOpen && (
                  <div className="absolute left-0 top-full w-56 bg-white shadow-2xl rounded-b-xl border border-gray-100 py-2 animate-in slide-in-from-top-2 duration-200">
                    <button 
                      onClick={() => { onSelectCategory('Tudo'); setIsCatMenuOpen(false); }}
                      className="w-full text-left px-6 py-3 text-[11px] font-semibold text-gray-500 hover:bg-gray-50 hover:text-blue-700 tracking-wider"
                    >
                      Todos os Produtos
                    </button>
                    <div className="h-px bg-gray-50 my-1"></div>
                    {categories.filter(c => c.active).map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => { onSelectCategory(cat.name); setIsCatMenuOpen(false); }}
                        className="w-full text-left px-6 py-3 text-[11px] font-semibold text-gray-500 hover:bg-gray-50 hover:text-blue-700 tracking-wider"
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button className="px-5 h-full flex items-center text-[11px] font-semibold text-gray-500 hover:text-gray-900 hover:bg-gray-50 border-r border-gray-100 transition-all">Ofertas</button>
              <button className="px-5 h-full flex items-center text-[11px] font-semibold text-gray-500 hover:text-gray-900 hover:bg-gray-50 border-r border-gray-100 transition-all">Fale Conosco</button>
           </nav>
           <div className="flex gap-4 text-gray-400">
             <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="cursor-pointer hover:text-gray-900 transition-colors"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
             <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="cursor-pointer hover:text-gray-900 transition-colors"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
             <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="cursor-pointer hover:text-gray-900 transition-colors"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
           </div>
        </div>
      </div>
    </header>
  );
};
