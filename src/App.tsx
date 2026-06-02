import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter as BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./store";

import Storefront from "./pages/Storefront";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import OrderTracking from "./pages/OrderTracking";

import { AdminLayout } from "./components/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import Products from "./pages/admin/Products";
import Categories from "./pages/admin/Categories";
import Orders from "./pages/admin/Orders";
import Coupons from "./pages/admin/Coupons";
import Reports from "./pages/admin/Reports";
import Banners from "./pages/admin/Banners";
import Finance from "./pages/admin/Finance";
import Settings from "./pages/admin/Settings";
import ShareStore from "./pages/admin/ShareStore";
import QRGenerator from "./pages/admin/QRGenerator";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AppProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Storefront />} />
            <Route path="/login" element={<Login />} />
            <Route path="/pedido/:id" element={<OrderTracking />} />

            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="products" element={<Products />} />
              <Route path="categories" element={<Categories />} />
              <Route path="orders" element={<Orders />} />
              <Route path="coupons" element={<Coupons />} />
              <Route path="reports" element={<Reports />} />
              <Route path="banners" element={<Banners />} />
              <Route path="finance" element={<Finance />} />
              <Route path="share" element={<ShareStore />} />
              <Route path="qrcode" element={<QRGenerator />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AppProvider>
  </QueryClientProvider>
);

export default App;
