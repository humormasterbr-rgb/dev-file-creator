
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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  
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
      <header className="bg-white px-4 sm:px-8 py-3 sm:py-4 flex items-center justify-between border-b">
         <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button onClick={() => setMobileNavOpen(true)} className="lg:hidden p-2 -ml-2 text-gray-700" aria-label="Menu">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="3" x2="21" y1="6" y2="6"/><line x1="3" x2="21" y1="12" y2="12"/><line x1="3" x2="21" y1="18" y2="18"/></svg>
            </button>
            <img src={settings.logoUrl || 'https://via.placeholder.com/40'} className="w-9 h-9 sm:w-10 sm:h-10 object-contain shrink-0" alt="Logo" />
            <h1 className="text-lg sm:text-2xl font-black text-gray-800 tracking-tighter truncate">{settings.name}.</h1>
         </div>
         <div className="hidden sm:flex items-center gap-6">
            <div className="flex items-center gap-2 text-gray-500 text-sm">
               <span className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">👤</span>
               <span className="font-medium hidden md:inline">admin@zapstore.com</span>
            </div>
         </div>
      </header>

      {/* Nav desktop */}
      <nav className="hidden lg:flex bg-blue-700 px-8 items-center justify-between z-50">
         <div className="flex items-center">
            {menuItems.map((item, i) => (
               <div key={i} className="relative group">
                  <button
                    onClick={() => {
                      if (item.hasDropdown) item.setOpen(!item.isOpen);
                      else if (item.action) item.action();
                      else navigate(item.path!);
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

      {/* Drawer mobile */}
      {mobileNavOpen && (
        <div className="lg:hidden fixed inset-0 z-[80] animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileNavOpen(false)}></div>
          <aside className="absolute left-0 top-0 h-full w-[80%] max-w-xs bg-blue-700 text-white flex flex-col animate-in slide-in-from-left duration-300">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <span className="text-xs font-black uppercase tracking-widest">Menu Admin</span>
              <button onClick={() => setMobileNavOpen(false)} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center" aria-label="Fechar">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-2">
              {menuItems.map((item, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (item.action) { item.action(); setMobileNavOpen(false); }
                    else if (item.path) { navigate(item.path); setMobileNavOpen(false); }
                  }}
                  className={`w-full text-left px-6 py-4 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-3 ${location.pathname === item.path ? 'bg-white text-blue-700' : 'text-white hover:bg-blue-600'}`}
                >
                  {item.icon && <span>{item.icon}</span>}
                  {item.label}
                </button>
              ))}
            </div>
            <button onClick={() => { navigate('/'); setMobileNavOpen(false); }} className="m-4 bg-white text-blue-700 text-[10px] font-black uppercase px-6 py-3 rounded-lg">🏠 Ver Catálogo</button>
          </aside>
        </div>
      )}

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
          <Route path="/admin" element={<ProtectedRoute><AdminLayout><AdminDashboard /></AdminLayout></ProtectedRoute>} />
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
