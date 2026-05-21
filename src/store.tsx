import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, Category, CartItem, Order, Coupon, GalleryImage, StoreSettings, AppState, SelectedOption } from './types';
import { defaultWeekSchedule } from './lib/schedule';

const defaultSettings: StoreSettings = {
  name: 'Loja Zap',
  description: 'Sua loja virtual com pedidos via WhatsApp',
  logoUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=store',
  bannerUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200',
  primaryColor: '#dc2626',
  secondaryColor: '#1f2937',
  whatsappNumber: '5511999999999',
  address: 'Rua Exemplo, 123 - Centro',
  openingHours: 'Seg-Sex: 9h-18h | Sáb: 9h-13h',
  deliveryFee: 5.00,
  minOrder: 20.00,
  isOpen: true,
  schedule: defaultWeekSchedule,
  schedulingEnabled: true,
  minLeadMinutes: 30,
  slotIntervalMinutes: 30,
};

const defaultCategories: Category[] = [
  { id: '1', name: 'Destaques', icon: '⭐', order: 0 },
  { id: '2', name: 'Lanches', icon: '🍔', order: 1 },
  { id: '3', name: 'Bebidas', icon: '🥤', order: 2 },
  { id: '4', name: 'Sobremesas', icon: '🍰', order: 3 },
];

const defaultProducts: Product[] = [
  {
    id: '1',
    name: 'X-Burger Especial',
    description: 'Pão, hambúrguer 180g, queijo, alface, tomate e molho especial',
    price: 25.90,
    originalPrice: 32.90,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
    categoryId: '2',
    isAvailable: true,
    isFeatured: true,
    createdAt: new Date(),
  },
  {
    id: '2',
    name: 'Refrigerante 350ml',
    description: 'Coca-Cola, Guaraná ou Fanta',
    price: 6.00,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400',
    categoryId: '3',
    isAvailable: true,
    isFeatured: false,
    createdAt: new Date(),
  },
  {
    id: '3',
    name: 'Brownie com Sorvete',
    description: 'Brownie de chocolate com sorvete de creme e calda',
    price: 18.90,
    image: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=400',
    categoryId: '4',
    isAvailable: true,
    isFeatured: true,
    createdAt: new Date(),
  },
];

interface AppContextType extends AppState {
  // Auth
  login: (user: string, pass: string) => boolean;
  logout: () => void;
  
  // Products
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  
  // Categories
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  
  // Cart
  addToCart: (product: Product, quantity?: number, notes?: string, selectedOptions?: SelectedOption[]) => void;
  updateCartItem: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  
  // Orders
  createOrder: (customerName: string, customerPhone: string, customerAddress?: string, notes?: string, fulfillment?: { fulfillmentType?: 'now' | 'scheduled'; scheduledFor?: string }) => Order;
  updateOrderStatus: (id: string, status: Order['status']) => void;
  
  // Coupons
  addCoupon: (coupon: Omit<Coupon, 'id'>) => void;
  updateCoupon: (id: string, coupon: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;
  applyCoupon: (code: string, total: number) => { valid: boolean; discount: number; message: string };
  
  // Gallery
  addGalleryImage: (image: Omit<GalleryImage, 'id'>) => void;
  deleteGalleryImage: (id: string) => void;
  
  // Settings
  updateSettings: (settings: Partial<StoreSettings>) => void;
  
  // WhatsApp
  sendWhatsAppOrder: (order: Order) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'loja-zap-data';
const AUTH_KEY = 'loja-zap-auth';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(defaultProducts);
  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      const data = JSON.parse(savedData);
      if (data.products) setProducts(data.products);
      if (data.categories) setCategories(data.categories);
      if (data.orders) setOrders(data.orders);
      if (data.coupons) setCoupons(data.coupons);
      if (data.gallery) setGallery(data.gallery);
      if (data.settings) setSettings({ ...defaultSettings, ...data.settings });
    }
    
