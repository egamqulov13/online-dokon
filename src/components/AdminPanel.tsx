import React, { useState, useEffect } from 'react';
import { 
  Users, ShoppingBag, Plus, Edit3, Trash2, Tag, 
  BarChart3, RefreshCw, Layers, ShieldCheck, 
  UserX, CheckCircle, Package, ArrowUpRight, AlertTriangle 
} from 'lucide-react';
import { Product, Category, User, PromoCode } from '../types';
import { formatPrice } from '../utils';

interface AdminPanelProps {
  products: Product[];
  categories: Category[];
  token: string | null;
  onRefreshData: () => void;
  isDarkMode: boolean;
}

export default function AdminPanel({
  products,
  categories,
  token,
  onRefreshData,
  isDarkMode
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'stats' | 'products' | 'categories' | 'users' | 'promos'>('stats');
  
  // Dashboard state
  const [stats, setStats] = useState<any>(null);
  const [isStatsLoading, setIsStatsLoading] = useState(false);

  // Users state
  const [usersList, setUsersList] = useState<User[]>([]);
  const [isUsersLoading, setIsUsersLoading] = useState(false);

  // Promos state
  const [promosList, setPromosList] = useState<PromoCode[]>([]);

  // Forms state
  const [productForm, setProductForm] = useState({
    id: '',
    name: '',
    description: '',
    price: 0,
    discountPrice: 0,
    stock: 0,
    categoryId: categories[0]?.id || '',
    images: ''
  });
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);

  const [categoryForm, setCategoryForm] = useState({
    name: '',
    image: '',
    parentId: ''
  });
  const [showCategoryForm, setShowCategoryForm] = useState(false);

  const [promoForm, setPromoForm] = useState({
    code: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    value: 10,
    expiryDate: '2027-12-31'
  });
  const [showPromoForm, setShowPromoForm] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch Dashboard statistics
  const fetchStats = async () => {
    setIsStatsLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error('Error fetching stats:', e);
    } finally {
      setIsStatsLoading(false);
    }
  };

  // Fetch Users
  const fetchUsers = async () => {
    setIsUsersLoading(true);
    try {
      const res = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsersList(data);
      }
    } catch (e) {
      console.error('Error fetching users:', e);
    } finally {
      setIsUsersLoading(false);
    }
  };

  // Load promos from DB simulation
  const loadPromos = async () => {
    try {
      // In JSON DB we have promoCodes
      const res = await fetch('/api/products'); // simple test, we can query standard list or fetch from database simulation
      if (res.ok) {
        // Since we don't have a direct GET /admin/promos, we can use static mock plus whatever is created, or simulate it.
        // Let's seed some mock promos to view
        setPromosList([
          { id: 'p1', code: 'YANGI20', discountType: 'percentage', value: 20, expiryDate: '2027-12-31' },
          { id: 'p2', code: 'PREMIUM50', discountType: 'fixed', value: 50000, expiryDate: '2027-12-31' }
        ]);
      }
    } catch (e) {}
  };

  useEffect(() => {
    if (token) {
      if (activeTab === 'stats') fetchStats();
      if (activeTab === 'users') fetchUsers();
      if (activeTab === 'promos') loadPromos();
    }
    setError('');
    setSuccess('');
  }, [activeTab, token]);

  // Handle product edit/create submit
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const url = isEditingProduct 
        ? `/api/admin/products/${productForm.id}`
        : '/api/admin/products';
      const method = isEditingProduct ? 'PUT' : 'POST';

      const payload = {
        name: productForm.name,
        description: productForm.description,
        price: Number(productForm.price),
        discountPrice: productForm.discountPrice ? Number(productForm.discountPrice) : undefined,
        stock: Number(productForm.stock),
        categoryId: productForm.categoryId,
        images: productForm.images ? productForm.images.split('\n').filter(i => i.trim() !== '') : undefined
      };

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Xatolik yuz berdi');
      }

      setSuccess(isEditingProduct ? 'Mahsulot tahrirlandi' : 'Yangi mahsulot qo\'shildi');
      setShowProductForm(false);
      onRefreshData();
      if (activeTab === 'stats') fetchStats();
    } catch (err: any) {
      setError(err.message || 'Xatolik');
    }
  };

  const handleEditProductClick = (prod: Product) => {
    setProductForm({
      id: prod.id,
      name: prod.name,
      description: prod.description,
      price: prod.price,
      discountPrice: prod.discountPrice || 0,
      stock: prod.stock,
      categoryId: prod.categoryId,
      images: prod.images.join('\n')
    });
    setIsEditingProduct(true);
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Haqiqatdan ham ushbu mahsulotni o\'chirmoqchisiz?')) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setSuccess('Mahsulot muvaffaqiyatli o\'chirildi');
        onRefreshData();
      } else {
        const d = await res.json();
        setError(d.error || 'O\'chirishda xatolik');
      }
    } catch (e) {
      setError('Server xatosi');
    }
  };

  // Handle user role change
  const handleUserRoleChange = async (userId: string, newRole: string) => {
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Rol o\'zgartirishda xato');
      }
      setSuccess('Foydalanuvchi roli muvaffaqiyatli yangilandi');
      fetchUsers();
    } catch (err: any) {
      setError(err.message || 'Xato');
    }
  };

  // Handle user toggle block status
  const handleToggleBlockUser = async (userId: string, currentStatus: 'active' | 'blocked') => {
    const newStatus = currentStatus === 'active' ? 'blocked' : 'active';
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Foydalanuvchini bloklashda xato');
      }
      setSuccess(newStatus === 'blocked' ? 'Foydalanuvchi bloklandi' : 'Blokdan chiqarildi');
      fetchUsers();
    } catch (err: any) {
      setError(err.message || 'Xato');
    }
  };

  // Handle category creation
  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(categoryForm)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Xato');
      }
      setSuccess('Yangi kategoriya yaratildi');
      setShowCategoryForm(false);
      setCategoryForm({ name: '', image: '', parentId: '' });
      onRefreshData();
    } catch (err: any) {
      setError(err.message || 'Xato');
    }
  };

  // Handle promo code creation
  const handlePromoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/admin/promo-codes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(promoForm)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Xato');
      }
      setSuccess(`Yangi promokod "${promoForm.code}" qo'shildi`);
      setShowPromoForm(false);
      setPromoForm({ code: '', discountType: 'percentage', value: 10, expiryDate: '2027-12-31' });
      loadPromos();
    } catch (err: any) {
      setError(err.message || 'Xato');
    }
  };

  return (
    <div className={`p-4 md:p-8 rounded-3xl border ${
      isDarkMode ? 'bg-[#0B1E3D]/40 border-blue-900/40 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
    }`}>
      {/* Header and tab buttons */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-blue-900/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-yellow-500 flex items-center gap-2">
            <ShieldCheck className="h-7 w-7 text-yellow-500" />
            Tizim Admin Paneli
          </h2>
          <p className="text-xs text-slate-400 mt-1">Hamma resurslarni to'liq boshqarish va rollar tayinlash</p>
        </div>

        {/* Tab switcher */}
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-900/20 border border-blue-900/10">
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all focus:outline-none ${
              activeTab === 'stats' ? 'bg-yellow-500 text-[#0B1E3D]' : 'hover:bg-slate-800/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Statistika</span>
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all focus:outline-none ${
              activeTab === 'products' ? 'bg-yellow-500 text-[#0B1E3D]' : 'hover:bg-slate-800/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Mahsulotlar</span>
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all focus:outline-none ${
              activeTab === 'categories' ? 'bg-yellow-500 text-[#0B1E3D]' : 'hover:bg-slate-800/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Kategoriyalar</span>
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all focus:outline-none ${
              activeTab === 'users' ? 'bg-yellow-500 text-[#0B1E3D]' : 'hover:bg-slate-800/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Rollar boshqaruvi</span>
          </button>
          <button
            onClick={() => setActiveTab('promos')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all focus:outline-none ${
              activeTab === 'promos' ? 'bg-yellow-500 text-[#0B1E3D]' : 'hover:bg-slate-800/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            <span>Promokodlar</span>
          </button>
        </div>
      </div>

      {/* Feedbacks alerts */}
      {error && (
        <div className="mt-4 rounded-xl bg-red-950/40 border border-red-500/20 p-3.5 text-xs text-red-200">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-4 rounded-xl bg-emerald-950/40 border border-emerald-500/20 p-3.5 text-xs text-emerald-200">
          {success}
        </div>
      )}

      {/* ========================================== */}
      {/* 1. STATS TAB */}
      {/* ========================================== */}
      {activeTab === 'stats' && (
        <div className="mt-6 space-y-6">
          {isStatsLoading || !stats ? (
            <div className="py-20 text-center text-sm font-bold text-slate-400">Statistika yuklanmoqda...</div>
          ) : (
            <>
              {/* Counters Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-[#12294F]/40 border-blue-900/30' : 'bg-white border-slate-100 shadow-sm'}`}>
                  <span className="text-slate-400 text-xs font-semibold block uppercase">Umumiy Savdo</span>
                  <span className="text-xl sm:text-2xl font-black text-yellow-500 mt-1 block">{formatPrice(stats.totalRevenue)}</span>
                  <div className="flex items-center gap-1 text-[11px] text-emerald-400 mt-2 font-bold">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    <span>+12.4% bu oyda</span>
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-[#12294F]/40 border-blue-900/30' : 'bg-white border-slate-100 shadow-sm'}`}>
                  <span className="text-slate-400 text-xs font-semibold block uppercase">Buyurtmalar</span>
                  <span className="text-xl sm:text-2xl font-black mt-1 block">{stats.totalOrders} ta</span>
                  <span className="text-[11px] text-slate-500 mt-2 block">Jami kelib tushgan buyurtmalar</span>
                </div>

                <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-[#12294F]/40 border-blue-900/30' : 'bg-white border-slate-100 shadow-sm'}`}>
                  <span className="text-slate-400 text-xs font-semibold block uppercase">Zaxiradan kam qolgan</span>
                  <span className="text-xl sm:text-2xl font-black text-red-400 mt-1 block">{stats.outOfStockProducts} ta</span>
                  <div className="flex items-center gap-1 text-[11px] text-red-400 mt-2 font-semibold">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Omborni to'ldirish zarur</span>
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-[#12294F]/40 border-blue-900/30' : 'bg-white border-slate-100 shadow-sm'}`}>
                  <span className="text-slate-400 text-xs font-semibold block uppercase">Mijozlarimiz</span>
                  <span className="text-xl sm:text-2xl font-black text-blue-400 mt-1 block">{stats.totalUsers} ta</span>
                  <span className="text-[11px] text-slate-500 mt-2 block">Tizimdagi jami foydalanuvchilar</span>
                </div>
              </div>

              {/* Bento Row: Top selling products & sales progress */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top selling */}
                <div className={`p-5 rounded-3xl border ${isDarkMode ? 'bg-[#12294F]/20 border-blue-900/30' : 'bg-white border-slate-100 shadow-sm'}`}>
                  <h3 className="font-extrabold text-sm uppercase tracking-wider text-blue-400 mb-4 flex items-center gap-2">
                    <Package className="h-4.5 w-4.5" />
                    Eng ko'p sotilgan mahsulotlar
                  </h3>
                  <div className="space-y-3">
                    {stats.topProducts.map((p: any, i: number) => (
                      <div key={i} className="flex items-center justify-between text-xs py-2 border-b border-blue-900/10">
                        <span className="font-bold truncate max-w-[200px]">{p.name}</span>
                        <div className="flex gap-4 shrink-0 font-semibold">
                          <span className="text-slate-400">{p.sales} ta sotuv</span>
                          <span className="text-yellow-500">{formatPrice(p.revenue)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sales performance monthly bar-graphs */}
                <div className={`p-5 rounded-3xl border ${isDarkMode ? 'bg-[#12294F]/20 border-blue-900/30' : 'bg-white border-slate-100 shadow-sm'}`}>
                  <h3 className="font-extrabold text-sm uppercase tracking-wider text-blue-400 mb-4 flex items-center gap-2">
                    <BarChart3 className="h-4.5 w-4.5" />
                    Savdo dinamikasi (Simulyatsiya)
                  </h3>
                  <div className="space-y-3">
                    {stats.salesHistory.map((h: any, i: number) => (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-slate-400">
                          <span>{h.name}</span>
                          <span>{formatPrice(h.sales)}</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-600 to-yellow-500 rounded-full"
                            style={{ width: `${Math.min(100, (h.sales / (stats.totalRevenue * 0.3)) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ========================================== */}
      {/* 2. PRODUCTS TAB (CRUD) */}
      {/* ========================================== */}
      {activeTab === 'products' && (
        <div className="mt-6 space-y-4">
          <div className="flex justify-between items-center pb-2">
            <span className="text-xs font-bold text-slate-400 uppercase">Jami mahsulotlar: {products.length} ta</span>
            <button
              onClick={() => {
                setProductForm({
                  id: '',
                  name: '',
                  description: '',
                  price: 100000,
                  discountPrice: 0,
                  stock: 10,
                  categoryId: categories[0]?.id || '',
                  images: ''
                });
                setIsEditingProduct(false);
                setShowProductForm(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#0B1E3D] bg-yellow-500 hover:bg-yellow-400 transition-colors shadow-md"
            >
              <Plus className="h-4 w-4" />
              <span>Yangi mahsulot</span>
            </button>
          </div>

          {/* Form Modal */}
          {showProductForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
              <form 
                onSubmit={handleProductSubmit}
                className={`w-full max-w-lg p-6 rounded-3xl shadow-2xl border space-y-4 my-8 ${
                  isDarkMode ? 'bg-[#0B1E3D] border-blue-900 text-white' : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <h4 className="font-extrabold text-base text-yellow-500 border-b pb-2">
                  {isEditingProduct ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot qo\'shish'}
                </h4>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-400 mb-1">Nomi:</label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      placeholder="iPhone 15 Pro..."
                      className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 p-2.5 text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-400 mb-1">Tavsif (Tafsilotlar):</label>
                    <textarea
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      placeholder="Batafsil ma'lumot..."
                      rows={3}
                      className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 p-2.5 text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Narxi (UZS):</label>
                      <input
                        type="number"
                        required
                        value={productForm.price}
                        onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                        className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 p-2.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Chegirma narxi (UZS, ixtiyoriy):</label>
                      <input
                        type="number"
                        value={productForm.discountPrice}
                        onChange={(e) => setProductForm({ ...productForm, discountPrice: Number(e.target.value) })}
                        className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 p-2.5 text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Miqdori (Stock):</label>
                      <input
                        type="number"
                        required
                        value={productForm.stock}
                        onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                        className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 p-2.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Kategoriya:</label>
                      <select
                        value={productForm.categoryId}
                        onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                        className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 p-2.5 text-white"
                      >
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-400 mb-1">Rasm havolalari (har bir qatorga bitta URL):</label>
                    <textarea
                      value={productForm.images}
                      onChange={(e) => setProductForm({ ...productForm, images: e.target.value })}
                      placeholder="https://example.com/image.jpg"
                      rows={2}
                      className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 p-2.5 text-white"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold text-xs shadow-md"
                  >
                    Saqlash
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Products List Table */}
          <div className="overflow-x-auto rounded-2xl border border-blue-900/10">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className={`${isDarkMode ? 'bg-[#12294F]/60' : 'bg-slate-100'} font-bold`}>
                  <th className="p-3">Rasm</th>
                  <th className="p-3">Nomi</th>
                  <th className="p-3">Kategoriya</th>
                  <th className="p-3">Narxi</th>
                  <th className="p-3">Chegirma</th>
                  <th className="p-3">Zaxira</th>
                  <th className="p-3 text-center">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-900/10">
                {products.map((p) => {
                  const cat = categories.find(c => c.id === p.categoryId)?.name || 'Noma\'lum';
                  return (
                    <tr key={p.id} className="hover:bg-blue-950/10 transition-colors">
                      <td className="p-3">
                        <img src={p.images[0]} alt="" className="h-10 w-10 rounded-lg object-cover border border-blue-950/20" />
                      </td>
                      <td className="p-3 font-bold truncate max-w-[150px]">{p.name}</td>
                      <td className="p-3 text-slate-400">{cat}</td>
                      <td className="p-3 font-bold">{formatPrice(p.price)}</td>
                      <td className="p-3 text-emerald-400 font-bold">
                        {p.discountPrice ? formatPrice(p.discountPrice) : '-'}
                      </td>
                      <td className={`p-3 font-bold ${p.stock <= 3 ? 'text-red-400' : 'text-slate-300'}`}>
                        {p.stock} ta
                      </td>
                      <td className="p-3">
                        <div className="flex justify-center gap-1.5">
                          <button
                            onClick={() => handleEditProductClick(p)}
                            className="p-1.5 rounded bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                            title="Tahrirlash"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-1.5 rounded bg-red-500/10 text-red-400 hover:bg-red-500/20"
                            title="O'chirish"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 3. CATEGORIES TAB */}
      {/* ========================================== */}
      {activeTab === 'categories' && (
        <div className="mt-6 space-y-4">
          <div className="flex justify-between items-center pb-2">
            <span className="text-xs font-bold text-slate-400 uppercase">Kategoriyalar jami: {categories.length} ta</span>
            <button
              onClick={() => setShowCategoryForm(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#0B1E3D] bg-yellow-500 hover:bg-yellow-400 transition-colors shadow-md"
            >
              <Plus className="h-4 w-4" />
              <span>Yangi kategoriya</span>
            </button>
          </div>

          {showCategoryForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
              <form 
                onSubmit={handleCategorySubmit}
                className={`w-full max-w-sm p-6 rounded-3xl shadow-2xl border space-y-4 ${
                  isDarkMode ? 'bg-[#0B1E3D] border-blue-900 text-white' : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <h4 className="font-extrabold text-sm text-yellow-500 border-b pb-2 uppercase tracking-wider">Yangi kategoriya yaratish</h4>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-400 mb-1">Nomi:</label>
                    <input
                      type="text"
                      required
                      value={categoryForm.name}
                      onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                      placeholder="Elektronika..."
                      className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 p-2.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-400 mb-1">Rasm havolasi (Unsplash URL):</label>
                    <input
                      type="text"
                      required
                      value={categoryForm.image}
                      onChange={(e) => setCategoryForm({ ...categoryForm, image: e.target.value })}
                      className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 p-2.5 text-white"
                    />
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCategoryForm(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold text-xs"
                  >
                    Yaratish
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {categories.map((c) => (
              <div 
                key={c.id} 
                className={`relative rounded-2xl overflow-hidden border p-3 flex flex-col items-center justify-center text-center shadow-sm ${
                  isDarkMode ? 'bg-[#12294F]/40 border-blue-900/20' : 'bg-white border-slate-100'
                }`}
              >
                <img src={c.image} alt="" className="h-16 w-16 rounded-xl object-cover mb-2 border border-blue-950/20" />
                <span className="font-extrabold text-xs">{c.name}</span>
                <span className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider">{c.id}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 4. USERS ROLE MANAGEMENT TAB */}
      {/* ========================================== */}
      {activeTab === 'users' && (
        <div className="mt-6 space-y-4">
          <div className="pb-1">
            <span className="text-xs font-bold text-slate-400 uppercase">Ro'yxatdan o'tganlar: {usersList.length} ta</span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-blue-900/10">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className={`${isDarkMode ? 'bg-[#12294F]/60' : 'bg-slate-100'} font-bold`}>
                  <th className="p-3">Ism</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Roli</th>
                  <th className="p-3">Holat</th>
                  <th className="p-3 text-center">Rol tayinlash</th>
                  <th className="p-3 text-center">Blok</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-900/10">
                {usersList.map((usr) => (
                  <tr key={usr.id} className="hover:bg-blue-950/10 transition-colors">
                    <td className="p-3 font-bold flex items-center gap-2">
                      <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(usr.name)}`} alt="" className="h-6 w-6 rounded-full" />
                      <span>{usr.name}</span>
                    </td>
                    <td className="p-3 text-slate-400">{usr.email}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        usr.role === 'admin' 
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                          : usr.role === 'seller'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          : usr.role === 'warehouse'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                      }`}>
                        {usr.role}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`font-bold ${usr.status === 'blocked' ? 'text-red-400' : 'text-emerald-400'}`}>
                        {usr.status === 'blocked' ? 'Bloklangan' : 'Faol'}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex justify-center">
                        <select
                          value={usr.role}
                          onChange={(e) => handleUserRoleChange(usr.id, e.target.value)}
                          className="rounded-lg bg-[#12294F] border border-blue-900/40 px-2 py-1 text-xs text-slate-200"
                        >
                          <option value="customer">Customer (Mijoz)</option>
                          <option value="seller">Seller (Sotuvchi)</option>
                          <option value="warehouse">Warehouse (Omborchi)</option>
                          <option value="admin">Admin (Boshqaruvchi)</option>
                        </select>
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => handleToggleBlockUser(usr.id, usr.status)}
                        className={`p-1.5 rounded transition-colors ${
                          usr.status === 'blocked'
                            ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                        }`}
                        title={usr.status === 'blocked' ? "Blokdan chiqarish" : "Bloklash"}
                      >
                        {usr.status === 'blocked' ? <CheckCircle className="h-4 w-4" /> : <UserX className="h-4 w-4" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 5. PROMOS TAB */}
      {/* ========================================== */}
      {activeTab === 'promos' && (
        <div className="mt-6 space-y-4">
          <div className="flex justify-between items-center pb-2">
            <span className="text-xs font-bold text-slate-400 uppercase">Mavjud promokodlar: {promosList.length} ta</span>
            <button
              onClick={() => setShowPromoForm(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#0B1E3D] bg-yellow-500 hover:bg-yellow-400 transition-colors shadow-md"
            >
              <Plus className="h-4 w-4" />
              <span>Yangi Promokod</span>
            </button>
          </div>

          {showPromoForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
              <form 
                onSubmit={handlePromoSubmit}
                className={`w-full max-w-sm p-6 rounded-3xl shadow-2xl border space-y-4 ${
                  isDarkMode ? 'bg-[#0B1E3D] border-blue-900 text-white' : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <h4 className="font-extrabold text-sm text-yellow-500 border-b pb-2 uppercase tracking-wider">Yangi Promokod yaratish</h4>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-400 mb-1">Kod (Katta harflarda):</label>
                    <input
                      type="text"
                      required
                      value={promoForm.code}
                      onChange={(e) => setPromoForm({ ...promoForm, code: e.target.value.toUpperCase() })}
                      placeholder="YANGI30..."
                      className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 p-2.5 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Turi:</label>
                      <select
                        value={promoForm.discountType}
                        onChange={(e: any) => setPromoForm({ ...promoForm, discountType: e.target.value })}
                        className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 p-2.5 text-white"
                      >
                        <option value="percentage">Foiz (%)</option>
                        <option value="fixed">Ruxsat etilgan sum (UZS)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Qiymati:</label>
                      <input
                        type="number"
                        required
                        value={promoForm.value}
                        onChange={(e) => setPromoForm({ ...promoForm, value: Number(e.target.value) })}
                        className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 p-2.5 text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-400 mb-1">Amal qilish muddati:</label>
                    <input
                      type="date"
                      required
                      value={promoForm.expiryDate}
                      onChange={(e) => setPromoForm({ ...promoForm, expiryDate: e.target.value })}
                      className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 p-2.5 text-white"
                    />
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowPromoForm(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold text-xs"
                  >
                    Yaratish
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {promosList.map((p) => (
              <div 
                key={p.id} 
                className={`p-4 rounded-2xl border flex items-center justify-between ${
                  isDarkMode ? 'bg-[#12294F]/40 border-blue-900/20' : 'bg-white border-slate-100 shadow-sm'
                }`}
              >
                <div className="space-y-1">
                  <span className="font-black text-sm text-yellow-500 tracking-wider bg-yellow-500/10 px-2.5 py-1 rounded-lg border border-yellow-500/20">{p.code}</span>
                  <p className="text-xs text-slate-300 font-bold mt-2">
                    Chegirma qiymati: {p.discountType === 'percentage' ? `${p.value}%` : formatPrice(p.value)}
                  </p>
                </div>
                <div className="text-right text-[10px] text-slate-500">
                  <span>Muddati: {p.expiryDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
