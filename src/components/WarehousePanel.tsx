import { useState, useEffect } from 'react';
import { Warehouse, AlertTriangle, CheckCircle, PackageOpen, ListOrdered, Plus, Minus, Search, ShieldCheck } from 'lucide-react';
import { Product } from '../types';
import { formatPrice } from '../utils';

interface WarehousePanelProps {
  products: Product[];
  token: string | null;
  onRefreshData: () => void;
  isDarkMode: boolean;
}

export default function WarehousePanel({
  products,
  token,
  onRefreshData,
  isDarkMode
}: WarehousePanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Fetch orders needing assembly/packaging
  const fetchOrders = async () => {
    setIsLoadingOrders(true);
    try {
      const res = await fetch('/api/admin/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Filters: pending, assembling, shipped
        setOrders(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchOrders();
    }
  }, [token]);

  // Handle fast stock updating (+/-)
  const handleUpdateStock = async (prodId: string, newStock: number) => {
    if (newStock < 0) return;
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/admin/products/${prodId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ stock: newStock })
      });

      if (res.ok) {
        setSuccess('Zaxira muvaffaqiyatli tahrirlandi!');
        onRefreshData();
      } else {
        const d = await res.json();
        throw new Error(d.error || 'Xatolik');
      }
    } catch (err: any) {
      setError(err.message || 'Xato');
    }
  };

  // Handle order stage updates
  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const d = await res.json();
      if (!res.ok) {
        throw new Error(d.error || 'Xatolik');
      }

      setSuccess(`Buyurtma statusi "${newStatus === 'assembling' ? 'Yig\'ilmoqda' : 'Yo\'lda'}" ga muvaffaqiyatli o'zgartirildi!`);
      fetchOrders();
    } catch (err: any) {
      setError(err.message || 'Xatolik');
    }
  };

  // Filters low stocks
  const lowStockProducts = products.filter(p => p.stock <= 3);
  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  // Active warehouse orders
  const activeWarehouseOrders = orders.filter(o => ['pending', 'assembling'].includes(o.status));

  return (
    <div className={`p-4 md:p-8 rounded-3xl border ${
      isDarkMode ? 'bg-[#0B1E3D]/40 border-blue-900/40 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
    }`}>
      <div className="pb-5 border-b border-blue-900/10 mb-6">
        <h2 className="text-xl sm:text-2xl font-black text-amber-500 flex items-center gap-2">
          <Warehouse className="h-7 w-7 text-amber-500" />
          Omborchi (Warehouse) Paneli
        </h2>
        <p className="text-xs text-slate-400 mt-1">Omborda mahsulotlar qoldig'ini tahrirlash va buyurtmalarni yig'ish</p>
      </div>

      {error && <div className="mb-4 rounded-xl bg-red-950/40 border border-red-500/20 p-3.5 text-xs text-red-200">{error}</div>}
      {success && <div className="mb-4 rounded-xl bg-emerald-950/40 border border-emerald-500/20 p-3.5 text-xs text-emerald-200">{success}</div>}

      {/* Bento Layout: Stocks on Left, Alerts & Active picking on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Stocks list with Search */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ombor Zaxiralari ({filteredProducts.length})</span>
            
            {/* Search filter */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute inset-y-0 left-3 my-auto h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Mahsulot nomi bo'yicha..."
                className={`w-full rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                  isDarkMode ? 'bg-[#12294F] border border-blue-900/40 text-white' : 'bg-white border border-slate-200'
                }`}
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-blue-900/10 max-h-[500px] overflow-y-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className={`${isDarkMode ? 'bg-[#12294F]/60' : 'bg-slate-100'} font-bold`}>
                  <th className="p-3">Mahsulot</th>
                  <th className="p-3">Sotish narxi</th>
                  <th className="p-3 text-center">Mavjud qoldiq</th>
                  <th className="p-3 text-center">Zaxirani boshqarish</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-900/10">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-blue-950/10 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <img src={p.images[0]} alt="" className="h-8 w-8 rounded-lg object-cover" />
                        <span className="font-bold truncate max-w-[150px]">{p.name}</span>
                      </div>
                    </td>
                    <td className="p-3 font-semibold text-slate-400">{formatPrice(p.discountPrice || p.price)}</td>
                    <td className="p-3 text-center">
                      <span className={`font-black text-sm px-2.5 py-1 rounded-lg ${
                        p.stock <= 3 
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {p.stock} dona
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleUpdateStock(p.id, p.stock - 1)}
                          className="p-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                          title="Kamaytirish"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleUpdateStock(p.id, p.stock + 1)}
                          className="p-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 transition-colors"
                          title="Ko'paytirish"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right column: Alerts and active picking orders */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Stock warnings */}
          {lowStockProducts.length > 0 && (
            <div className={`p-4 rounded-3xl border border-red-500/20 ${
              isDarkMode ? 'bg-red-950/10' : 'bg-red-50/50'
            }`}>
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-red-400 mb-3 flex items-center gap-1.5">
                <AlertTriangle className="h-4.5 w-4.5" />
                Kam qolgan mahsulotlar ({lowStockProducts.length})
              </h3>
              <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
                {lowStockProducts.map(p => (
                  <div key={p.id} className="flex justify-between text-xs py-1.5 border-b border-red-500/10 font-bold">
                    <span className="truncate max-w-[180px]">{p.name}</span>
                    <span className="text-red-400">Atigi {p.stock} dona qoldi!</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Assembly Queue */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <ListOrdered className="h-4 w-4 text-blue-400" />
              Yig'ilishi kerak bo'lgan buyurtmalar ({activeWarehouseOrders.length})
            </span>

            {isLoadingOrders && activeWarehouseOrders.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">Buyurtmalar yuklanmoqda...</div>
            ) : activeWarehouseOrders.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">Picking buyurtmalari yo'q</div>
            ) : (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {activeWarehouseOrders.map((order) => (
                  <div 
                    key={order.id}
                    className={`p-4 rounded-2xl border space-y-3 ${
                      isDarkMode ? 'bg-[#12294F]/30 border-blue-900/20' : 'bg-white border-slate-100 shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-black text-xs text-yellow-500">{order.id}</span>
                        <p className="text-[10px] text-slate-400 font-semibold">{new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                        order.status === 'pending'
                          ? 'bg-blue-500/15 text-blue-400 border border-blue-500/10'
                          : 'bg-amber-500/15 text-amber-400 border border-amber-500/10'
                      }`}>
                        {order.status === 'pending' ? 'Kutilmoqda' : 'Yig\'ilmoqda'}
                      </span>
                    </div>

                    {/* Items to pick */}
                    <div className="space-y-1 pl-2 border-l border-blue-900/10">
                      {order.items?.map((item: any) => (
                        <p key={item.id} className="text-xs font-bold text-slate-300">
                          {item.quantity} ta - <span className="text-slate-400 font-medium">{item.productName}</span>
                        </p>
                      ))}
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2 pt-1.5 border-t border-blue-900/5">
                      {order.status === 'pending' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'assembling')}
                          className="w-full flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-md focus:outline-none"
                        >
                          <PackageOpen className="h-4 w-4" />
                          <span>Yig'ishni boshlash</span>
                        </button>
                      )}
                      {order.status === 'assembling' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'shipped')}
                          className="w-full flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md focus:outline-none"
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span>Jo'natishga tayyor</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
