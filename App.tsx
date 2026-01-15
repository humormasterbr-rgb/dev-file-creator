
import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './store';
import { Storefront } from './views/Storefront';
import { AdminDashboard } from './views/AdminDashboard';
import { AdminProducts } from './views/AdminProducts';
import { AdminCategories } from './views/AdminCategories';
import { AdminCoupons } from './views/AdminCoupons';
import { AdminOrders } from './views/AdminOrders';
import { AdminSettings } from './views/AdminSettings';
import { AdminPlan } from './views/AdminPlan';
import { AdminGallery } from './views/AdminGallery';
import { VisualEditor } from './views/VisualEditor';
import { Login } from './views/Login';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoggedIn } = useAppContext();
  return isLoggedIn ? <>{children}</> : <Navigate to="/admin/login" />;
};

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, settings } = useAppContext();
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [prodMenuOpen, setProdMenuOpen] = useState(false);
  
  const menuItems = [
    { label: 'Início', path: '/admin' },
    { label: 'Pedidos', path: '/admin/orders' },
    { 
      label: 'Categorias', 
      path: '/admin/categories', 
      hasDropdown: true,
      isOpen: catMenuOpen,
      setOpen: setCatMenuOpen,
      options: [
        { label: 'Adicionar nova', path: '/admin/categories?action=new' },
        { label: 'Gerenciar', path: '/admin/categories' }
      ]
    },
    { 
      label: 'Produtos', 
      path: '/admin/products',
      hasDropdown: true,
      isOpen: prodMenuOpen,
      setOpen: setProdMenuOpen,
      options: [
        { label: 'Adicionar novo', path: '/admin/products?action=new' },
        { label: 'Gerenciar', path: '/admin/products' }
      ]
    },
    { label: 'Editor Visual', path: '/admin/editor', icon: '🎨' },
    { label: 'Cupons', path: '/admin/coupons' },
    { label: 'Banners', path: '/admin/gallery' },
    { label: 'Configurações', path: '/admin/settings' },
    { label: 'Sair', action: logout },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <header className="bg-white px-8 py-4 flex items-center justify-between border-b">
         <div className="flex items-center gap-4">
            <img src={settings.logoUrl || 'https://via.placeholder.com/40'} className="w-10 h-10 object-contain" alt="Logo" />
            <h1 className="text-2xl font-black text-gray-800 tracking-tighter">{settings.name}.</h1>
         </div>
         <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-gray-500 text-sm">
               <span className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">👤</span>
               <span className="font-medium">admin@zapstore.com</span>
            </div>
         </div>
      </header>

      <nav className="bg-blue-700 px-8 flex items-center justify-between z-50">
         <div className="flex items-center">
            {menuItems.map((item, i) => (
               <div key={i} className="relative group">
                  <button 
                    onClick={() => {
                      if (item.hasDropdown) {
                        item.setOpen(!item.isOpen);
                      } else if (item.action) {
                        item.action();
                      } else {
                        navigate(item.path!);
                      }
                    }}
                    className={`px-6 py-4 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2 ${location.pathname === item.path ? 'bg-white text-blue-700' : 'text-white hover:bg-blue-600'}`}
                  >
                    {item.icon && <span>{item.icon}</span>}
                    {item.label}
                    {item.hasDropdown && <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m6 9 6 6 6-6"/></svg>}
                  </button>
                  {item.hasDropdown && item.isOpen && (
                    <div onMouseLeave={() => item.setOpen(false)} className="absolute left-0 top-full w-48 bg-white shadow-xl rounded-b-lg overflow-hidden border z-[100]">
                      {item.options?.map((opt, oi) => (
                        <button key={oi} onClick={() => { navigate(opt.path); item.setOpen(false); }} className="w-full text-left px-4 py-3 text-[10px] font-black uppercase text-gray-600 hover:bg-gray-50 border-b last:border-0">
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
               </div>
            ))}
         </div>
         <button onClick={() => navigate('/')} className="bg-white text-blue-700 text-[10px] font-black uppercase px-6 py-2 rounded-lg">🏠 Ver Catalogo</button>
      </nav>

      <main className="flex-1">
        {children}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Storefront />} />
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin" element={<ProtectedRoute><AdminLayout><AdminDashboard /></AdminDashboard></ProtectedRoute>} />
          <Route path="/admin/categories" element={<ProtectedRoute><AdminLayout><AdminCategories /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/products" element={<ProtectedRoute><AdminLayout><AdminProducts /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/coupons" element={<ProtectedRoute><AdminLayout><AdminCoupons /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/orders" element={<ProtectedRoute><AdminLayout><AdminOrders /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/settings" element={<ProtectedRoute><AdminLayout><AdminSettings /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/plan" element={<ProtectedRoute><AdminLayout><AdminPlan /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/gallery" element={<ProtectedRoute><AdminLayout><AdminGallery /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/editor" element={<ProtectedRoute><VisualEditor /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AppProvider>
  );
};

export default App;
