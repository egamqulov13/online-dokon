import { useState, useEffect } from 'react';
import { 
  Sparkles, ShieldCheck, Truck, Warehouse, Heart, 
  ShoppingCart, Star, LogOut, ChevronRight, User, 
  MapPin, Clock, MessageSquare, AlertCircle, ShoppingBag, CheckCircle
} from 'lucide-react';
import { Product, Category, CartItem, User as UserType } from './types';
import { formatPrice } from './utils';

// Import modular components
import Header from './components/Header';
import HeroSlider from './components/HeroSlider';
import CategoryBar from './components/CategoryBar';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import CartModal from './components/CartModal';
import GoogleLoginMock from './components/GoogleLoginMock';
import UserProfile from './components/UserProfile';
import AdminPanel from './components/AdminPanel';
import SellerPanel from './components/SellerPanel';
import WarehousePanel from './components/WarehousePanel';

export default function App() {
  // Global States
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<UserType | null>(null);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // View/Filter States
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Navigation / Modal States
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<'marketplace' | 'admin' | 'seller' | 'warehouse'>('marketplace');

  // Success alert states
  const [showOrderSuccess, setShowOrderSuccess] = useState<any | null>(null);

  // Load favorites from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('favorites');
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (e) {
        setFavorites([]);
      }
    }
  }, []);

  // Fetch initial products and categories
  const fetchData = async () => {
    try {
      // 1. Fetch categories
      const catRes = await fetch('/api/categories');
      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData);
      }

      // 2. Fetch products (get active list for shoppers)
      const prodRes = await fetch('/api/products');
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData);
      }
    } catch (e) {
      console.error('Error fetching data:', e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Sync token validation & load user on boot or token changes
  const checkSession = async () => {
    if (!token) {
      setUser(null);
      setCartItems([]);
      return;
    }
    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('token', data.token);
        
        // Fetch cart items
        fetchCart(data.token);
      } else {
        // Token expired or invalid, logout
        handleLogout();
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    checkSession();
  }, [token]);

  // Fetch Cart Items
  const fetchCart = async (authToken: string) => {
    try {
      const res = await fetch('/api/cart', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCartItems(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLoginSuccess = (loggedInUser: UserType, userToken: string) => {
    setUser(loggedInUser);
    setToken(userToken);
    localStorage.setItem('token', userToken);
    setIsLoginOpen(false);
    fetchCart(userToken);

    // Auto navigate based on role to keep testing experience smooth
    if (loggedInUser.role === 'admin') {
      setActivePanel('admin');
    } else if (loggedInUser.role === 'seller') {
      setActivePanel('seller');
    } else if (loggedInUser.role === 'warehouse') {
      setActivePanel('warehouse');
    } else {
      setActivePanel('marketplace');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setCartItems([]);
    localStorage.removeItem('token');
    setActivePanel('marketplace');
    setIsProfileOpen(false);
  };

  // Add Item to Cart API Trigger
  const handleAddToCart = async (productId: string, quantity: number) => {
    if (!token) {
      setIsLoginOpen(true);
      return;
    }
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId, quantity })
      });
      if (res.ok) {
        fetchCart(token);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Update Cart Quantity
  const handleUpdateCartQty = async (itemId: string, newQty: number) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/cart/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ quantity: newQty })
      });
      if (res.ok) {
        fetchCart(token);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Remove Item from Cart
  const handleRemoveCartItem = async (itemId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/cart/${itemId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchCart(token);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Toggle favorite wishlist
  const handleToggleFavorite = (prodId: string) => {
    let updated;
    if (favorites.includes(prodId)) {
      updated = favorites.filter(id => id !== prodId);
    } else {
      updated = [...favorites, prodId];
    }
    setFavorites(updated);
    localStorage.setItem('favorites', JSON.stringify(updated));
  };

  // Filter products based on search and category selections
  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategoryId ? p.categoryId === selectedCategoryId : true;
    const matchesSearch = searchQuery 
      ? p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesCategory && matchesSearch;
  });

  // Calculate cart items total count
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans ${
      isDarkMode ? 'bg-brand-bg text-white' : 'bg-slate-50 text-slate-800'
    }`}>
      
      {/* 1. TOP HEADER BANNER */}
      <Header
        categories={categories}
        cartCount={cartCount}
        favoritesCount={favorites.length}
        user={user}
        onSearch={setSearchQuery}
        onSelectCategory={(catId) => {
          setSelectedCategoryId(catId);
          setActivePanel('marketplace');
          setIsProfileOpen(false);
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenProfile={() => {
          if (!token) {
            setIsLoginOpen(true);
          } else {
            setIsProfileOpen(true);
            setActivePanel('marketplace'); // close specialized panels
          }
        }}
        onOpenLogin={() => setIsLoginOpen(true)}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
        currentRole={user?.role || null}
      />

      {/* 2. ROLE TOGGLE RAIL (Shows to Admin, Seller and Warehouse keepers to switch views) */}
      {user && user.role !== 'customer' && (
        <div className={`border-b py-3 px-4 md:px-8 flex flex-wrap gap-2.5 items-center justify-between ${
          isDarkMode ? 'bg-brand-card border-brand-primary/20' : 'bg-blue-50 border-blue-100 text-blue-800'
        }`}>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-brand-gold animate-ping"></span>
            <p className="text-xs font-black uppercase tracking-widest text-brand-gold italic">Xodim Rejimlari o'tish darchasi:</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => { setActivePanel('marketplace'); setIsProfileOpen(false); }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all focus:outline-none ${
                activePanel === 'marketplace' && !isProfileOpen
                  ? 'bg-brand-primary text-white shadow-md'
                  : 'bg-slate-800/40 hover:bg-slate-800/80 text-slate-400'
              }`}
            >
              Do'kon Vitrinasi
            </button>

            {user.role === 'admin' && (
              <button
                onClick={() => { setActivePanel('admin'); setIsProfileOpen(false); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all focus:outline-none ${
                  activePanel === 'admin'
                    ? 'bg-brand-gold text-brand-bg shadow-md'
                    : 'bg-slate-800/40 hover:bg-slate-800/80 text-slate-400'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Admin Panel</span>
              </button>
            )}

            {(user.role === 'admin' || user.role === 'seller') && (
              <button
                onClick={() => { setActivePanel('seller'); setIsProfileOpen(false); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all focus:outline-none ${
                  activePanel === 'seller'
                    ? 'bg-brand-primary text-white shadow-md'
                    : 'bg-slate-800/40 hover:bg-slate-800/80 text-slate-400'
                }`}
              >
                <Truck className="h-4 w-4" />
                <span>Sotuvchi (Seller)</span>
              </button>
            )}

            {(user.role === 'admin' || user.role === 'warehouse') && (
              <button
                onClick={() => { setActivePanel('warehouse'); setIsProfileOpen(false); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all focus:outline-none ${
                  activePanel === 'warehouse'
                    ? 'bg-brand-gold text-brand-bg shadow-md'
                    : 'bg-slate-800/40 hover:bg-slate-800/80 text-slate-400'
                }`}
              >
                <Warehouse className="h-4 w-4" />
                <span>Omborchi (Warehouse)</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 3. MAIN WRAPPER CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-8 min-h-[60vh]">
        
        {/* VIEW 1: ACTIVE ADMIN PANEL */}
        {activePanel === 'admin' && user?.role === 'admin' && (
          <AdminPanel
            products={products}
            categories={categories}
            token={token}
            onRefreshData={fetchData}
            isDarkMode={isDarkMode}
          />
        )}

        {/* VIEW 2: ACTIVE SELLER PANEL */}
        {activePanel === 'seller' && (user?.role === 'admin' || user?.role === 'seller') && (
          <SellerPanel
            token={token}
            isDarkMode={isDarkMode}
          />
        )}

        {/* VIEW 3: ACTIVE WAREHOUSE PANEL */}
        {activePanel === 'warehouse' && (user?.role === 'admin' || user?.role === 'warehouse') && (
          <WarehousePanel
            products={products}
            token={token}
            onRefreshData={fetchData}
            isDarkMode={isDarkMode}
          />
        )}

        {/* VIEW 4: USER PRIVATE ACCOUNT (PROFILE) */}
        {isProfileOpen && user && activePanel === 'marketplace' && (
          <UserProfile
            user={user}
            token={token}
            products={products}
            favorites={favorites}
            onRemoveFavorite={handleToggleFavorite}
            onAddToCart={handleAddToCart}
            isDarkMode={isDarkMode}
          />
        )}

        {/* VIEW 5: DO'KON VITRINASI (MARKETPLACE - BOSH SAHIFA) */}
        {activePanel === 'marketplace' && !isProfileOpen && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Banner slide */}
            {!selectedCategoryId && !searchQuery && <HeroSlider />}

            {/* Category scroll bar filter */}
            <CategoryBar
              categories={categories}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={setSelectedCategoryId}
              isDarkMode={isDarkMode}
            />

            {/* Products grid */}
            <div className="space-y-4">
              <div className="flex justify-between items-baseline">
                <h3 className="text-base sm:text-lg font-display font-black uppercase tracking-wider italic text-brand-gold">
                  {selectedCategoryId 
                    ? `${categories.find(c => c.id === selectedCategoryId)?.name || 'Kategoriya'}`
                    : searchQuery
                    ? `Izlash natijalari: "${searchQuery}"`
                    : "Sizga tavsiya etamiz"
                  }
                </h3>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">{filteredProducts.length} ta mahsulot</span>
              </div>

              {filteredProducts.length === 0 ? (
                <div className={`p-12 text-center rounded-3xl border border-dashed border-brand-primary/10 ${
                  isDarkMode ? 'bg-brand-card/10' : 'bg-slate-100/40'
                }`}>
                  <span className="text-4xl mb-2 block">🔍</span>
                  <p className="text-sm font-black uppercase tracking-wider text-slate-400">Kecha topilmadi</p>
                  <p className="text-xs text-slate-500 mt-1 font-semibold">Ushbu so'rov yoki kategoriya bo'yicha mahsulotlar topilmadi.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-5">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isFavorite={favorites.includes(product.id)}
                      onToggleFavorite={() => handleToggleFavorite(product.id)}
                      onAddToCart={() => handleAddToCart(product.id, 1)}
                      onViewDetail={() => setSelectedProduct(product)}
                      isDarkMode={isDarkMode}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </main>

      {/* ========================================== */}
      {/* GLOBAL MODALS */}
      {/* ========================================== */}

      {/* A. PRODUCT DETAIL MODAL */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          user={user}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={(qty) => handleAddToCart(selectedProduct.id, qty)}
          isDarkMode={isDarkMode}
          token={token}
        />
      )}

      {/* B. SHOPPING CART SIDEBAR MODAL */}
      {isCartOpen && (
        <CartModal
          cartItems={cartItems}
          products={products}
          onClose={() => setIsCartOpen(false)}
          onUpdateQty={handleUpdateCartQty}
          onRemoveItem={handleRemoveCartItem}
          onCheckoutSuccess={(order) => {
            setIsCartOpen(false);
            setShowOrderSuccess(order);
            fetchCart(token || '');
            fetchData(); // reload stocks
          }}
          isDarkMode={isDarkMode}
          token={token}
        />
      )}

      {/* C. GOOGLE OAUTH SIMULATOR MODAL */}
      {isLoginOpen && (
        <GoogleLoginMock
          onLoginSuccess={handleLoginSuccess}
          onClose={() => setIsLoginOpen(false)}
        />
      )}

      {/* D. ORDER SUCCESS CONFIRMATION POPUP */}
      {showOrderSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className={`w-full max-w-sm rounded-3xl p-6 text-center border shadow-2xl transition-all ${
            isDarkMode ? 'bg-brand-bg border-emerald-500/30' : 'bg-white border-slate-200'
          }`}>
            <div className="h-14 w-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4 text-emerald-400">
              <CheckCircle className="h-8 w-8" />
            </div>
            
            <h3 className="text-lg font-black text-emerald-400 uppercase tracking-wide">Yangi Buyurtma Yaratildi!</h3>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed font-semibold">
              Buyurtmangiz muvaffaqiyatli qabul qilindi. Buyurtma ID manzili: <span className="text-brand-gold font-extrabold">{showOrderSuccess.id}</span>.
            </p>
            <p className="text-[11px] text-slate-400 mt-1 font-semibold">
              Hozirda buyurtma yig'ilishi uchun omborga yuborildi. Statuslarni "Shaxsiy kabinet" darchasida kuzatishingiz mumkin.
            </p>

            <button
              onClick={() => {
                setShowOrderSuccess(null);
                setIsProfileOpen(true); // open shaxsiy kabinet order logs
              }}
              className="w-full mt-5 rounded-xl bg-brand-primary hover:bg-brand-gold text-white hover:text-brand-bg font-black py-3 text-xs uppercase tracking-widest shadow-md focus:outline-none italic"
            >
              Kuzatish bo'limiga o'tish
            </button>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className={`border-t py-8 text-center text-xs mt-12 transition-colors ${
        isDarkMode ? 'bg-brand-card/40 border-brand-primary/10 text-slate-500' : 'bg-white border-slate-100 text-slate-400'
      }`}>
        <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-3">
          <div className="flex justify-center items-center gap-1.5 font-bold">
            <Sparkles className="h-4 w-4 text-brand-gold" />
            <span className="bg-gradient-to-r from-blue-400 to-brand-gold bg-clip-text text-transparent uppercase tracking-[0.2em] font-black">Premium Online Marketplace</span>
          </div>
          <p className="font-semibold text-[11px] uppercase tracking-wider text-slate-500">© 2026 Premium Market. Butun O'zbekiston bo'ylab 1 kunda yetkazib beramiz.</p>
        </div>
      </footer>

    </div>
  );
}
