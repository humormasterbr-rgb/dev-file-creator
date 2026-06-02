import React, { useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Store } from 'lucide-react';
import { useAppContext } from '@/store';
import { AdminSidebar, MobileSidebar, menuItems } from './AdminSidebar';

export const AdminLayout: React.FC = () => {
  const { isAuthenticated } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const current = menuItems.find(m => (m.end ? location.pathname === m.path : location.pathname.startsWith(m.path)));
  const currentLabel = current?.label || 'Admin';

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <AdminSidebar />
      <MobileSidebar open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="lg:pl-[240px] flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100 h-14 flex items-center px-4 lg:px-6 gap-3">
          <button
            onClick={() => setMobileNavOpen(true)}
            className="lg:hidden p-2 -ml-2 text-gray-700 rounded-lg hover:bg-gray-100"
            aria-label="Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-sm min-w-0 flex-1">
            <span className="text-gray-400 hidden sm:inline">Admin</span>
            <span className="text-gray-300 hidden sm:inline">/</span>
            <span className="font-semibold text-gray-900 truncate">{currentLabel}</span>
          </div>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-700 border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <Store className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ver loja</span>
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
