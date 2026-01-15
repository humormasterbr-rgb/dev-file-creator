
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../store';
import { OrderStatus } from '../types';

export const AdminDashboard: React.FC = () => {
  const { orders, products, categories, settings, coupons, logout } = useAppContext();
  const navigate = useNavigate();

  const completedOrders = orders.filter(o => o.status === OrderStatus.CONCLUIDO);
  const totalRevenue = completedOrders.reduce((a, b) => a + b.totalValue, 0);
  
  const menuButtons = [
    { label: 'Editor visual', icon: '🎨', path: '/admin/editor', color: 'bg-blue-700 text-white' },
    { label: 'Ver pedidos', icon: '📋', path: '/admin/orders', count: orders.length },
    { label: 'Produtos', icon: '🍔', path: '/admin/products', count: products.length },
    { label: 'Categorias', icon: '📂', path: '/admin/categories', count: categories.length },
    { label: 'Cupons', icon: '🎟️', path: '/admin/coupons', count: coupons.length },
    { label: 'Configurações', icon: '⚙️', path: '/admin/settings' },
    { label: 'Sair do painel', icon: '🚪', action: logout },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto animate-in fade-in duration-500 font-sans">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm">
          <p className="text-xs font-semibold text-gray-400 mb-1">Total em vendas</p>
          <h3 className="text-2xl font-extrabold text-gray-900 tracking-tight">R$ {totalRevenue.toFixed(2)}</h3>
        </div>
        <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm">
          <p className="text-xs font-semibold text-gray-400 mb-1">Pedidos novos</p>
          <h3 className="text-2xl font-extrabold text-blue-700 tracking-tight">{orders.filter(o => o.status === OrderStatus.NOVO).length}</h3>
        </div>
        <div className="bg-blue-700 p-6 rounded-2xl shadow-xl flex items-center justify-between cursor-pointer hover:scale-[1.02] transition-transform" onClick={() => navigate('/admin/editor')}>
           <div>
              <p className="text-xs font-semibold text-white/60 mb-1">Customização</p>
              <h3 className="text-xl font-bold text-white tracking-tight">Editar design 🎨</h3>
           </div>
           <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="m9 18 6-6-6-6"/></svg>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {menuButtons.map((btn, i) => (
          <button 
            key={i} 
            onClick={() => btn.action ? btn.action() : navigate(btn.path)} 
            className={`${btn.color || 'bg-white text-gray-700'} border border-gray-100 p-5 rounded-2xl flex items-center justify-between hover:shadow-lg transition-all shadow-sm group`}
          >
            <div className="flex items-center gap-4">
              <span className="text-2xl group-hover:scale-110 transition-transform">{btn.icon}</span>
              <span className="font-bold text-sm tracking-tight">{btn.label}</span>
            </div>
            {btn.count !== undefined && <span className="bg-gray-100 px-3 py-1 rounded-full text-[11px] font-bold text-gray-500">{btn.count}</span>}
          </button>
        ))}
      </div>
    </div>
  );
};
