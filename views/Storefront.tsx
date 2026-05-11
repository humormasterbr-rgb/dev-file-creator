
import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../store';
import { StoreHeader } from '../components/StoreHeader';
import { StoreFooter } from '../components/StoreFooter';
import { Product, CartItem, OrderStatus, StoreSettings, CheckoutData } from '../types';

interface StorefrontProps {
  previewSettings?: StoreSettings;
}

type StoreView = 'catalog' | 'product-detail' | 'checkout';

export const Storefront: React.FC<StorefrontProps> = ({ previewSettings }) => {
  const { 
    settings: globalSettings, products, categories, createOrder, 
    cart, addToCart, removeFromCart, updateCartQty, clearCart 
  } = useAppContext();
  
  const settings = previewSettings || globalSettings;

  const [view, setView] = useState<StoreView>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tudo');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [isHoursModalOpen, setIsHoursModalOpen] = useState(false);
  const [isFiltersModalOpen, setIsFiltersModalOpen] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  
  // BUG FIX: Iniciando com valor alto para não filtrar produtos por padrão
  const [priceFilter, setPriceFilter] = useState<number>(1000); 

  const [detailQty, setDetailQty] = useState(1);
  const [observations, setObservations] = useState('');

  const [checkoutStep, setCheckoutStep] = useState<'bag' | 'form'>('bag');
  const [checkoutData, setCheckoutData] = useState<CheckoutData>({
    method: 'delivery',
    customerName: '',
    customerPhone: '',
    neighborhood: settings.neighborhood || '',
    zipCode: settings.zipCode || '',
    number: '',
    street: settings.address || '',
    complement: settings.complement || '',
    landmark: settings.landmark || '',
    city: settings.city || '',
    paymentMethod: 'À Vista',
    changeFor: '',
    couponCode: ''
  });

  // Efeito para banners
  useEffect(() => {
    if (settings.banners.length > 1 && view === 'catalog') {
      const interval = setInterval(() => {
        setCurrentBannerIndex(prev => (prev + 1) % settings.banners.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [settings.banners, view]);

  const cartSubtotal = useMemo(() => cart.reduce((acc, item) => acc + (item.finalPrice * item.quantity), 0), [cart]);
  const deliveryFee = checkoutData.method === 'delivery' ? 7.00 : 0;
  const cartTotal = cartSubtotal + deliveryFee;
  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const searchNormalized = searchQuery.toLowerCase();
      const matchesSearch = p.name.toLowerCase().includes(searchNormalized) || p.description.toLowerCase().includes(searchNormalized);
      const matchesCategory = selectedCategory === 'Tudo' || p.category === selectedCategory;
      const matchesPrice = p.price <= priceFilter;
      return p.active && matchesSearch && matchesCategory && matchesPrice;
    });
  }, [products, searchQuery, selectedCategory, priceFilter]);

  const handleAddToCart = () => {
    if (!selectedProduct) return;
    const item: CartItem = { 
      ...selectedProduct, 
      quantity: detailQty, 
      finalPrice: selectedProduct.promotionPrice || selectedProduct.price, 
      chosenModifiers: [], 
      observations 
    };
    addToCart(item);
    setSelectedProduct(null);
    setObservations('');
    setDetailQty(1);
    setIsSuccessModalOpen(true);
  };

  const handleFinalizeOrder = async () => {
    if (cart.length === 0) return;
    if (!checkoutData.customerName || !checkoutData.customerPhone) {
      return alert("Por favor, preencha seu nome e telefone para continuar.");
    }
    setIsFinalizing(true);
    
    // Simulação de processamento
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    try {
      const orderId = Math.floor(100000 + Math.random() * 900000).toString();
      const itemsText = cart.map(i => `*${i.quantity}x* ${i.name} - R$ ${(i.finalPrice * i.quantity).toFixed(2).replace('.', ',')}`).join('\n');
      
      const addressInfo = checkoutData.method === 'delivery' 
        ? `\n*Endereço:* ${checkoutData.street}, ${checkoutData.number}\n*Bairro:* ${checkoutData.neighborhood}\n*Cidade:* ${checkoutData.city}\n*CEP:* ${checkoutData.zipCode}`
        : `\n*Método:* Retirada no Balcão`;

      const msg = `*NOVO PEDIDO: #${orderId}*\n*Loja:* ${settings.name}\n---\n*Cliente:* ${checkoutData.customerName}\n*WhatsApp:* ${checkoutData.customerPhone}${addressInfo}\n---\n*Itens:*\n${itemsText}\n---\n*Subtotal:* R$ ${cartSubtotal.toFixed(2).replace('.', ',')}\n*Taxa Entrega:* R$ ${deliveryFee.toFixed(2).replace('.', ',')}\n*TOTAL:* R$ ${cartTotal.toFixed(2).replace('.', ',')}\n---\n*Pagamento:* ${checkoutData.paymentMethod}`;
      
      window.open(`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
      
      await createOrder({ 
        id: orderId, 
        store_id: settings.id, 
        customerName: checkoutData.customerName, 
        totalValue: cartSubtotal, 
        finalValue: cartTotal, 
        items: cart, 
        method: checkoutData.method, 
        paymentMethod: checkoutData.paymentMethod, 
        status: OrderStatus.NOVO 
      });
      
      clearCart();
      setView('catalog');
    } catch (e: any) {
      alert(`Erro ao processar: ${e.message}`);
    } finally {
      setIsFinalizing(false);
    }
  };

  const dynamicStyles = {
    '--primary-color': settings.primaryColor,
    '--btn-radius': `${settings.buttonRadius}px`,
    '--card-radius': `${settings.cardRadius}px`,
  } as React.CSSProperties;

  // Clip path para borda rasgada realista (picote térmico industrial)
  const tornEdgePath = "polygon(0% 0%, 2% 1.2%, 4% 0%, 6% 1.2%, 8% 0%, 10% 1.2%, 12% 0%, 14% 1.2%, 16% 0%, 18% 1.2%, 20% 0%, 22% 1.2%, 24% 0%, 26% 1.2%, 28% 0%, 30% 1.2%, 32% 0%, 34% 1.2%, 36% 0%, 38% 1.2%, 40% 0%, 42% 1.2%, 44% 0%, 46% 1.2%, 48% 0%, 50% 1.2%, 52% 0%, 54% 1.2%, 56% 0%, 58% 1.2%, 60% 0%, 62% 1.2%, 64% 0%, 66% 1.2%, 68% 0%, 70% 1.2%, 72% 0%, 74% 1.2%, 76% 0%, 78% 1.2%, 80% 0%, 82% 1.2%, 84% 0%, 86% 1.2%, 88% 0%, 90% 1.2%, 92% 0%, 94% 1.2%, 96% 0%, 98% 1.2%, 100% 0%, 100% 100%, 98% 98.8%, 96% 100%, 94% 98.8%, 92% 100%, 90% 98.8%, 88% 100%, 86% 98.8%, 84% 100%, 82% 98.8%, 80% 100%, 78% 98.8%, 76% 100%, 74% 98.8%, 72% 100%, 70% 98.8%, 68% 100%, 66% 98.8%, 64% 100%, 62% 98.8%, 60% 100%, 58% 98.8%, 56% 100%, 54% 98.8%, 52% 100%, 50% 98.8%, 48% 100%, 46% 98.8%, 44% 100%, 42% 98.8%, 40% 100%, 38% 98.8%, 36% 100%, 34% 98.8%, 32% 100%, 30% 98.8%, 28% 100%, 26% 98.8%, 24% 100%, 22% 98.8%, 20% 100%, 18% 98.8%, 16% 100%, 14% 98.8%, 12% 100%, 10% 98.8%, 8% 100%, 6% 98.8%, 4% 100%, 2% 98.8%, 0% 100%)";

  return (
    <div style={dynamicStyles} className="min-h-screen bg-white font-['Inter',_sans-serif] selection:bg-blue-100">
      {isFinalizing && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-300">
          <div className="w-16 h-16 border-[5px] border-white/20 border-t-white rounded-full animate-spin mb-6"></div>
          <h2 className="text-white text-xl font-black uppercase tracking-[0.3em] italic">Finalizando Pedido...</h2>
        </div>
      )}

      <StoreHeader 
        store={settings} 
        cartCount={cartCount} 
        onOpenCart={() => { setView('checkout'); setCheckoutStep('bag'); }}
        onOpenMenu={() => {}}
        onOpenFilters={() => setIsFiltersModalOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSelectCategory={(cat) => { setSelectedCategory(cat); setView('catalog'); window.scrollTo(0,0); }}
      />

      {view === 'catalog' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-8 animate-in fade-in duration-700">
          {settings.banners.length > 0 && (
            <div className="mb-6 sm:mb-12 overflow-hidden rounded-[var(--card-radius)] aspect-[16/10] sm:aspect-[21/9] md:aspect-[3/1] relative shadow-xl sm:shadow-2xl">
              <div className="flex h-full transition-transform duration-1000 ease-in-out" style={{ transform: `translateX(-${currentBannerIndex * 100}%)` }}>
                {settings.banners.map((banner, i) => (
                  <img key={i} src={banner.imageUrl} className="min-w-full h-full object-cover" alt="Destaque" />
                ))}
              </div>
            </div>
          )}

          <section className="mb-8 sm:mb-12">
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tighter uppercase italic mb-5 sm:mb-8 border-b-4 border-gray-900 w-fit pb-2">Cardápio</h2>
            <div className="flex gap-2.5 sm:gap-4 overflow-x-auto scrollbar-hide py-3 sm:py-4 -mx-3 sm:-mx-4 px-3 sm:px-4">
              <button onClick={() => setSelectedCategory('Tudo')} className={`shrink-0 px-6 sm:px-10 py-3 sm:py-3.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${selectedCategory === 'Tudo' ? 'bg-gray-900 text-white shadow-xl scale-105' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}>Tudo</button>
              {categories.filter(c => c.active).map(cat => (
                <button key={cat.id} onClick={() => setSelectedCategory(cat.name)} className={`shrink-0 px-6 sm:px-10 py-3 sm:py-3.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${selectedCategory === cat.name ? 'bg-[var(--primary-color)] text-white shadow-xl scale-105' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}>{cat.name}</button>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-3 sm:gap-x-6 gap-y-6 sm:gap-y-12">
            {filteredProducts.map(p => (
              <div key={p.id} className="group cursor-pointer flex flex-col" onClick={() => { setSelectedProduct(p); setView('product-detail'); setDetailQty(1); }}>
                <div className="aspect-square rounded-[var(--card-radius)] overflow-hidden bg-gray-50 relative mb-3 sm:mb-5 shadow-sm group-hover:shadow-2xl transition-all duration-500 border border-gray-100">
                  <img src={p.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={p.name} />
                  {p.onOffer && <span className="absolute top-2 left-2 sm:top-4 sm:left-4 bg-red-600 text-white text-[9px] font-black px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full uppercase italic shadow-lg">Oferta</span>}
                </div>
                <h3 className="font-black text-[13px] sm:text-sm text-gray-900 uppercase tracking-tight group-hover:text-[var(--primary-color)] transition-colors mb-1 line-clamp-2">{p.name}</h3>
                <p className="font-black text-base sm:text-xl text-[var(--primary-color)] italic">R$ {p.price.toFixed(2).replace('.', ',')}</p>
              </div>
            ))}
            {filteredProducts.length === 0 && (
              <div className="col-span-full py-20 sm:py-32 text-center opacity-40">
                <div className="text-5xl sm:text-6xl mb-4 sm:mb-6">🔍</div>
                <p className="text-base sm:text-lg font-black uppercase italic tracking-widest">Nenhum item encontrado</p>
                <button onClick={() => { setPriceFilter(1000); setSearchQuery(''); setSelectedCategory('Tudo'); }} className="mt-6 text-[11px] font-black uppercase text-blue-700 underline tracking-widest">Resetar Filtros</button>
              </div>
            )}
          </div>
        </main>
      )}

      {view === 'product-detail' && selectedProduct && (
        <main className="max-w-7xl mx-auto px-3 sm:px-4 py-6 sm:py-12 animate-in slide-in-from-right duration-500">
          <button onClick={() => setView('catalog')} className="mb-6 sm:mb-12 flex items-center gap-2 sm:gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-gray-300 hover:text-black transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m15 18-6-6 6-6"/></svg>
            Voltar ao Cardápio
          </button>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-16 items-start">
            <div className="aspect-square rounded-[var(--card-radius)] overflow-hidden shadow-xl sm:shadow-2xl bg-gray-50 border border-gray-100">
              <img src={selectedProduct.imageUrl} className="w-full h-full object-cover" alt={selectedProduct.name} />
            </div>
            <div className="space-y-6 sm:space-y-10">
              <div>
                <span className="text-[10px] font-black uppercase text-blue-600 tracking-[0.4em] mb-3 block italic">{selectedProduct.category}</span>
                <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-gray-900 tracking-tighter uppercase italic leading-none">{selectedProduct.name}</h1>
                <p className="text-gray-400 text-base sm:text-lg mt-5 sm:mt-8 font-medium leading-relaxed">{selectedProduct.description}</p>
              </div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-10 pt-6 sm:pt-10 border-t border-gray-100">
                <div className="flex items-center gap-4 sm:gap-6 bg-gray-100 p-2 sm:p-2.5 rounded-3xl shadow-inner">
                  <button onClick={() => setDetailQty(Math.max(1, detailQty - 1))} className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center font-black text-2xl text-gray-400 hover:text-black transition-colors">-</button>
                  <span className="font-black text-xl w-8 text-center">{detailQty}</span>
                  <button onClick={() => setDetailQty(detailQty + 1)} className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center font-black text-2xl text-gray-400 hover:text-black transition-colors">+</button>
                </div>
                <div className="flex-1">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 italic">Total do item</p>
                  <p className="text-3xl sm:text-4xl font-black text-gray-900 italic">R$ {(selectedProduct.price * detailQty).toFixed(2).replace('.', ',')}</p>
                </div>
              </div>
              <button onClick={handleAddToCart} className="w-full py-5 sm:py-7 bg-gray-900 text-white rounded-2xl sm:rounded-[24px] font-black text-xs uppercase tracking-[0.3em] sm:tracking-[0.4em] shadow-2xl hover:bg-[var(--primary-color)] hover:scale-[1.02] active:scale-95 transition-all">Adicionar à Sacola</button>
            </div>
          </div>
        </main>
      )}

      {view === 'checkout' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-4 py-6 sm:py-12 animate-in slide-in-from-bottom-6 duration-700">
          <div className="text-center mb-10 sm:mb-20">
            <h1 className="text-3xl sm:text-6xl font-black text-gray-900 tracking-tighter uppercase italic">{checkoutStep === 'bag' ? 'Sacola' : 'Pagamento'}</h1>
            <div className="flex items-center justify-center gap-3 sm:gap-8 mt-6 sm:mt-10">
              <button onClick={() => setCheckoutStep('bag')} className={`px-5 sm:px-10 py-2.5 sm:py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] transition-all ${checkoutStep === 'bag' ? 'bg-gray-900 text-white shadow-2xl' : 'text-gray-300 hover:text-gray-500'}`}>1. Sacola</button>
              <div className="w-8 sm:w-12 h-px bg-gray-100"></div>
              <button onClick={() => cart.length > 0 && setCheckoutStep('form')} className={`px-5 sm:px-10 py-2.5 sm:py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] transition-all ${checkoutStep === 'form' ? 'bg-gray-900 text-white shadow-2xl' : 'text-gray-300 hover:text-gray-500 disabled:opacity-30'}`}>2. Finalizar</button>
            </div>
          </div>

          {checkoutStep === 'bag' ? (
            cart.length > 0 ? (
              <div className="max-w-4xl mx-auto space-y-6 sm:space-y-10">
                {/* Lista de itens — cards no mobile, tabela no desktop */}
                <div className="bg-white rounded-3xl sm:rounded-[40px] border border-gray-100 shadow-xl sm:shadow-2xl overflow-hidden">
                  {/* Mobile: cards empilhados */}
                  <div className="md:hidden divide-y divide-gray-50">
                    {cart.map((item, idx) => (
                      <div key={idx} className="p-4 flex items-start gap-3">
                        <img src={item.imageUrl} className="w-16 h-16 rounded-xl object-cover shadow-md border border-gray-100 shrink-0" alt="" />
                        <div className="flex-1 min-w-0">
                          <p className="font-black text-sm text-gray-900 uppercase tracking-tight italic line-clamp-2 mb-2">{item.name}</p>
                          <p className="font-black text-base text-gray-900 italic mb-3">R$ {(item.finalPrice * item.quantity).toFixed(2).replace('.', ',')}</p>
                          <div className="flex items-center justify-between">
                            <div className="inline-flex items-center gap-3 bg-white border border-gray-100 px-2 py-1 rounded-xl shadow-sm">
                              <button onClick={() => updateCartQty(idx, -1)} className="w-7 h-7 font-black text-gray-400 hover:text-black">-</button>
                              <span className="font-black text-sm w-5 text-center">{item.quantity}</span>
                              <button onClick={() => updateCartQty(idx, 1)} className="w-7 h-7 font-black text-gray-400 hover:text-black">+</button>
                            </div>
                            <button onClick={() => removeFromCart(idx)} className="w-9 h-9 bg-red-50 text-red-500 rounded-xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop: tabela */}
                  <table className="hidden md:table w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                        <th className="px-10 py-8 text-left">Item</th>
                        <th className="px-10 py-8 text-center">Qtd</th>
                        <th className="px-10 py-8 text-right">Preço</th>
                        <th className="px-10 py-8 text-right"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {cart.map((item, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-10 py-10 flex items-center gap-6">
                            <img src={item.imageUrl} className="w-20 h-20 rounded-2xl object-cover shadow-md border border-gray-100" alt="" />
                            <span className="font-black text-base text-gray-900 uppercase tracking-tight italic">{item.name}</span>
                          </td>
                          <td className="px-10 py-10 text-center">
                            <div className="inline-flex items-center gap-5 bg-white border border-gray-100 p-2.5 rounded-2xl shadow-sm">
                              <button onClick={() => updateCartQty(idx, -1)} className="w-8 h-8 font-black text-gray-300 hover:text-black">-</button>
                              <span className="font-black text-sm w-5">{item.quantity}</span>
                              <button onClick={() => updateCartQty(idx, 1)} className="w-8 h-8 font-black text-gray-300 hover:text-black">+</button>
                            </div>
                          </td>
                          <td className="px-10 py-10 text-right font-black text-lg text-gray-900 italic">R$ {(item.finalPrice * item.quantity).toFixed(2).replace('.', ',')}</td>
                          <td className="px-10 py-10 text-right">
                            <button onClick={() => removeFromCart(idx)} className="w-12 h-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm">
                              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex flex-col md:flex-row justify-between items-center bg-gray-900 p-6 sm:p-12 rounded-3xl sm:rounded-[48px] shadow-2xl gap-5 sm:gap-8">
                  <div className="text-center md:text-left">
                    <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em] mb-2 italic">Subtotal Geral</p>
                    <p className="text-3xl sm:text-5xl font-black text-white italic tracking-tighter leading-none">R$ {cartSubtotal.toFixed(2).replace('.', ',')}</p>
                  </div>
                  <button onClick={() => setCheckoutStep('form')} className="w-full md:w-auto px-8 sm:px-16 py-5 sm:py-6 bg-[var(--primary-color)] text-white rounded-2xl sm:rounded-[24px] font-black text-[11px] uppercase tracking-[0.3em] sm:tracking-[0.4em] shadow-xl hover:scale-105 active:scale-95 transition-all">Ir para Entrega</button>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 sm:py-32 opacity-20 flex flex-col items-center animate-in zoom-in-95">
                <div className="text-7xl sm:text-9xl mb-6 sm:mb-10">🛍️</div>
                <p className="text-2xl sm:text-4xl font-black uppercase italic tracking-tighter">Sua sacola está vazia</p>
                <button onClick={() => setView('catalog')} className="mt-8 sm:mt-12 px-8 sm:px-12 py-4 sm:py-5 border-[3px] border-black rounded-2xl sm:rounded-[24px] font-black text-[11px] uppercase tracking-[0.3em] hover:bg-black hover:text-white transition-all">Explorar Cardápio</button>
              </div>
            )
          ) : (
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-20 items-start">
              <div className="bg-white rounded-3xl sm:rounded-[48px] border border-gray-100 shadow-xl sm:shadow-2xl p-5 sm:p-12 space-y-10 sm:space-y-16">
                <div>
                  <h2 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] mb-6 sm:mb-10 italic flex items-center gap-3">
                    <span className="w-6 h-px bg-gray-200"></span> 1. Entrega ou Retirada?
                  </h2>
                  <div className="grid grid-cols-2 gap-4 sm:gap-8">
                    <button onClick={() => setCheckoutData({...checkoutData, method: 'delivery'})} className={`flex flex-col items-center justify-center gap-3 sm:gap-5 p-5 sm:p-10 rounded-2xl sm:rounded-[32px] border-[3px] transition-all group ${checkoutData.method === 'delivery' ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-xl' : 'bg-gray-50 border-transparent text-gray-400 hover:bg-gray-100'}`}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="group-hover:scale-110 transition-transform"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em]">Delivery</span>
                    </button>
                    <button onClick={() => setCheckoutData({...checkoutData, method: 'pickup'})} className={`flex flex-col items-center justify-center gap-3 sm:gap-5 p-5 sm:p-10 rounded-2xl sm:rounded-[32px] border-[3px] transition-all group ${checkoutData.method === 'pickup' ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-xl' : 'bg-gray-50 border-transparent text-gray-400 hover:bg-gray-100'}`}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="group-hover:scale-110 transition-transform"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" x2="21" y1="6" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em]">Retirada</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-6 sm:space-y-10">
                  <h2 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] italic flex items-center gap-3">
                    <span className="w-6 h-px bg-gray-200"></span> 2. Seus Dados
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8">
                    <input type="text" value={checkoutData.customerName} onChange={e => setCheckoutData({...checkoutData, customerName: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl sm:rounded-[20px] p-4 sm:p-6 font-bold text-gray-800 outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-inner" placeholder="Nome Completo" />
                    <input type="text" value={checkoutData.customerPhone} onChange={e => setCheckoutData({...checkoutData, customerPhone: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl sm:rounded-[20px] p-4 sm:p-6 font-bold text-gray-800 outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-inner" placeholder="WhatsApp (DDD)" />
                  </div>
                </div>

                {checkoutData.method === 'delivery' && (
                  <div className="space-y-6 sm:space-y-10 animate-in slide-in-from-top-6 duration-500">
                    <h2 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] italic flex items-center gap-3">
                      <span className="w-6 h-px bg-gray-200"></span> 3. Endereço de Entrega
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8">
                      <input type="text" value={checkoutData.street} onChange={e => setCheckoutData({...checkoutData, street: e.target.value})} className="md:col-span-2 w-full bg-gray-50 border-none rounded-2xl sm:rounded-[20px] p-4 sm:p-6 font-bold text-gray-800 outline-none shadow-inner" placeholder="Rua / Avenida" />
                      <input type="text" value={checkoutData.number} onChange={e => setCheckoutData({...checkoutData, number: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl sm:rounded-[20px] p-4 sm:p-6 font-bold text-gray-800 outline-none shadow-inner" placeholder="Nº" />
                    </div>
                    <input type="text" value={checkoutData.neighborhood} onChange={e => setCheckoutData({...checkoutData, neighborhood: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl sm:rounded-[20px] p-4 sm:p-6 font-bold text-gray-800 outline-none shadow-inner" placeholder="Bairro" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8">
                      <input type="text" value={checkoutData.zipCode} onChange={e => setCheckoutData({...checkoutData, zipCode: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl sm:rounded-[20px] p-4 sm:p-6 font-bold text-gray-800 outline-none shadow-inner" placeholder="CEP" />
                      <input type="text" value={checkoutData.city} onChange={e => setCheckoutData({...checkoutData, city: e.target.value})} className="md:col-span-2 w-full bg-gray-50 border-none rounded-2xl sm:rounded-[20px] p-4 sm:p-6 font-bold text-gray-800 outline-none shadow-inner" placeholder="Cidade" />
                    </div>
                  </div>
                )}

                <div className="space-y-6 sm:space-y-10">
                  <h2 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] italic flex items-center gap-3">
                    <span className="w-6 h-px bg-gray-200"></span> 4. Forma de Pagamento
                  </h2>
                  <div className="grid grid-cols-3 gap-3 sm:gap-5">
                    {['Dinheiro', 'Pix', 'Cartão'].map(method => (
                      <button key={method} onClick={() => setCheckoutData({...checkoutData, paymentMethod: method})} className={`py-4 sm:py-5 rounded-2xl sm:rounded-[20px] text-[10px] font-black uppercase tracking-[0.2em] transition-all border-2 ${checkoutData.paymentMethod === method ? 'bg-gray-900 border-gray-900 text-white shadow-xl scale-105' : 'bg-gray-50 border-transparent text-gray-400 hover:text-gray-700'}`}>{method}</button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recibo Estilo PDV Gourmet */}
              <div className="lg:sticky lg:top-32 group">
                <div className="relative filter drop-shadow-[0_20px_40px_rgba(0,0,0,0.08)] sm:drop-shadow-[0_40px_80px_rgba(0,0,0,0.1)] group-hover:drop-shadow-[0_50px_100px_rgba(0,0,0,0.15)] transition-all duration-500">
                  <div className="bg-[#fffdf2] p-6 sm:p-16 relative overflow-hidden font-sans text-gray-800 pb-16 sm:pb-24 shadow-inner" style={{ clipPath: tornEdgePath }}>
                    <div className="text-center mb-8 sm:mb-12">
                      <div className="flex justify-center mb-5 sm:mb-8">
                         <img src={settings.logoUrl} className="h-16 w-16 sm:h-24 sm:w-24 object-contain mix-blend-multiply opacity-60 grayscale transition-all group-hover:grayscale-0 group-hover:opacity-100" alt="" />
                      </div>
                      <h3 className="text-2xl sm:text-4xl font-black uppercase tracking-tighter italic leading-none text-black">{settings.name}</h3>
                      <div className="flex items-center justify-center gap-3 mt-4 sm:mt-6">
                        <span className="h-px w-6 bg-black/10"></span>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] sm:tracking-[0.6em] italic">Comprovante</p>
                        <span className="h-px w-6 bg-black/10"></span>
                      </div>
                      <div className="flex justify-between text-[10px] sm:text-[11px] font-black text-gray-300 mt-6 sm:mt-10 uppercase tracking-[0.15em] sm:tracking-[0.2em] px-1 sm:px-4">
                        <span>Data: {new Date().toLocaleDateString('pt-BR')}</span>
                        <span>Hora: {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>

                    <div className="space-y-5 sm:space-y-8 px-1 sm:px-2">
                      {cart.map((item, i) => (
                        <div key={i} className="flex justify-between items-start gap-3 sm:gap-5 text-sm relative border-b border-black/5 pb-4 sm:pb-6 last:border-0 last:pb-0">
                          <span className="font-black text-gray-900 bg-black/5 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl shrink-0 text-xs">{item.quantity}x</span>
                          <span className="flex-1 uppercase tracking-tight font-black text-gray-700 text-[11px] sm:text-xs mt-1 leading-tight">{item.name}</span>
                          <span className="font-black text-gray-900 mt-1 text-xs sm:text-sm whitespace-nowrap">R$ {(item.finalPrice * item.quantity).toFixed(2).replace('.', ',')}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 sm:mt-12 space-y-4 sm:space-y-5 px-2 sm:px-4 bg-black/5 p-5 sm:p-8 rounded-2xl sm:rounded-[32px] border border-black/5">
                      <div className="flex justify-between text-[11px] sm:text-xs font-black text-gray-400 uppercase tracking-widest">
                        <span>Subtotal</span>
                        <span className="text-gray-900">R$ {cartSubtotal.toFixed(2).replace('.', ',')}</span>
                      </div>
                      <div className="flex justify-between text-[11px] sm:text-xs font-black text-gray-400 uppercase tracking-widest">
                        <span>Frete</span>
                        <span className="text-green-700 font-black">{deliveryFee === 0 ? 'GRÁTIS' : `R$ ${deliveryFee.toFixed(2).replace('.', ',')}`}</span>
                      </div>
                      <div className="pt-5 sm:pt-8 border-t-4 border-black border-double flex justify-between items-end">
                        <span className="text-lg sm:text-2xl font-black uppercase tracking-tighter italic text-black">Total:</span>
                        <span className="text-3xl sm:text-5xl font-black italic text-black leading-none">R$ {cartTotal.toFixed(2).replace('.', ',')}</span>
                      </div>
                    </div>

                    <button
                      onClick={handleFinalizeOrder}
                      className="w-full mt-8 sm:mt-12 bg-black text-white py-5 sm:py-9 rounded-2xl sm:rounded-[32px] font-black text-[11px] uppercase tracking-[0.3em] sm:tracking-[0.5em] shadow-[0_30px_60px_rgba(0,0,0,0.4)] flex items-center justify-center gap-3 sm:gap-5 hover:scale-[1.03] active:scale-95 transition-all group/btn"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="group-hover/btn:rotate-12 transition-transform"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                      Finalizar Pedido
                    </button>

                    <div className="mt-12 sm:mt-20 text-center opacity-30 flex flex-col items-center">
                      <div className="flex gap-2 mb-4">
                         {[1,2,3,4,5,6,7,8,9,10].map(i => <div key={i} className="w-1 h-8 bg-black/80 rounded-full" style={{ height: `${Math.random() * 20 + 10}px` }}></div>)}
                      </div>
                      <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.5em] sm:tracking-[0.8em] italic">Obrigado pela preferência!</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      )}

      <StoreFooter store={settings} onOpenHours={() => setIsHoursModalOpen(true)} />

      {/* MODAL DE FILTROS - CORREÇÃO BUG VISIBILIDADE */}
      {isFiltersModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl sm:rounded-[48px] w-full max-w-md p-6 sm:p-12 animate-in zoom-in-95 shadow-2xl border border-gray-100">
            <header className="flex justify-between items-center mb-12">
              <h3 className="font-black text-2xl uppercase italic tracking-tighter text-gray-900 flex items-center gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/></svg>
                Filtrar Preço
              </h3>
              <button onClick={() => setIsFiltersModalOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-2xl font-light text-gray-300 hover:text-black hover:bg-gray-100 transition-all">×</button>
            </header>
            
            <div className="space-y-12">
              <div>
                <div className="flex justify-between items-end mb-6">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] italic">Preço Máximo</label>
                  <span className="font-black text-2xl text-blue-700 italic">R$ {priceFilter.toFixed(2).replace('.', ',')}</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="1000" 
                  step="5"
                  value={priceFilter}
                  onChange={(e) => setPriceFilter(parseFloat(e.target.value))}
                  className="w-full h-2.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-700 shadow-inner" 
                />
                <div className="flex justify-between text-[9px] font-black text-gray-300 uppercase mt-4 tracking-widest">
                  <span>R$ 0,00</span>
                  <span>R$ 1.000,00</span>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <button 
                  onClick={() => setIsFiltersModalOpen(false)} 
                  className="w-full py-6 bg-gray-900 text-white rounded-[24px] font-black text-[11px] uppercase tracking-[0.4em] shadow-2xl hover:bg-blue-700 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  Aplicar Filtros
                </button>
                <button 
                  onClick={() => { setPriceFilter(1000); setIsFiltersModalOpen(false); }} 
                  className="w-full py-6 bg-gray-50 text-gray-400 rounded-[24px] font-black text-[11px] uppercase tracking-[0.4em] hover:text-gray-900 transition-all"
                >
                  Limpar Todos
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isSuccessModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-white rounded-3xl sm:rounded-[48px] w-full max-w-sm p-6 sm:p-12 text-center animate-in zoom-in-95 shadow-2xl border border-gray-100">
            <div className="w-24 h-24 bg-green-50 text-green-500 rounded-[32px] flex items-center justify-center mx-auto mb-10 shadow-inner">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="M20 6 9 17l-5-5"/></svg>
            </div>
            <p className="text-xl font-black text-gray-900 uppercase italic tracking-tighter mb-4">Adicionado!</p>
            <p className="text-xs font-bold text-gray-400 mb-12 tracking-widest uppercase italic">O item já está na sua sacola.</p>
            <div className="flex flex-col gap-4">
              <button onClick={() => setIsSuccessModalOpen(false)} className="w-full py-6 bg-gray-100 text-gray-500 rounded-[20px] font-black text-[10px] uppercase tracking-[0.3em] hover:bg-gray-200 transition-all">Continuar Comprando</button>
              <button onClick={() => { setIsSuccessModalOpen(false); setView('checkout'); setCheckoutStep('bag'); }} className="w-full py-6 bg-gray-900 text-white rounded-[20px] font-black text-[10px] uppercase tracking-[0.3em] shadow-xl hover:bg-[var(--primary-color)] transition-all">Ver Minha Sacola</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
