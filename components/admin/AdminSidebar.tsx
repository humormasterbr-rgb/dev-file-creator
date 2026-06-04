import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  FolderOpen,
  Package,
  Palette,
  Ticket,
  Image as ImageIcon,
  Settings,
  Store,
  LogOut,
  X,
  Award,
  DollarSign,
  MessageSquare,
  Link2,
} from 'lucide-react';
import { useAppContext } from '../../store';

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

const navItems: NavItem[] = [
  { label: 'Início', path: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Pedidos', path: '/admin/orders', icon: ShoppingBag },
  { label: 'Rastreio', path: '/admin/tracking', icon: Link2 },
  { label: 'Produtos', path: '/admin/products', icon: Package },
  { label: 'Categorias', path: '/admin/categories', icon: FolderOpen },
  { label: 'Editor visual', path: '/admin/editor', icon: Palette },
  { label: 'Cupons', path: '/admin/coupons', icon: Ticket },
  { label: 'Banners', path: '/admin/gallery', icon: ImageIcon },
  { label: 'Fidelidade', path: '/admin/loyalty', icon: Award },
  { label: 'Avaliações', path: '/admin/reviews', icon: MessageSquare },
  { label: 'Financeiro', path: '/admin/finance', icon: DollarSign },
  { label: 'Configurações', path: '/admin/settings', icon: Settings },
];


interface SidebarContentProps {
  onNavigate?: () => void;
}

const SidebarContent: React.FC<SidebarContentProps> = ({ onNavigate }) => {
  const { settings, logout } = useAppContext();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onNavigate?.();
    navigate('/admin/login');
  };

  return (
    <div className="h-full flex flex-col bg-white border-r border-gray-100">
      <div className="px-5 py-5 border-b border-gray-100 flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
          style={{ backgroundColor: settings.primaryColor || '#1D4ED8' }}
        >
          {settings.logoUrl ? (
            <img src={settings.logoUrl} alt="" className="w-7 h-7 object-contain brightness-0 invert" />
          ) : (
            <Store className="w-5 h-5 text-white" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-gray-900 truncate">{settings.name}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Admin Panel</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`
            }
          >
            <item.icon className="w-[18px] h-[18px] shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-gray-100 space-y-0.5">
        <NavLink
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
        >
          <Store className="w-[18px] h-[18px]" />
          <span>Ver loja</span>
        </NavLink>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-[18px] h-[18px]" />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );
};

export const AdminSidebar: React.FC = () => (
  <aside className="hidden lg:block fixed left-0 top-0 h-screen w-[240px] z-40">
    <SidebarContent />
  </aside>
);

interface MobileSidebarProps {
  open: boolean;
  onClose: () => void;
}

export const MobileSidebar: React.FC<MobileSidebarProps> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <div className="lg:hidden fixed inset-0 z-[80] animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="absolute left-0 top-0 h-full w-[80%] max-w-xs animate-in slide-in-from-left duration-300">
        <div className="relative h-full">
          <button
            onClick={onClose}
            className="absolute top-4 right-3 w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 z-10"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
          <SidebarContent onNavigate={onClose} />
        </div>
      </div>
    </div>
  );
};
