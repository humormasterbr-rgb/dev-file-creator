
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { Menu, Store, Sun, Moon } from 'lucide-react';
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
import { AdminLoyalty } from './views/AdminLoyalty';
import { AdminFinance } from './views/AdminFinance';
import { AdminReviews } from './views/AdminReviews';
import { AdminTracking } from './views/AdminTracking';
import { OrderTracking } from './views/OrderTracking';
import { AdminSidebar, MobileSidebar } from './components/admin/AdminSidebar';


const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoggedIn } = useAppContext();
  return isLoggedIn ? <>{children}</> : <Navigate to="/admin/login" />;
};

const ROUTE_LABELS: Record<string, string> = {
  '/admin': 'Início',
  '/admin/orders': 'Pedidos',
  '/admin/products': 'Produtos',
  '/admin/categories': 'Categorias',
  '/admin/coupons': 'Cupons',
  '/admin/gallery': 'Banners',
  '/admin/settings': 'Configurações',
  '/admin/plan': 'Plano',
  '/admin/loyalty': 'Fidelidade',
  '/admin/finance': 'Financeiro',
  '/admin/reviews': 'Avaliações',
  '/admin/tracking': 'Rastreio',
};


const ThemeToggleButton: React.FC<{ theme: 'light' | 'dark'; onToggle: () => void }> = ({ theme, onToggle }) => (
  <button
    onClick={onToggle}
    aria-label="Alternar tema"
    title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
  >
    {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
    <span className="hidden sm:inline">{theme === 'dark' ? 'Claro' : 'Escuro'}</span>
  </button>
);

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { settings } = useAppContext();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    return (localStorage.getItem('admin-theme') as 'light' | 'dark') || 'light';
  });

  useEffect(() => {
    localStorage.setItem('admin-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'));

  const currentLabel = ROUTE_LABELS[location.pathname] || 'Admin';

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-gray-950 dark:text-gray-100 transition-colors">
        <AdminSidebar />
        <MobileSidebar open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

        <div className="lg:pl-[240px] flex flex-col min-h-screen">
          <header className="sticky top-0 z-30 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 h-14 flex items-center px-4 lg:px-6 gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 flex-1">
              <span className="text-gray-400 hidden sm:inline">Admin</span>
              <span className="text-gray-300 hidden sm:inline">/</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100 truncate">{currentLabel}</span>
            </div>
            <ThemeToggleButton theme={theme} onToggle={toggleTheme} />
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <Store className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ver loja</span>
            </button>
          </header>

          <main className="flex-1">{children}</main>
        </div>
      </div>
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
          <Route path="/admin/loyalty" element={<ProtectedRoute><AdminLayout><AdminLoyalty /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/finance" element={<ProtectedRoute><AdminLayout><AdminFinance /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/reviews" element={<ProtectedRoute><AdminLayout><AdminReviews /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/tracking" element={<ProtectedRoute><AdminLayout><AdminTracking /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/editor" element={<ProtectedRoute><VisualEditor /></ProtectedRoute>} />
          <Route path="/pedido/:id" element={<OrderTracking />} />
          <Route path="*" element={<Navigate to="/" />} />

        </Routes>
      </Router>
    </AppProvider>
  );
};

export default App;
