
import React, { useState, useEffect } from 'react';
import { useAppContext } from '../store';
import { StoreSettings } from '../types';

type TabId = 1 | 2 | 3 | 4 | 5 | 6;

// Moved component definitions outside to avoid shadowing/inference issues in large component bodies
const InputLabel = ({ children }: { children?: React.ReactNode }) => (
  <label className="block text-[11px] font-black uppercase text-gray-500 mb-2 ml-1 tracking-wider">{children}</label>
);

const StyledInput = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input 
    {...props} 
    className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all placeholder-gray-300"
  />
);

export const AdminSettings: React.FC = () => {
  const { settings, saveSettings } = useAppContext();
  const [formData, setFormData] = useState<StoreSettings>(settings);
  const [activeTab, setActiveTab] = useState<TabId>(1);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { setFormData(settings); }, [settings]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveSettings(formData);
      alert('Configurações salvas com sucesso!');
    } catch (e: any) {
      alert(`Erro ao salvar: ${e.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: 1, label: 'Geral' },
    { id: 2, label: 'Aparência' },
    { id: 3, label: 'Pagamento' },
    { id: 4, label: 'Entrega' },
    { id: 5, label: 'Contato' },
    { id: 6, label: 'Usuário' },
  ];

  const handleNext = () => setActiveTab(prev => (prev < 6 ? (prev + 1) as TabId : prev));
  const handlePrev = () => setActiveTab(prev => (prev > 1 ? (prev - 1) as TabId : prev));

  return (
    <div className="p-8 max-w-6xl mx-auto animate-in fade-in duration-500 font-sans">
      <header className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-700 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-blue-100">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
          </div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter italic uppercase">Configurações</h1>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-gray-400 font-black uppercase tracking-widest">
           <span>🏠</span>
           <span>/</span>
           <span className="text-gray-700">Configurações</span>
        </div>
      </header>

      {/* Navegação de Abas */}
      <div className="flex flex-wrap gap-2 mb-10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabId)}
            className={`px-8 py-4 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
              activeTab === tab.id 
              ? 'bg-blue-700 text-white shadow-xl shadow-blue-100' 
              : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
            }`}
          >
            {tab.id}. {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden mb-12 min-h-[500px]">
        {/* Conteúdo das Abas */}
        <div className="p-12">
          {activeTab === 1 && (
            <div className="space-y-10 animate-in fade-in duration-500">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
                 <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-blue-700"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                 <h2 className="font-black text-sm text-gray-800 uppercase tracking-widest">Dados gerais</h2>
              </div>
              <div className="grid grid-cols-1 gap-8">
                <div>
                  <InputLabel>Nome:</InputLabel>
                  <StyledInput value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Nome da loja" />
                </div>
                <div>
                  <InputLabel>Descrição:</InputLabel>
                  <textarea 
                    value={formData.description} 
                    onChange={e => setFormData({...formData, description: e.target.value})} 
                    className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold text-gray-700 outline-none h-32 resize-none focus:ring-2 focus:ring-blue-100"
                    placeholder="Descrição da loja"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <InputLabel>Segmento:</InputLabel>
                    <select value={formData.segment} onChange={e => setFormData({...formData, segment: e.target.value})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold text-gray-700 outline-none appearance-none cursor-pointer">
                      <option>Alimentação</option>
                      <option>Moda</option>
                      <option>Serviços</option>
                      <option>Outros</option>
                    </select>
                  </div>
                  <div>
                    <InputLabel>URL:</InputLabel>
                    <div className="bg-gray-50 border-l-4 border-gray-300 px-4 py-2 mb-3">
                       <p className="text-[10px] text-gray-400 font-bold">A URL que seus clientes usarão para acessar a loja, não serão permitidos acentos, cedilha, pontos e caracteres especiais.</p>
                    </div>
                    <div className="flex gap-2">
                      <input type="text" value={formData.subdomain} onChange={e => setFormData({...formData, subdomain: e.target.value})} className="flex-1 bg-gray-50 border-none rounded-xl p-4 font-black text-blue-700 outline-none" />
                      <div className="bg-gray-100 flex items-center px-6 rounded-xl text-xs font-black text-gray-400">.lojazap.com</div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <InputLabel>CEP:</InputLabel>
                    <StyledInput value={formData.zipCode} onChange={e => setFormData({...formData, zipCode: e.target.value})} placeholder="55400-000" />
                  </div>
                  <div>
                    <InputLabel>Nº:</InputLabel>
                    <StyledInput value={formData.number} onChange={e => setFormData({...formData, number: e.target.value})} placeholder="213" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <InputLabel>Bairro:</InputLabel>
                    <StyledInput value={formData.neighborhood} onChange={e => setFormData({...formData, neighborhood: e.target.value})} placeholder="Bairro" />
                  </div>
                  <div>
                    <InputLabel>Rua:</InputLabel>
                    <StyledInput value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Rua" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div>
                     <InputLabel>Estado:</InputLabel>
                     <select value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold text-gray-700 outline-none">
                        <option>Pernambuco</option>
                        <option>Paraíba</option>
                        <option>Ceará</option>
                        <option>São Paulo</option>
                     </select>
                   </div>
                   <div>
                     <InputLabel>Cidade:</InputLabel>
                     <select value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold text-gray-700 outline-none">
                        <option>Catende</option>
                        <option>Recife</option>
                        <option>Olinda</option>
                     </select>
                   </div>
                </div>
                <div>
                   <InputLabel>Deseja exibir o endereço no rodapé?</InputLabel>
                   <div className="flex gap-6 mt-4">
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <input type="radio" checked={formData.showAddressOnFooter} onChange={() => setFormData({...formData, showAddressOnFooter: true})} className="w-5 h-5 accent-blue-700" />
                        <span className="text-sm font-bold text-gray-600 group-hover:text-blue-700 transition-colors">Sim</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <input type="radio" checked={!formData.showAddressOnFooter} onChange={() => setFormData({...formData, showAddressOnFooter: false})} className="w-5 h-5 accent-blue-700" />
                        <span className="text-sm font-bold text-gray-600 group-hover:text-blue-700 transition-colors">Não</span>
                      </label>
                   </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 2 && (
            <div className="space-y-12 animate-in fade-in duration-500">
               <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-blue-700"><path d="m2 22 5-5"/><path d="M7 21 2 16"/><path d="M12 15.5 17 20"/><path d="M19 18 22 21"/><path d="M22 19 19 22"/><path d="M14 13.5l3 3"/><path d="m15.8 8.1-9.2 9.2L3 14l9.2-9.2L15.8 8.1z"/><path d="m19 5-3-3"/><path d="m22 8-3-3"/></svg>
                  <h2 className="font-black text-sm text-gray-800 uppercase tracking-widest">Aparência</h2>
               </div>

               <div className="flex flex-col items-center gap-10">
                  <div className="text-center w-full">
                     <InputLabel>Foto de perfil / Logo:</InputLabel>
                     <div className="relative w-44 h-44 mx-auto mt-6">
                        <label className="w-full h-full rounded-full border-4 border-dashed border-gray-100 flex flex-col items-center justify-center cursor-pointer hover:border-blue-200 transition-all bg-gray-50 overflow-hidden group">
                           {formData.logoUrl ? (
                             <img src={formData.logoUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                           ) : (
                             <div className="text-center p-4">
                               <span className="bg-gray-400 text-white text-[8px] font-black uppercase px-2 py-1 rounded">Clique ou arraste</span>
                             </div>
                           )}
                           <input type="file" className="hidden" onChange={(e) => {
                             const file = e.target.files?.[0];
                             if (file) {
                               const reader = new FileReader();
                               reader.onloadend = () => setFormData({...formData, logoUrl: reader.result as string});
                               reader.readAsDataURL(file);
                             }
                           }} />
                        </label>
                     </div>
                     <p className="text-[10px] font-bold text-gray-400 mt-4 uppercase tracking-widest">Recomendado: 500x500px</p>
                  </div>

                  <div className="text-center w-full">
                     <InputLabel>Foto de Capa:</InputLabel>
                     <div className="relative w-full max-w-2xl h-44 mx-auto mt-6">
                        <label className="w-full h-full rounded-2xl border-4 border-dashed border-gray-100 flex flex-col items-center justify-center cursor-pointer hover:border-blue-200 transition-all bg-gray-50 overflow-hidden group">
                           {formData.coverImageUrl ? (
                             <img src={formData.coverImageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                           ) : (
                             <div className="text-center p-4">
                               <span className="bg-gray-400 text-white text-[8px] font-black uppercase px-4 py-1.5 rounded">Clique ou arraste</span>
                             </div>
                           )}
                           <input type="file" className="hidden" onChange={(e) => {
                             const file = e.target.files?.[0];
                             if (file) {
                               const reader = new FileReader();
                               reader.onloadend = () => setFormData({...formData, coverImageUrl: reader.result as string});
                               reader.readAsDataURL(file);
                             }
                           }} />
                        </label>
                     </div>
                     <p className="text-[10px] font-bold text-gray-400 mt-4 uppercase tracking-widest">Recomendado: 1200x480px</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10 w-full mt-8">
                     <div>
                        <InputLabel>Cor personalizada:</InputLabel>
                        <div className="flex gap-4 p-3 bg-gray-50 rounded-2xl border border-gray-100 items-center">
                           <input 
                             type="color" 
                             value={formData.primaryColor} 
                             onChange={e => setFormData({...formData, primaryColor: e.target.value})} 
                             className="w-16 h-12 rounded-xl border-none p-0 overflow-hidden bg-transparent cursor-pointer"
                           />
                           <span className="font-black text-blue-700 tracking-widest uppercase text-sm">{formData.primaryColor}</span>
                        </div>
                     </div>
                     <div>
                        <InputLabel>Exibição de Produtos:</InputLabel>
                        <select 
                          value={formData.layoutType} 
                          onChange={e => setFormData({...formData, layoutType: e.target.value as any})}
                          className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold text-gray-700 outline-none"
                        >
                           <option value="grid">Grade (Catálogo)</option>
                           <option value="list">Lista (Vertical)</option>
                        </select>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {activeTab === 3 && (
            <div className="space-y-10 animate-in fade-in duration-500">
               <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-blue-700"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>
                  <h2 className="font-black text-sm text-gray-800 uppercase tracking-widest">Pagamento</h2>
               </div>

               <div className="grid grid-cols-1 gap-10">
                  <div>
                    <InputLabel>Qual valor de pedido mínimo?:</InputLabel>
                    <StyledInput type="number" step="0.01" value={formData.minOrderValue} onChange={e => setFormData({...formData, minOrderValue: parseFloat(e.target.value)})} placeholder="0,01" />
                  </div>

                  <div className="space-y-6 bg-gray-50 p-8 rounded-3xl border border-gray-100">
                     <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-gray-500">A loja aceita dinheiro?</span>
                        <div className="flex gap-4">
                           <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                              <input type="radio" checked={formData.acceptCash} onChange={() => setFormData({...formData, acceptCash: true})} className="w-4 h-4 accent-blue-700" /> Sim
                           </label>
                           <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                              <input type="radio" checked={!formData.acceptCash} onChange={() => setFormData({...formData, acceptCash: false})} className="w-4 h-4 accent-blue-700" /> Não
                           </label>
                        </div>
                     </div>
                     <div className="flex items-center justify-between pt-6 border-t border-gray-200/50">
                        <span className="text-xs font-black uppercase text-gray-500">A loja aceita cartão de débito?</span>
                        <div className="flex gap-4">
                           <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                              <input type="radio" checked={formData.acceptDebit} onChange={() => setFormData({...formData, acceptDebit: true})} className="w-4 h-4 accent-blue-700" /> Sim
                           </label>
                           <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                              <input type="radio" checked={!formData.acceptDebit} onChange={() => setFormData({...formData, acceptDebit: false})} className="w-4 h-4 accent-blue-700" /> Não
                           </label>
                        </div>
                     </div>
                     {formData.acceptDebit && (
                       <div className="animate-in slide-in-from-top-2 duration-300 pt-4">
                          <InputLabel>Quais bandeiras de cartão de débito aceitas?:</InputLabel>
                          <StyledInput value={formData.debitFlags} onChange={e => setFormData({...formData, debitFlags: e.target.value})} placeholder="Visa, Mastercard, Elo..." />
                       </div>
                     )}
                     <div className="flex items-center justify-between pt-6 border-t border-gray-200/50">
                        <span className="text-xs font-black uppercase text-gray-500">A loja aceita PIX?</span>
                        <div className="flex gap-4">
                           <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                              <input type="radio" checked={formData.acceptPix} onChange={() => setFormData({...formData, acceptPix: true})} className="w-4 h-4 accent-blue-700" /> Sim
                           </label>
                           <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                              <input type="radio" checked={!formData.acceptPix} onChange={() => setFormData({...formData, acceptPix: false})} className="w-4 h-4 accent-blue-700" /> Não
                           </label>
                        </div>
                     </div>
                     {formData.acceptPix && (
                       <div className="animate-in slide-in-from-top-2 duration-300 pt-4 space-y-4">
                          <div>
                             <InputLabel>Chave PIX:</InputLabel>
                             <div className="bg-white border border-gray-100 p-4 rounded-xl">
                                <StyledInput value={formData.pixKey} onChange={e => setFormData({...formData, pixKey: e.target.value})} placeholder="Sua chave PIX" />
                                <p className="text-[10px] text-gray-400 font-bold mt-2 italic uppercase">Gere uma chave aleatória em seu aplicativo e cole aqui.</p>
                             </div>
                          </div>
                          <div>
                             <InputLabel>Tipo de Chave:</InputLabel>
                             <StyledInput value={formData.pixType} onChange={e => setFormData({...formData, pixType: e.target.value})} placeholder="Celular, E-mail, CPF..." />
                          </div>
                       </div>
                     )}
                  </div>
               </div>
            </div>
          )}

          {activeTab === 4 && (
            <div className="space-y-10 animate-in fade-in duration-500">
               <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-blue-700"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                  <h2 className="font-black text-sm text-gray-800 uppercase tracking-widest">Entrega</h2>
               </div>

               <div className="space-y-10">
                  <div className="flex items-center gap-4">
                     <InputLabel>Horário de funcionamento | </InputLabel>
                     <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer font-bold text-xs">
                           <input type="radio" checked={formData.deliveryMode === 'text'} onChange={() => setFormData({...formData, deliveryMode: 'text'})} /> Apenas texto
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer font-bold text-xs">
                           <input type="radio" checked={formData.deliveryMode === 'daily'} onChange={() => setFormData({...formData, deliveryMode: 'daily'})} /> Diário
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer font-bold text-xs">
                           <input type="checkbox" checked={formData.deliveryMode === '24h'} onChange={(e) => setFormData({...formData, deliveryMode: e.target.checked ? '24h' : 'daily'})} /> Aberto 24H
                        </label>
                     </div>
                  </div>

                  <div className="space-y-6 bg-gray-50 p-8 rounded-3xl border border-gray-100">
                     <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-gray-500 tracking-wider">A loja faz Delivery?</span>
                        <div className="flex gap-4">
                           <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                              <input type="radio" checked={formData.allowsDelivery} onChange={() => setFormData({...formData, allowsDelivery: true})} className="w-4 h-4 accent-blue-700" /> Sim
                           </label>
                           <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                              <input type="radio" checked={!formData.allowsDelivery} onChange={() => setFormData({...formData, allowsDelivery: false})} className="w-4 h-4 accent-blue-700" /> Não
                           </label>
                        </div>
                     </div>
                     <div className="flex items-center justify-between pt-6 border-t border-gray-200/50">
                        <span className="text-xs font-black uppercase text-gray-500 tracking-wider">A loja permite entrega no Balcão?</span>
                        <div className="flex gap-4">
                           <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                              <input type="radio" checked={formData.allowsPickup} onChange={() => setFormData({...formData, allowsPickup: true})} className="w-4 h-4 accent-blue-700" /> Sim
                           </label>
                           <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                              <input type="radio" checked={!formData.allowsPickup} onChange={() => setFormData({...formData, allowsPickup: false})} className="w-4 h-4 accent-blue-700" /> Não
                           </label>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {activeTab === 5 && (
            <div className="space-y-12 animate-in fade-in duration-500">
               <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-blue-700"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  <h2 className="font-black text-sm text-gray-800 uppercase tracking-widest">Contato</h2>
               </div>

               <div className="space-y-8">
                  <div>
                    <InputLabel>Whatsapp:</InputLabel>
                    <div className="bg-gray-50 border-l-4 border-gray-300 px-4 py-2 mb-3">
                       <p className="text-[10px] text-gray-400 font-bold uppercase">Será o número no qual você receberá os pedidos</p>
                    </div>
                    <StyledInput value={formData.whatsapp} onChange={e => setFormData({...formData, whatsapp: e.target.value})} placeholder="(81) 99431-8802" />
                  </div>
                  <div>
                    <InputLabel>E-mail de contato:</InputLabel>
                    <StyledInput value={formData.contactEmail} onChange={e => setFormData({...formData, contactEmail: e.target.value})} placeholder="seuemail@gmail.com" />
                  </div>
                  <div>
                    <InputLabel>Instagram:</InputLabel>
                    <StyledInput value={formData.instagramUrl} onChange={e => setFormData({...formData, instagramUrl: e.target.value})} placeholder="Instagram" />
                  </div>
                  <div>
                    <InputLabel>Facebook:</InputLabel>
                    <StyledInput value={formData.facebookUrl} onChange={e => setFormData({...formData, facebookUrl: e.target.value})} placeholder="Facebook" />
                  </div>
                  
                  <div className="pt-10 border-t border-gray-100 space-y-8">
                     <div className="flex items-center gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-blue-700"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
                        <h2 className="font-black text-sm text-gray-800 uppercase tracking-widest">Estatísticas</h2>
                     </div>
                     <div>
                        <InputLabel>ID de acompanhamento (Google Analytics):</InputLabel>
                        <StyledInput value={formData.googleAnalyticsId} onChange={e => setFormData({...formData, googleAnalyticsId: e.target.value})} placeholder="UA-XXXXXXXXX-X" />
                     </div>
                     <div>
                        <InputLabel>ID de acompanhamento (Facebook Pixel):</InputLabel>
                        <StyledInput value={formData.facebookPixelId} onChange={e => setFormData({...formData, facebookPixelId: e.target.value})} placeholder="ID do Pixel" />
                     </div>
                     <div>
                        <InputLabel>HTML adicional:</InputLabel>
                        <textarea 
                          value={formData.additionalHtml} 
                          onChange={e => setFormData({...formData, additionalHtml: e.target.value})} 
                          className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold text-gray-700 outline-none h-44 resize-none"
                          placeholder="Cole aqui scripts personalizados de chat, suporte ou verificação..."
                        />
                     </div>
                  </div>
               </div>
            </div>
          )}

          {activeTab === 6 && (
            <div className="space-y-12 animate-in fade-in duration-500">
               <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-blue-700"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  <h2 className="font-black text-sm text-gray-800 uppercase tracking-widest">Responsável</h2>
               </div>

               <div className="space-y-8">
                  <div>
                    <InputLabel>Nome completo:</InputLabel>
                    <StyledInput value={formData.adminFullName} onChange={e => setFormData({...formData, adminFullName: e.target.value})} placeholder="Seu nome" />
                  </div>
                  <div>
                    <InputLabel>Data de nascimento:</InputLabel>
                    <StyledInput type="date" value={formData.adminBirthDate} onChange={e => setFormData({...formData, adminBirthDate: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-8">
                     <div>
                        <InputLabel>Tipo de documento:</InputLabel>
                        <select value={formData.adminDocType} onChange={e => setFormData({...formData, adminDocType: e.target.value as any})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold text-gray-700 outline-none appearance-none cursor-pointer">
                           <option>CPF</option>
                           <option>CNPJ</option>
                        </select>
                     </div>
                     <div>
                        <InputLabel>Nº do documento:</InputLabel>
                        <StyledInput value={formData.adminDocNumber} onChange={e => setFormData({...formData, adminDocNumber: e.target.value})} placeholder="000.000.000-00" />
                     </div>
                  </div>

                  <div className="pt-10 border-t border-gray-100 space-y-8">
                     <div className="flex items-center gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-blue-700"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                        <h2 className="font-black text-sm text-gray-800 uppercase tracking-widest">Login</h2>
                     </div>
                     <div>
                        <InputLabel>E-mail:</InputLabel>
                        <StyledInput value={formData.contactEmail} onChange={e => setFormData({...formData, contactEmail: e.target.value})} placeholder="email@gmail.com" />
                     </div>
                     <div className="grid grid-cols-2 gap-8">
                        <div>
                           <InputLabel>Senha:</InputLabel>
                           <StyledInput type="password" placeholder="••••••••" />
                        </div>
                        <div>
                           <InputLabel>Redigite:</InputLabel>
                           <StyledInput type="password" placeholder="••••••" />
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Botões de Navegação Rodapé */}
      <div className="flex items-center justify-between gap-6">
         <div className="flex gap-4">
            <button
               onClick={handlePrev}
               disabled={activeTab === 1}
               className="bg-blue-700 text-white px-10 py-4 rounded-xl font-black uppercase tracking-[0.2em] text-[11px] shadow-xl hover:brightness-110 active:scale-95 transition-all disabled:opacity-30"
            >
               Anterior
            </button>
            <button
               onClick={handleNext}
               disabled={activeTab === 6}
               className="bg-blue-700 text-white px-10 py-4 rounded-xl font-black uppercase tracking-[0.2em] text-[11px] shadow-xl hover:brightness-110 active:scale-95 transition-all disabled:opacity-30"
            >
               Próximo
            </button>
         </div>

         <button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-[#22c55e] text-white px-12 py-4 rounded-xl font-black uppercase tracking-[0.2em] text-[11px] shadow-xl hover:brightness-110 active:scale-95 transition-all disabled:opacity-50"
         >
            {isSaving ? 'Salvando...' : 'Salvar'}
         </button>
      </div>

      <div className="fixed bottom-0 left-0 w-full bg-blue-700 text-white py-4 text-center">
         <p className="text-[10px] font-black uppercase tracking-[0.3em]">LojaZap 2025 - A forma mais simples de atrair clientes!</p>
      </div>
    </div>
  );
};
