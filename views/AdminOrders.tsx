
import React from 'react';
import { useAppContext } from '../store';
import { OrderStatus, Order } from '../types';

export const AdminOrders: React.FC = () => {
  const { orders, updateOrderStatus, clearOrders } = useAppContext();

  const statuses = [
    OrderStatus.NOVO,
    OrderStatus.EM_PREPARACAO,
    OrderStatus.SAIU_ENTREGA,
    OrderStatus.CONCLUIDO
  ];

  const getNextStatus = (current: OrderStatus): OrderStatus | null => {
    const idx = statuses.indexOf(current);
    if (idx !== -1 && idx < statuses.length - 1) {
      return statuses[idx + 1];
    }
    return null;
  };

  const getStatusColor = (status: OrderStatus) => {
    switch(status) {
      case OrderStatus.NOVO: return 'bg-blue-100 text-blue-700 border-blue-200';
      case OrderStatus.EM_PREPARACAO: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case OrderStatus.SAIU_ENTREGA: return 'bg-purple-100 text-purple-700 border-purple-200';
      case OrderStatus.CONCLUIDO: return 'bg-green-100 text-green-700 border-green-200';
      case OrderStatus.CANCELADO: return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="p-6">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Painel de Pedidos</h1>
          <p className="text-gray-500">Gerencie o fluxo de entrega em tempo real.</p>
        </div>
        <button 
          onClick={clearOrders}
          className="text-xs font-bold uppercase tracking-widest text-red-500 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-50 transition-colors"
        >
          Limpar Tudo
        </button>
      </header>

      <div className="flex gap-6 overflow-x-auto pb-6 -mx-6 px-6 scrollbar-hide">
        {statuses.map(status => (
          <div key={status} className="flex-shrink-0 w-80">
            <div className={`mb-4 flex items-center justify-between p-3 rounded-lg border-l-4 ${getStatusColor(status)} border shadow-sm`}>
              <h3 className="font-bold uppercase text-sm tracking-wider">{status}</h3>
              <span className="bg-white/80 px-2 py-0.5 rounded-full text-xs font-black shadow-inner">
                {orders.filter(o => o.status === status).length}
              </span>
            </div>

            <div className="kanban-column space-y-4 bg-gray-100/30 p-2 rounded-xl border border-dashed border-gray-200">
              {orders
                .filter(o => o.status === status)
                .map(order => (
                  <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all group animate-in zoom-in-95 duration-200">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-bold text-gray-900 group-hover:text-[#a51b1b] transition-colors">{order.customerName}</h4>
                        <span className="text-[10px] text-gray-400 font-mono tracking-tighter">#{order.id}</span>
                      </div>
                      <span className="font-black text-gray-800 bg-gray-50 px-2 py-0.5 rounded text-sm">R$ {order.totalValue.toFixed(2)}</span>
                    </div>

                    <div className="space-y-1.5 mb-4 max-h-32 overflow-y-auto pr-1">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="text-[11px] text-gray-500 flex justify-between border-b border-gray-50 pb-1">
                          <span><span className="font-black text-gray-400">{item.quantity}x</span> {item.name}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t flex gap-2">
                      {getNextStatus(order.status) && (
                        <button 
                          onClick={() => updateOrderStatus(order.id, getNextStatus(order.status)!)}
                          className="flex-1 bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest py-2.5 rounded-lg hover:bg-[#a51b1b] transition-all transform active:scale-95 shadow-lg shadow-gray-100"
                        >
                          Avançar
                        </button>
                      )}
                      <button 
                        onClick={() => updateOrderStatus(order.id, OrderStatus.CANCELADO)}
                        className="p-2.5 border rounded-lg text-gray-300 hover:text-red-500 hover:border-red-200 transition-colors hover:bg-red-50"
                        title="Cancelar Pedido"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                      </button>
                    </div>
                    <div className="mt-2 text-[9px] text-gray-400 text-right">
                       {new Date(order.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                ))}

              {orders.filter(o => o.status === status).length === 0 && (
                <div className="py-12 flex flex-col items-center justify-center text-gray-300 border-2 border-dashed border-gray-100 rounded-xl bg-white/50">
                   <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-2 opacity-20"><circle cx="12" cy="12" r="10"/><path d="m16 12-4-4-4 4"/><path d="M12 16V8"/></svg>
                  <p className="text-[10px] font-black uppercase tracking-widest">Aguardando</p>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Canceled Column */}
        <div className="flex-shrink-0 w-80 opacity-50 hover:opacity-100 transition-opacity">
           <div className={`mb-4 flex items-center justify-between p-3 rounded-lg border-l-4 ${getStatusColor(OrderStatus.CANCELADO)} border shadow-sm`}>
              <h3 className="font-bold uppercase text-sm tracking-wider">Cancelados</h3>
              <span className="bg-white/80 px-2 py-0.5 rounded-full text-xs font-black">
                {orders.filter(o => o.status === OrderStatus.CANCELADO).length}
              </span>
            </div>
            <div className="kanban-column space-y-4 bg-gray-100/30 p-2 rounded-xl border border-dashed border-gray-200">
              {orders.filter(o => o.status === OrderStatus.CANCELADO).map(order => (
                 <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm border grayscale transition-all hover:grayscale-0">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-gray-400 line-through text-sm">{order.customerName}</h4>
                      <button 
                        onClick={() => updateOrderStatus(order.id, OrderStatus.NOVO)}
                        className="text-[9px] font-black text-blue-500 hover:underline"
                      >
                        REATIVAR
                      </button>
                    </div>
                    <p className="text-[10px] text-red-400 font-bold mt-1">CANCELADO EM {new Date(order.createdAt).toLocaleDateString()}</p>
                 </div>
              ))}
            </div>
        </div>
      </div>
    </div>
  );
};
