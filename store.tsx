
import React, { createContext, useContext, useState, useEffect } from 'react';
import { StoreSettings, Product, Order, OrderStatus, INITIAL_HOURS, Category, Coupon, CartItem, Banner, Review, CustomerPoints } from './types';

interface AppContextType {
  settings: StoreSettings;
  products: Product[];
  categories: Category[];
  orders: Order[];
  coupons: Coupon[];
  cart: CartItem[];
  reviews: Review[];
  customerPoints: CustomerPoints[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (index: number) => void;
  updateCartQty: (index: number, delta: number) => void;
  clearCart: () => void;
  saveProduct: (product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  saveCategory: (category: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  saveCoupon: (coupon: Partial<Coupon>) => Promise<void>;
  deleteCoupon: (id: string) => Promise<void>;
  saveSettings: (newSettings: StoreSettings) => Promise<void>;
  createOrder: (order: Partial<Order>) => Promise<void>;
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  updateOrderPayment: (id: string, status: 'pending' | 'paid') => Promise<void>;
  clearOrders: () => Promise<void>;
  addReview: (review: Omit<Review, 'id' | 'createdAt'>) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;
  getProductRating: (productId: string) => { avg: number; count: number };
  adjustCustomerPoints: (phone: string, delta: number, name?: string) => void;
  isLoggedIn: boolean;
  login: (u: string, p: string) => boolean;
  logout: () => void;
}


const AppContext = createContext<AppContextType | undefined>(undefined);

// Categorias com imagens 100% funcionais (IDs estáveis do Unsplash)
const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat_1', store_id: '1', name: 'Hambúrgueres', order_index: 1, active: true, icon: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&h=300&q=80' },
  { id: 'cat_2', store_id: '1', name: 'Acompanhamentos', order_index: 2, active: true, icon: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=300&h=300&q=80' },
  { id: 'cat_3', store_id: '1', name: 'Bebidas', order_index: 3, active: true, icon: 'https://images.unsplash.com/photo-1622483767028-3f66f344507c?auto=format&fit=crop&w=300&h=300&q=80' },
  { id: 'cat_4', store_id: '1', name: 'Sobremesas', order_index: 4, active: true, icon: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=300&h=300&q=80' },
  { id: 'cat_5', store_id: '1', name: 'Combos', order_index: 5, active: true, icon: 'https://images.unsplash.com/photo-1521305916504-4a1121188589?auto=format&fit=crop&w=300&h=300&q=80' },
];

// Banners com imagens 100% funcionais
const INITIAL_BANNERS: Banner[] = [
  {
    id: 'b1',
    imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1920&h=600&q=80',
    active: true
  },
  {
    id: 'b2',
    imageUrl: 'https://images.unsplash.com/photo-1514327605112-b887c0e61c0a?auto=format&fit=crop&w=1920&h=600&q=80',
    active: true
  },
  {
    id: 'b3',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1920&h=600&q=80',
    active: true
  }
];

// Produtos com imagens 100% funcionais
const INITIAL_PRODUCTS: Product[] = [
  { 
    id: 'p1', store_id: '1', category: 'Hambúrgueres', name: 'Classic Burger', 
    description: 'Pão brioche selado na manteiga, blend bovino 160g suculento, fatias de queijo cheddar derretido e nossa exclusiva maionese artesanal da casa.', 
    price: 28.90, 
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80', 
    galleryUrls: [
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512152272829-e3139592d56f?auto=format&fit=crop&w=800&q=80'
    ],
    active: true, modifiers: [], ref: 'BRG-01', onOffer: true, promotionPrice: 24.90
  },
  { 
    id: 'p2', store_id: '1', category: 'Acompanhamentos', name: 'Batata Rústica XL', 
    description: 'Porção generosa de batatas rústicas cortadas à mão, temperadas com alecrim fresco e sal grosso, acompanhadas de molho barbecue.', 
    price: 18.90, 
    imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80', 
    active: true, modifiers: [], ref: 'SD-01' 
  },
  { 
    id: 'p3', store_id: '1', category: 'Bebidas', name: 'Soda Italiana Blue', 
    description: 'Refrescante soda italiana sabor blueberry com gelo e fatias de limão siciliano.', 
    price: 12.50, 
    imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80', 
    active: true, modifiers: [], ref: 'DRK-01' 
  },
  { 
    id: 'p4', store_id: '1', category: 'Sobremesas', name: 'Double Choco Donut', 
    description: 'Donut artesanal recheado com creme de avelã e cobertura de chocolate belga.', 
    price: 14.00, 
    imageUrl: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80', 
    active: true, modifiers: [], ref: 'SW-01' 
  },
];

const INITIAL_SETTINGS: StoreSettings = {
  id: '1', name: 'Burger Lab', description: 'Experiência gastronômica em cada mordida!', segment: 'Alimentação', subdomain: 'burgerlab',
  whatsapp: '5581920011857', primaryColor: '#0012d5', secondaryColor: '#F3F4F6', backgroundColor: '#FFFFFF', textColor: '#111827',
  fontFamily: 'Inter', buttonRadius: 12, cardRadius: 24, showCategoryIcons: true,
  logoUrl: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=200&h=200&q=80', 
  coverImageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&h=480&q=80',
  qrCodeUrl: '',
  banners: INITIAL_BANNERS, 
  welcomeMessage: 'Olá! Bem-vindo ao Burger Lab. O que vamos pedir hoje?', 
  minOrderValue: 20, businessHours: INITIAL_HOURS, layoutType: 'grid',
  address: 'Av. Paulista', zipCode: '01310-100', number: '1000', neighborhood: 'Bela Vista',
  complement: 'Térreo', landmark: 'Próximo ao MASP', state: 'São Paulo', city: 'São Paulo',
  showAddressOnFooter: true,
  instagramUrl: 'https://instagram.com', facebookUrl: 'https://facebook.com', youtubeUrl: '',
  contactEmail: 'fome@burgerlab.com',
  acceptCash: true, acceptDebit: true, debitFlags: 'Visa, Mastercard, Elo',
  acceptCredit: true, creditFlags: 'Visa, Mastercard, Elo',
  acceptPix: true, pixKey: 'fome@burgerlab.com', pixType: 'Email',
  acceptTicket: false, acceptOtherPayment: false,
  deliveryMode: 'daily', allowsDelivery: true, allowsPickup: true, allowsOtherDelivery: false,
  adminFullName: 'Chef Burger', adminBirthDate: '1985-05-20', adminDocType: 'CPF', adminDocNumber: '111.222.333-44',
  loyaltyEnabled: true, pointsPerReal: 1, pointValue: 0.1
};


const getLocal = (key: string, defaultValue: any) => {
  const saved = localStorage.getItem(key);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      return defaultValue;
    }
  }
  return defaultValue;
};

const setLocal = (key: string, value: any) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('zap_admin_auth') === 'true');
  const [settings, setSettings] = useState<StoreSettings>(() => getLocal('zap_settings', INITIAL_SETTINGS));
  const [products, setProducts] = useState<Product[]>(() => getLocal('zap_products', INITIAL_PRODUCTS));
  const [categories, setCategories] = useState<Category[]>(() => getLocal('zap_categories', INITIAL_CATEGORIES));
  const [orders, setOrders] = useState<Order[]>(() => getLocal('zap_orders', []));
  const [coupons, setCoupons] = useState<Coupon[]>(() => getLocal('zap_coupons', []));
  const [reviews, setReviews] = useState<Review[]>(() => getLocal('zap_reviews', []));
  const [customerPoints, setCustomerPoints] = useState<CustomerPoints[]>(() => getLocal('zap_points', []));

  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => { setLocal('zap_settings', settings); }, [settings]);
  useEffect(() => { setLocal('zap_products', products); }, [products]);
  useEffect(() => { setLocal('zap_categories', categories); }, [categories]);
  useEffect(() => { setLocal('zap_orders', orders); }, [orders]);
  useEffect(() => { setLocal('zap_coupons', coupons); }, [coupons]);
  useEffect(() => { setLocal('zap_reviews', reviews); }, [reviews]);
  useEffect(() => { setLocal('zap_points', customerPoints); }, [customerPoints]);


  const login = (u: string, p: string) => {
    if (u === 'admin' && p === '123') {
      setIsLoggedIn(true);
      localStorage.setItem('zap_admin_auth', 'true');
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('zap_admin_auth');
  };

  const addToCart = (item: CartItem) => {
    setCart(prev => [...prev, item]);
  };

  const removeFromCart = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const updateCartQty = (index: number, delta: number) => {
    setCart(prev => prev.map((item, i) => i === index ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
  };

  const clearCart = () => setCart([]);

  const saveSettings = async (s: StoreSettings) => { setSettings(s); };

  const saveProduct = async (p: Partial<Product>) => {
    setProducts(prev => {
      const exists = prev.find(item => item.id === p.id);
      if (exists) return prev.map(item => item.id === p.id ? { ...item, ...p } : item);
      return [...prev, { ...p, id: p.id || Date.now().toString() } as Product];
    });
  };

  const deleteProduct = async (id: string) => setProducts(prev => prev.filter(p => p.id !== id));

  const saveCategory = async (c: Partial<Category>) => {
    setCategories(prev => {
      const exists = prev.find(item => item.id === c.id);
      if (exists) return prev.map(item => item.id === c.id ? { ...item, ...c } : item);
      return [...prev, { ...c, id: c.id || Date.now().toString() } as Category];
    });
  };

  const deleteCategory = async (id: string) => setCategories(prev => prev.filter(c => c.id !== id));

  const saveCoupon = async (c: Partial<Coupon>) => {
    setCoupons(prev => {
      const exists = prev.find(item => item.id === c.id);
      if (exists) return prev.map(item => item.id === c.id ? { ...item, ...c } : item);
      return [...prev, { ...c, id: c.id || Date.now().toString() } as Coupon];
    });
  };

  const deleteCoupon = async (id: string) => setCoupons(prev => prev.filter(c => c.id !== id));

  const adjustCustomerPoints = (phone: string, delta: number, name?: string) => {
    setCustomerPoints(prev => {
      const idx = prev.findIndex(c => c.phone === phone);
      if (idx === -1) {
        return [...prev, { phone, name, points: Math.max(0, delta), totalSpent: 0, ordersCount: 0 }];
      }
      return prev.map((c, i) => i === idx ? { ...c, name: name || c.name, points: Math.max(0, c.points + delta) } : c);
    });
  };

  const createOrder = async (order: Partial<Order>) => {
    const pointsPerReal = settings.pointsPerReal ?? 1;
    const earned = settings.loyaltyEnabled ? Math.floor((order.finalValue || 0) * pointsPerReal) : 0;
    const newOrder = {
      ...order,
      id: order.id || `PED-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: OrderStatus.NOVO,
      paymentStatus: order.paymentStatus || 'pending',
      pointsEarned: order.pointsEarned ?? earned,
    } as Order;
    setOrders(prev => [newOrder, ...prev]);

    if (newOrder.customerPhone) {
      setCustomerPoints(prev => {
        const idx = prev.findIndex(c => c.phone === newOrder.customerPhone);
        if (idx === -1) {
          return [...prev, {
            phone: newOrder.customerPhone!,
            name: newOrder.customerName,
            points: earned,
            totalSpent: newOrder.finalValue,
            ordersCount: 1,
          }];
        }
        return prev.map((c, i) => i === idx ? {
          ...c,
          name: newOrder.customerName,
          points: c.points + earned - (newOrder.pointsRedeemed || 0),
          totalSpent: c.totalSpent + newOrder.finalValue,
          ordersCount: c.ordersCount + 1,
        } : c);
      });
    }
  };

  const updateOrderStatus = async (id: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
  };

  const updateOrderPayment = async (id: string, paymentStatus: 'pending' | 'paid') => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, paymentStatus } : o));
  };

  const clearOrders = async () => {
    if (window.confirm('Deseja apagar o histórico?')) setOrders([]);
  };

  const addReview = async (review: Omit<Review, 'id' | 'createdAt'>) => {
    setReviews(prev => [{
      ...review,
      id: `rev_${Date.now()}`,
      createdAt: new Date().toISOString(),
    }, ...prev]);
  };

  const deleteReview = async (id: string) => {
    setReviews(prev => prev.filter(r => r.id !== id));
  };

  const getProductRating = (productId: string) => {
    const list = reviews.filter(r => r.productId === productId);
    if (list.length === 0) return { avg: 0, count: 0 };
    const avg = list.reduce((s, r) => s + r.rating, 0) / list.length;
    return { avg, count: list.length };
  };

  return (
    <AppContext.Provider value={{
      settings, products, categories, orders, coupons, cart, reviews, customerPoints,
      addToCart, removeFromCart, updateCartQty, clearCart,
      saveCoupon, deleteCoupon, saveCategory, deleteCategory, saveProduct, deleteProduct, saveSettings,
      createOrder, updateOrderStatus, updateOrderPayment, clearOrders,
      addReview, deleteReview, getProductRating, adjustCustomerPoints,
      isLoggedIn, login, logout
    }}>
      {children}
    </AppContext.Provider>
  );

};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext missing');
  return context;
};
