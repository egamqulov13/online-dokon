import { useState, useEffect } from 'react';
import { Search, ShoppingCart, Heart, User, LogOut, Menu, Grid, Sun, Moon, Sparkles, Shield, UserCheck, Warehouse } from 'lucide-react';
import { Category, User as UserType } from '../types';

interface HeaderProps {
  categories: Category[];
  cartCount: number;
  favoritesCount: number;
  user: UserType | null;
  onSearch: (term: string) => void;
  onSelectCategory: (catId: string | null) => void;
  onOpenCart: () => void;
  onOpenProfile: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  currentRole: string | null;
}

export default function Header({
  categories,
  cartCount,
  favoritesCount,
  user,
  onSearch,
  onSelectCategory,
  onOpenCart,
  onOpenProfile,
  onOpenLogin,
  onLogout,
  isDarkMode,
  onToggleTheme,
  currentRole
}: HeaderProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      onSearch(searchTerm);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleCategoryClick = (catId: string | null) => {
    onSelectCategory(catId);
    setIsMegaMenuOpen(false);
  };

  return (
    <header className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-brand-card border-brand-primary/20 text-white shadow-lg' 
        : 'bg-white border-slate-200 text-slate-800 shadow-sm'
    }`}>
      {/* Upper bar: Small welcome info, active role visual, light/dark switch */}
      <div className={`border-b text-xs py-1.5 px-4 md:px-8 flex justify-between items-center ${
        isDarkMode ? 'bg-brand-bg/60 border-brand-primary/10' : 'bg-slate-50 border-slate-100 text-slate-500'
      }`}>
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Uzbekistan bo'ylab bepul va tezkor yetkazib berish (1 kun)</span>
        </div>

        <div className="flex items-center gap-4">
          {user && (
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-opacity-10 text-[11px] font-bold uppercase tracking-wider border-brand-gold/30 text-brand-gold bg-brand-gold">
              <UserCheck className="h-3.5 w-3.5" />
              Roli: {user.role === 'admin' ? 'Admin' : user.role === 'seller' ? 'Sotuvchi' : user.role === 'warehouse' ? 'Omborchi' : 'Xaridor'}
            </div>
          )}

          <button
            onClick={onToggleTheme}
            className={`p-1 rounded-full border transition-all ${
              isDarkMode 
                ? 'border-brand-primary/40 hover:bg-brand-primary/20 text-brand-gold' 
                : 'border-slate-200 hover:bg-slate-100 text-slate-600'
            }`}
            title={isDarkMode ? "Yorug' rejimga o'tish" : "Tungi rejimga o'tish"}
          >
            {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Main header block */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-4">
        
        {/* LOGO */}
        <button 
          onClick={() => handleCategoryClick(null)}
          className="flex items-center gap-3 shrink-0 group focus:outline-none text-left"
        >
          <div className="w-10 h-10 bg-brand-primary rounded-lg flex items-center justify-center italic text-white text-3xl font-black shadow-md transition-transform group-hover:scale-105">
            M
          </div>
          <div className="text-left">
            <span className="block text-2xl font-black tracking-tighter text-brand-gold italic leading-none">
              MARKET
            </span>
            <span className={`block text-[10px] uppercase font-bold tracking-widest leading-none ${
              isDarkMode ? 'text-blue-300' : 'text-slate-500'
            }`}>
              PREMIUM PLATFORMA
            </span>
          </div>
        </button>

        {/* Mega Menu Toggle */}
        <div className="relative">
          <button
            onClick={() => setIsMegaMenuOpen(!isMegaMenuOpen)}
            className="flex items-center gap-2 px-4 py-2 bg-brand-primary rounded-xl font-bold text-sm hover:bg-blue-600 text-white transition-colors focus:outline-none shadow-md"
          >
            <Grid className="h-4 w-4" />
            <span className="hidden sm:inline">Katalog</span>
          </button>

          {/* Mega Menu Dropdown */}
          {isMegaMenuOpen && (
            <div className={`absolute left-0 mt-3 w-80 rounded-2xl border p-4 shadow-2xl z-50 animate-in fade-in slide-in-from-top-3 duration-200 ${
              isDarkMode 
                ? 'bg-brand-card border-brand-primary/30 text-white' 
                : 'bg-white border-slate-200 text-slate-800'
            }`}>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-brand-primary/20">
                <span className="font-bold text-sm tracking-wider uppercase text-brand-gold">Barcha kategoriyalar</span>
                <button 
                  onClick={() => handleCategoryClick(null)} 
                  className="text-xs hover:underline text-brand-gold font-bold"
                >
                  Barchasi
                </button>
              </div>
              <div className="space-y-1">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryClick(cat.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all text-left ${
                      isDarkMode 
                        ? 'hover:bg-brand-bg/60 text-slate-200 hover:text-white' 
                        : 'hover:bg-blue-50 text-slate-600 hover:text-brand-primary'
                    }`}
                  >
                    <img 
                      src={cat.image} 
                      alt={cat.name} 
                      className="h-8 w-8 rounded-lg object-cover border border-brand-primary/10" 
                    />
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* SEARCH BAR (Wide panel) */}
        <div className="flex-1 max-w-2xl relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4.5 w-4.5" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Mahsulotlarni izlash..."
            className={`w-full rounded-xl pl-10 pr-4 py-2.5 text-sm transition-all focus:outline-none border-2 ${
              isDarkMode 
                ? 'bg-brand-bg border-brand-primary/30 text-white placeholder-blue-300/40 focus:border-brand-gold' 
                : 'bg-slate-100 border border-slate-200 text-slate-800 placeholder-slate-400 focus:border-brand-primary'
            }`}
          />
        </div>

        {/* CONTROLS (Favorites, Cart, Account) */}
        <div className="flex items-center gap-4 md:gap-6 shrink-0">
          
          {/* Favorites */}
          <button
            onClick={onOpenProfile}
            className="flex flex-col items-center gap-1 group focus:outline-none transition-all duration-200 cursor-pointer"
            title="Saralanganlar"
          >
            <div className="relative p-1">
              <Heart className={`h-6 w-6 transition-transform group-hover:scale-110 ${
                isDarkMode ? 'text-slate-300 group-hover:text-white' : 'text-slate-600 group-hover:text-slate-900'
              }`} />
              {favoritesCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-4.5 min-w-4.5 px-1 flex items-center justify-center rounded-full bg-brand-gold text-brand-bg text-[9px] font-black shadow-md">
                  {favoritesCount}
                </span>
              )}
            </div>
            <span className={`text-[9px] uppercase font-extrabold tracking-wider ${
              isDarkMode ? 'text-slate-300 group-hover:text-white' : 'text-slate-500 group-hover:text-slate-900'
            }`}>
              Saralangan
            </span>
          </button>

          {/* Cart with badge */}
          <button
            onClick={onOpenCart}
            className="flex flex-col items-center gap-1 group focus:outline-none transition-all duration-200 cursor-pointer"
            title="Savat"
          >
            <div className="relative p-1">
              <ShoppingCart className={`h-6 w-6 transition-transform group-hover:scale-110 ${
                isDarkMode ? 'text-brand-gold' : 'text-brand-primary'
              }`} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-4.5 min-w-4.5 px-1 flex items-center justify-center rounded-full bg-brand-primary text-white text-[9px] font-black shadow-md">
                  {cartCount}
                </span>
              )}
            </div>
            <span className={`text-[9px] uppercase font-extrabold tracking-wider ${
              isDarkMode ? 'text-brand-gold' : 'text-brand-primary'
            }`}>
              Savat
            </span>
          </button>

          {/* User profile / Login dropdown */}
          <div className="border-l border-brand-primary/20 pl-2 md:pl-4 flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={onOpenProfile}
                  className="flex flex-col items-center gap-1 group focus:outline-none transition-all duration-200 cursor-pointer"
                >
                  <img
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`}
                    alt={user.name}
                    className="h-6 w-6 rounded-full border border-brand-primary object-cover transition-transform group-hover:scale-110"
                  />
                  <span className={`text-[9px] uppercase font-extrabold tracking-wider max-w-[80px] truncate ${
                    isDarkMode ? 'text-slate-300 group-hover:text-white' : 'text-slate-500 group-hover:text-slate-900'
                  }`}>
                    {user.name.split(' ')[0]}
                  </span>
                </button>
                <button
                  onClick={onLogout}
                  className={`p-2.5 rounded-xl transition-all hover:text-red-500 ${
                    isDarkMode ? 'hover:bg-brand-primary/20 text-slate-300' : 'hover:bg-slate-100 text-slate-500'
                  }`}
                  title="Tizimdan chiqish"
                >
                  <LogOut className="h-4.5 w-4.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="flex flex-col items-center gap-1 group focus:outline-none transition-all duration-200 cursor-pointer"
              >
                <div className="p-1">
                  <User className={`h-6 w-6 transition-transform group-hover:scale-110 ${
                    isDarkMode ? 'text-slate-300 group-hover:text-white' : 'text-slate-600 group-hover:text-slate-900'
                  }`} />
                </div>
                <span className={`text-[9px] uppercase font-extrabold tracking-wider ${
                  isDarkMode ? 'text-slate-300 group-hover:text-white' : 'text-slate-500 group-hover:text-slate-900'
                }`}>
                  Kirish
                </span>
              </button>
            )}
          </div>

        </div>

      </div>
    </header>
  );
}