    const auth = localStorage.getItem(AUTH_KEY);
    if (auth === 'true') setIsAuthenticated(true);
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      products, categories, orders, coupons, gallery, settings
    }));
  }, [products, categories, orders, coupons, gallery, settings]);

  const generateId = () => Math.random().toString(36).substr(2, 9);

  // Auth
  const login = (user: string, pass: string): boolean => {
    if (user === 'admin' && pass === 'admin') {
      setIsAuthenticated(true);
      localStorage.setItem(AUTH_KEY, 'true');
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem(AUTH_KEY);
  };

  // Products
  const addProduct = (product: Omit<Product, 'id' | 'createdAt'>) => {
    setProducts(prev => [...prev, { ...product, id: generateId(), createdAt: new Date() }]);
  };

  const updateProduct = (id: string, product: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...product } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  // Categories
  const addCategory = (category: Omit<Category, 'id'>) => {
    setCategories(prev => [...prev, { ...category, id: generateId() }]);
  };

  const updateCategory = (id: string, category: Partial<Category>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...category } : c));
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  // Cart
  const optionsKey = (opts?: SelectedOption[]) =>
    (opts || []).map(o => o.optionId).sort().join('|');

  const addToCart = (product: Product, quantity = 1, notes?: string, selectedOptions?: SelectedOption[]) => {
    const extras = (selectedOptions || []).reduce((s, o) => s + o.priceDelta, 0);
    const unitPrice = product.price + extras;
    const key = optionsKey(selectedOptions);
    setCart(prev => {
      const existing = prev.find(item =>
        item.product.id === product.id && optionsKey(item.selectedOptions) === key
      );
      if (existing) {
        return prev.map(item =>
          item.id === existing.id
            ? { ...item, quantity: item.quantity + quantity, notes: notes || item.notes }
            : item
        );
      }
      return [...prev, {
        id: generateId(),
        product,
        quantity,
        notes,
        selectedOptions,
        unitPrice,
      }];
    });
  };

  const updateCartItem = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart(prev => prev.map(item =>
      item.id === cartItemId ? { ...item, quantity } : item
    ));
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prev => prev.filter(item => item.id !== cartItemId));
  };

  const clearCart = () => setCart([]);

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.unitPrice * item.quantity), 0);
  };

  // Orders
  const createOrder = (
    customerName: string,
    customerPhone: string,
    customerAddress?: string,
    notes?: string,
    fulfillment?: { fulfillmentType?: 'now' | 'scheduled'; scheduledFor?: string },
  ): Order => {
    const order: Order = {
      id: generateId(),
      items: [...cart],
      customerName,
      customerPhone,
      customerAddress,
      total: getCartTotal() + settings.deliveryFee,
      status: 'pending',
      createdAt: new Date(),
      notes,
      fulfillmentType: fulfillment?.fulfillmentType,
      scheduledFor: fulfillment?.scheduledFor,
    };
    setOrders(prev => [order, ...prev]);
    clearCart();
    return order;
  };

  const updateOrderStatus = (id: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
  };

  // Coupons
  const addCoupon = (coupon: Omit<Coupon, 'id'>) => {
    setCoupons(prev => [...prev, { ...coupon, id: generateId() }]);
  };

  const updateCoupon = (id: string, coupon: Partial<Coupon>) => {
    setCoupons(prev => prev.map(c => c.id === id ? { ...c, ...coupon } : c));
  };

  const deleteCoupon = (id: string) => {
    setCoupons(prev => prev.filter(c => c.id !== id));
  };

  const applyCoupon = (code: string, total: number) => {
    const coupon = coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.isActive);
    if (!coupon) return { valid: false, discount: 0, message: 'Cupom inválido' };
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return { valid: false, discount: 0, message: 'Cupom expirado' };
    }
    if (coupon.minOrder && total < coupon.minOrder) {
      return { valid: false, discount: 0, message: `Pedido mínimo: R$ ${coupon.minOrder.toFixed(2)}` };
    }
    const discount = coupon.type === 'percentage' ? (total * coupon.discount / 100) : coupon.discount;
    return { valid: true, discount, message: 'Cupom aplicado!' };
  };

  // Gallery
  const addGalleryImage = (image: Omit<GalleryImage, 'id'>) => {
    setGallery(prev => [...prev, { ...image, id: generateId() }]);
  };

  const deleteGalleryImage = (id: string) => {
    setGallery(prev => prev.filter(g => g.id !== id));
  };

  // Settings
  const updateSettings = (newSettings: Partial<StoreSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  // WhatsApp
  const sendWhatsAppOrder = (order: Order) => {
    const items = order.items.map(item => {
      const opts = (item.selectedOptions || []).map(o =>
        `   ◦ ${o.groupName}: ${o.optionName}${o.priceDelta ? ` (+R$ ${o.priceDelta.toFixed(2)})` : ''}`
      ).join('\n');
      return `• ${item.quantity}x ${item.product.name} - R$ ${(item.unitPrice * item.quantity).toFixed(2)}` +
        (opts ? `\n${opts}` : '') +
        (item.notes ? `\n   📝 ${item.notes}` : '');
    }).join('\n');

    let whenLine = '';
    if (order.fulfillmentType === 'scheduled' && order.scheduledFor) {
      const d = new Date(order.scheduledFor);
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const mi = String(d.getMinutes()).padStart(2, '0');
      whenLine = `⏰ *Agendado:* ${dd}/${mm} às ${hh}:${mi}\n`;
    } else if (order.fulfillmentType === 'now') {
      whenLine = `⚡ *Entrega:* O quanto antes\n`;
    }

    const message = `🛒 *NOVO PEDIDO - ${settings.name}*\n\n` +
      `👤 *Cliente:* ${order.customerName}\n` +
      `📱 *Telefone:* ${order.customerPhone}\n` +
      (order.customerAddress ? `📍 *Endereço:* ${order.customerAddress}\n` : '') +
      whenLine +
      `\n📦 *Itens:*\n${items}\n\n` +
      `🚚 *Taxa de entrega:* R$ ${settings.deliveryFee.toFixed(2)}\n` +
      `💰 *TOTAL:* R$ ${order.total.toFixed(2)}\n` +
      (order.notes ? `\n📝 *Observações:* ${order.notes}` : '');

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodedMessage}`, '_blank');
  };

  return (
    <AppContext.Provider value={{
      products, categories, cart, orders, coupons, gallery, settings, isAuthenticated,
      login, logout,
      addProduct, updateProduct, deleteProduct,
      addCategory, updateCategory, deleteCategory,
      addToCart, updateCartItem, removeFromCart, clearCart, getCartTotal,
      createOrder, updateOrderStatus,
      addCoupon, updateCoupon, deleteCoupon, applyCoupon,
      addGalleryImage, deleteGalleryImage,
      updateSettings, sendWhatsAppOrder,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};
