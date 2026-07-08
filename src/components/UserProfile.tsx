import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Heart, User, MessageSquare, 
  Trash2, Send, ShieldAlert, Sparkles, MapPin, 
  Calendar, CheckCircle, Truck, Package, Clock, XCircle 
} from 'lucide-react';
import { Product, Order, OrderMessage, User as UserType } from '../types';
import { formatPrice } from '../utils';

interface UserProfileProps {
  user: UserType;
  token: string | null;
  products: Product[];
  favorites: string[];
  onRemoveFavorite: (id: string) => void;
  onAddToCart: (prodId: string, qty: number) => void;
  isDarkMode: boolean;
}

export default function UserProfile({
  user,
  token,
  products,
  favorites,
  onRemoveFavorite,
  onAddToCart,
  isDarkMode
}: UserProfileProps) {
  const [activeTab, setActiveTab] = useState<'orders' | 'wishlist' | 'info'>('orders');
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [activeChatOrderId, setActiveChatOrderId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<OrderMessage[]>([]);
  const [newMessageText, setNewMessageText] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  const fetchMyOrders = async () => {
    setIsLoadingOrders(true);
    try {
      const res = await fetch('/api/orders/my', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMyOrders(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const fetchMessages = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/messages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setChatMessages(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (token) {
      fetchMyOrders();
    }
  }, [token]);

  // Handle active chat polling
  useEffect(() => {
    if (activeChatOrderId && token) {
      fetchMessages(activeChatOrderId);
      const interval = setInterval(() => {
        fetchMessages(activeChatOrderId);
      }, 5000);
      return () => clearInterval(interval);
    } else {
      setChatMessages([]);
    }
  }, [activeChatOrderId, token]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessageText.trim() || !activeChatOrderId) return;
    setIsSendingMessage(true);
    try {
      const res = await fetch(`/api/orders/${activeChatOrderId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text: newMessageText })
      });
      if (res.ok) {
        setNewMessageText('');
        fetchMessages(activeChatOrderId);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Wishlist products extraction
  const favoriteProducts = products.filter(p => favorites.includes(p.id));

  return (
    <div className={`p-4 md:p-8 rounded-3xl border ${
      isDarkMode ? 'bg-[#0B1E3D]/40 border-blue-900/40 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
    }`}>
      {/* Top Banner section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-blue-900/10 mb-6">
        <div className="flex items-center gap-4">
          <img 
            src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`} 
            alt={user.name} 
            className="h-16 w-16 rounded-2xl border-2 border-yellow-500 object-cover" 
          />
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-100">{user.name}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{user.email}</p>
          </div>
        </div>

        {/* Tab triggers */}
        <div className="flex gap-1.5 p-1 rounded-xl bg-slate-900/20 border border-blue-900/10">
          <button
            onClick={() => { setActiveTab('orders'); setActiveChatOrderId(null); }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all focus:outline-none ${
              activeTab === 'orders' ? 'bg-yellow-500 text-[#0B1E3D]' : 'hover:bg-slate-800/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Mening Buyurtmalarim</span>
          </button>
          <button
            onClick={() => { setActiveTab('wishlist'); setActiveChatOrderId(null); }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all focus:outline-none ${
              activeTab === 'wishlist' ? 'bg-yellow-500 text-[#0B1E3D]' : 'hover:bg-slate-800/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Heart className="h-4 w-4" />
            <span>Saralanganlar ({favorites.length})</span>
          </button>
        </div>
      </div>

      {/* ========================================== */}
      {/* Tab content panels */}
      {/* ========================================== */}

      {/* 1. MY ORDERS */}
      {activeTab === 'orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Orders log list */}
          <div className="lg:col-span-6 space-y-4">
            <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Xaridlar tarixi</span>
            
            {isLoadingOrders && myOrders.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">Yuklanmoqda...</div>
            ) : myOrders.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 italic">Sizda hali hech qanday xaridlar yo'q.</div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {myOrders.map((order) => {
                  const isChatting = activeChatOrderId === order.id;
                  return (
                    <div 
                      key={order.id}
                      className={`p-4 rounded-2xl border space-y-3 transition-all ${
                        isChatting 
                          ? 'border-blue-500 bg-blue-950/40 shadow-lg' 
                          : isDarkMode 
                          ? 'bg-[#12294F]/30 border-blue-900/20 hover:border-blue-500/10' 
                          : 'bg-white border-slate-100 shadow-sm'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-extrabold text-xs text-yellow-500">{order.id}</span>
                          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold mt-0.5">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>{new Date(order.createdAt).toLocaleDateString('uz-UZ')}</span>
                          </div>
                        </div>

                        {/* Order status badges with icons */}
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                          order.status === 'pending'
                            ? 'bg-blue-500/15 text-blue-400 border border-blue-500/10'
                            : order.status === 'assembling'
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/10'
                            : order.status === 'shipped'
                            ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/10'
                            : order.status === 'delivered'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/10'
                            : 'bg-red-500/15 text-red-400 border border-red-500/10'
                        }`}>
                          {order.status === 'pending' && <Clock className="h-3 w-3 shrink-0" />}
                          {order.status === 'assembling' && <Package className="h-3 w-3 shrink-0" />}
                          {order.status === 'shipped' && <Truck className="h-3 w-3 shrink-0" />}
                          {order.status === 'delivered' && <CheckCircle className="h-3 w-3 shrink-0" />}
                          {order.status === 'cancelled' && <XCircle className="h-3 w-3 shrink-0" />}
                          
                          {order.status === 'pending' ? 'Kutilmoqda' : order.status === 'assembling' ? 'Yig\'ilmoqda' : order.status === 'shipped' ? 'Yo\'lda' : order.status === 'delivered' ? 'Yetkazildi' : 'Bekor qilindi'}
                        </span>
                      </div>

                      {/* Items list summary */}
                      <div className="space-y-1.5 pl-2 border-l border-blue-900/15">
                        {order.items?.map((it: any) => (
                          <div key={it.id} className="flex justify-between text-xs text-slate-300 font-semibold">
                            <span className="truncate max-w-[200px]">{it.productName}</span>
                            <span>{it.quantity} ta x {formatPrice(it.price)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-blue-900/5 text-xs font-bold">
                        <div className="flex items-center gap-1 text-slate-400">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate max-w-[150px] text-[11px] font-medium">{order.address}</span>
                        </div>
                        <span className="text-yellow-500 text-sm font-black">{formatPrice(order.totalAmount)}</span>
                      </div>

                      {/* Messaging trigger */}
                      {order.status !== 'cancelled' && (
                        <button
                          onClick={() => setActiveChatOrderId(order.id)}
                          className="w-full flex items-center justify-center gap-1.5 py-2 mt-1.5 rounded-xl text-xs font-bold bg-[#12294F]/60 border border-blue-900/20 hover:bg-blue-950 text-blue-300 transition-colors focus:outline-none"
                        >
                          <MessageSquare className="h-4 w-4" />
                          <span>Sotuvchi bilan bog'lanish (Chat)</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Customer Live support chat on right */}
          <div className="lg:col-span-6">
            {activeChatOrderId ? (
              <div className={`p-5 rounded-3xl border space-y-4 ${
                isDarkMode ? 'bg-[#12294F]/20 border-blue-900/30' : 'bg-white border-slate-100 shadow-sm'
              }`}>
                <div className="flex items-center justify-between pb-3 border-b border-blue-900/10">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Muloqot xonasi</span>
                    <h4 className="font-bold text-xs text-yellow-500 mt-0.5">Suhbat: {activeChatOrderId}</h4>
                  </div>
                  <button 
                    onClick={() => setActiveChatOrderId(null)}
                    className="text-xs hover:underline text-slate-400 hover:text-white"
                  >
                    Yopish
                  </button>
                </div>

                {/* Message display board */}
                <div className="h-64 overflow-y-auto p-4 rounded-2xl bg-[#0B1E3D] border border-blue-900/30 space-y-3">
                  {chatMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 italic text-xs">
                      Suhbat bo'sh. Sotuvchiga savolingizni yo'llang.
                    </div>
                  ) : (
                    chatMessages.map((msg) => {
                      const isMe = msg.senderId === user.id;
                      const isSystem = msg.senderId === 'system';

                      if (isSystem) {
                        return (
                          <div key={msg.id} className="text-center">
                            <span className="inline-block px-2 py-0.5 rounded bg-slate-900/50 border border-slate-800 text-[10px] text-slate-400 font-semibold">
                              {msg.text}
                            </span>
                          </div>
                        );
                      }

                      return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] rounded-2xl p-3 text-xs ${
                            isMe 
                              ? 'bg-blue-600 text-white rounded-tr-none' 
                              : 'bg-slate-800 text-slate-200 rounded-tl-none'
                          }`}>
                            <p className="font-bold text-[9px] mb-1 text-slate-300">
                              {isMe ? 'Siz' : `${msg.senderName} (${msg.senderRole === 'admin' ? 'Kompaniya' : 'Sotuvchi'})`}
                            </p>
                            <p className="leading-relaxed font-semibold">{msg.text}</p>
                            <span className="block text-[8px] text-slate-400 text-right mt-1.5">
                              {new Date(msg.createdAt).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Sending form */}
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newMessageText}
                    onChange={(e) => setNewMessageText(e.target.value)}
                    placeholder="Savolingizni kiriting..."
                    className="flex-1 rounded-xl bg-[#0B1E3D] border border-blue-900/40 px-3.5 py-2.5 text-xs text-white placeholder-blue-300/30 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isSendingMessage}
                    className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md focus:outline-none disabled:opacity-50"
                  >
                    <Send className="h-4.5 w-4.5" />
                  </button>
                </form>
              </div>
            ) : (
              <div className={`h-80 flex flex-col items-center justify-center text-center p-6 rounded-3xl border border-dashed border-blue-900/20 ${
                isDarkMode ? 'bg-[#12294F]/10' : 'bg-slate-100/40'
              }`}>
                <span className="text-4xl mb-3">💬</span>
                <p className="text-sm font-bold text-slate-400">Faol yordamchi darchasi</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                  Buyurtmangiz yuzasidan savol bormi? Buyurtmalaringiz pastidagi "Sotuvchi bilan bog'lanish" tugmasini bosing va to'g'ridan-to'g'ri muloqot qiling!
                </p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* 2. WISHLIST / FAVORITES */}
      {activeTab === 'wishlist' && (
        <div className="space-y-4">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Sevimlilar ro'yxati ({favoriteProducts.length})</span>
          
          {favoriteProducts.length === 0 ? (
            <p className="text-sm text-slate-400 italic py-6 text-center">Sevimlilar ro'yxatida hech qanday tovar yo'q.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {favoriteProducts.map((p) => (
                <div 
                  key={p.id}
                  className={`relative p-3 rounded-2xl border flex flex-col justify-between overflow-hidden shadow-sm ${
                    isDarkMode ? 'bg-[#12294F]/40 border-blue-900/20' : 'bg-white border-slate-100'
                  }`}
                >
                  <img src={p.images[0]} alt={p.name} className="h-32 w-full object-cover rounded-xl" />
                  
                  <div className="mt-3 space-y-1">
                    <h5 className="font-bold text-xs truncate" title={p.name}>{p.name}</h5>
                    <span className="block text-yellow-500 font-extrabold text-xs">{formatPrice(p.discountPrice || p.price)}</span>
                  </div>

                  <div className="flex gap-2 mt-3 pt-2.5 border-t border-blue-900/5">
                    <button
                      onClick={() => onRemoveFavorite(p.id)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                      title="O'chirish"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onAddToCart(p.id, 1)}
                      className="flex-1 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-[11px]"
                    >
                      Savatga
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
