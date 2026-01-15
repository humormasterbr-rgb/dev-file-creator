
import React, { useState } from 'react';
import { useAppContext } from '../store';
import { Coupon } from '../types';

export const AdminCoupons: React.FC = () => {
  const { coupons, saveCoupon, deleteCoupon } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Partial<Coupon> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCoupon?.code || !editingCoupon?.discountValue) return alert('Campos obrigatórios faltando!');
    await saveCoupon(editingCoupon);
    setIsModalOpen(false);
    setEditingCoupon(null);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-700 rounded-lg flex items-center justify-center text-white text-xl">🎟️</div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tighter uppercase">Cupons de Desconto</h1>
        </div>
        <button 
          onClick={() => { setEditingCoupon({ discountType: 'percentage', active: true, usedCount: 0, quantity: 100 }); setIsModalOpen(true); }}
          className="bg-blue-700 text-white px-6 py-3 rounded-xl text-xs font-black uppercase shadow-lg hover:brightness-110"
        >
          Adicionar Cupom +
        </button>
      </div>

      <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#F2F2F2] border-b">
            <tr className="text-[11px] font-black uppercase text-gray-500">
              <th className="px-6 py-4">Código</th>
              <th className="px-6 py-4">Nome</th>
              <th className="px-6 py-4 text-center">Desconto</th>
              <th className="px-6 py-4 text-center">Quantidade</th>
              <th className="px-6 py-4 text-center">Usos</th>
              <th className="px-6 py-4 text-center">Válido Até</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {coupons.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-black text-blue-700">{c.code}</td>
                <td className="px-6 py-4 font-bold text-gray-800">{c.name}</td>
                <td className="px-6 py-4 text-center font-bold">
                  {c.discountType === 'percentage' ? `${c.discountValue}%` : `R$ ${c.discountValue.toFixed(2)}`}
                </td>
                <td className="px-6 py-4 text-center">{c.quantity}</td>
                <td className="px-6 py-4 text-center">
                  <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-[10px] font-black">{c.usedCount}</span>
                </td>
                <td className="px-6 py-4 text-center text-xs font-bold text-gray-500">
                  {c.validUntilDate ? new Date(c.validUntilDate).toLocaleDateString() : 'N/A'} {c.validUntilTime}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => { setEditingCoupon(c); setIsModalOpen(true); }} className="p-2 text-gray-400 hover:text-blue-600 transition-colors">✏️</button>
                    <button onClick={() => deleteCoupon(c.id)} className="p-2 text-gray-400 hover:text-red-600 transition-colors">🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
            {coupons.length === 0 && (
              <tr><td colSpan={7} className="px-6 py-16 text-center text-gray-400 font-medium">Nenhum cupom cadastrado!</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <header className="p-8 border-b flex justify-between items-center bg-gray-50/50">
              <h2 className="font-black uppercase tracking-widest italic text-gray-800">Detalhes do Cupom</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-3xl font-light">×</button>
            </header>
            <form onSubmit={handleSave} className="p-8 space-y-6 overflow-y-auto">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Nome do Cupom</label>
                  <input required type="text" value={editingCoupon?.name || ''} onChange={e => setEditingCoupon(p => ({ ...p!, name: e.target.value }))} className="w-full bg-gray-50 p-4 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Código (Ex: FESTA20)</label>
                  <input required type="text" value={editingCoupon?.code || ''} onChange={e => setEditingCoupon(p => ({ ...p!, code: e.target.value.toUpperCase() }))} className="w-full bg-gray-50 p-4 rounded-2xl font-black text-blue-700 border-none outline-none focus:ring-2 focus:ring-blue-100 uppercase" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Descrição Curta</label>
                <textarea value={editingCoupon?.description || ''} onChange={e => setEditingCoupon(p => ({ ...p!, description: e.target.value }))} className="w-full bg-gray-50 p-4 rounded-2xl font-bold border-none h-20 outline-none focus:ring-2 focus:ring-blue-100" />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Tipo de Desconto</label>
                  <select value={editingCoupon?.discountType || 'percentage'} onChange={e => setEditingCoupon(p => ({ ...p!, discountType: e.target.value as any }))} className="w-full bg-gray-50 p-4 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-100">
                    <option value="percentage">Porcentagem (%)</option>
                    <option value="fixed">Valor Fixo (R$)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Valor do Desconto</label>
                  <input required type="number" step="0.01" value={editingCoupon?.discountValue || ''} onChange={e => setEditingCoupon(p => ({ ...p!, discountValue: parseFloat(e.target.value) }))} className="w-full bg-gray-50 p-4 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-100" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Quantidade Total</label>
                  <input type="number" value={editingCoupon?.quantity || 0} onChange={e => setEditingCoupon(p => ({ ...p!, quantity: parseInt(e.target.value) }))} className="w-full bg-gray-50 p-4 rounded-2xl font-bold border-none outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Validade (Data)</label>
                  <input type="date" value={editingCoupon?.validUntilDate || ''} onChange={e => setEditingCoupon(p => ({ ...p!, validUntilDate: e.target.value }))} className="w-full bg-gray-50 p-4 rounded-2xl font-bold border-none outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Validade (Hora)</label>
                  <input type="time" value={editingCoupon?.validUntilTime || ''} onChange={e => setEditingCoupon(p => ({ ...p!, validUntilTime: e.target.value }))} className="w-full bg-gray-50 p-4 rounded-2xl font-bold border-none outline-none" />
                </div>
              </div>

              <button type="submit" className="w-full bg-blue-700 text-white font-black uppercase tracking-[0.2em] py-5 rounded-2xl shadow-xl hover:brightness-110 active:scale-95 transition-all">
                Salvar Cupom
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
