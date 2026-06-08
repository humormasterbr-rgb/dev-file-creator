import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAppContext } from '@/store';
import { AdminSidebar } from './AdminSidebar';
import { useTheme } from '@/contexts/ThemeContext';

export const AdminLayout: React.FC = () => {
  const { isAuthenticated } = useAppContext();
  const { theme } = useTheme();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-100 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors">
        <AdminSidebar />
        <main className="ml-64 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
