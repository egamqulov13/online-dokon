import React, { useState, useEffect } from 'react';
import { ShoppingBag, MessageSquare, Truck, CheckCircle2, XCircle, Send, ShieldAlert, Sparkles } from 'lucide-react';
import { Order, OrderMessage } from '../types';
import { formatPrice } from '../utils';

interface SellerPanelProps {
  token: string | null;
  isDarkMode: boolean;
}

export default function SellerPanel({ token, isDarkMode }: SellerPanelProps) {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [chatMessages, setChatMessages] = useState<OrderMessage[]>([]);
  const [newMessageText, setNewMessageText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [error, setError] = useState('');

  // Fetch orders accessible to seller
  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
        // Sync selected order details
        if (selectedOrder) {
          const updated = data.find((o: any) => o.id === selectedOrder.id);
          if (updated) setSelectedOrder(updated);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch messages for active order chat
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
      fetchOrders();
    }
  }, [token]);

  // Handle periodic chat message polling
  useEffect(() => {
    if (selectedOrder && token) {
      fetchMessages(selectedOrder.id);
      const interval = setInterval(() => {
        fetchMessages(selectedOrder.id);
      }, 5000);
      return () => clearInterval(interval);
    } else {
      setChatMessages([]);
    }
  }, [selectedOrder, token]);

  // Handle Order status update (restricted by role)
  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setError('');
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Status yangilashda xato');
      }
      fetchOrders();
    } catch (err: any) {
      setError(err.message || 'Xatolik');
    }
  };

  // Handle post message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessageText.trim() || !selectedOrder) return;
    setIsSendingMessage(true);
    try {
      const res = await fetch(`/api/orders/${selectedOrder.id}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text: newMessageText })
      });
      if (res.ok) {
        setNewMessageText('');
        fetchMessages(selectedOrder.id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSendingMessage(false);
    }
  };

  return (
    <div className={`p-4 md:p-8 rounded-3xl border ${
      isDarkMode ? 'bg-[#0B1E3D]/40 border-blue-900/40 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
    }`}>
      <div className="pb-5 border-b border-blue-900/10 mb-6">
        <h2 className="text-xl sm:text-2xl font-black text-blue-400 flex items-center gap-2">
          <Truck className="h-7 w-7 text-blue-400" />
          Sotuvchi (Seller) Paneli
        </h2>
        <p className="text-xs text-slate-400 mt-1">Xaridorlar buyurtmalarini ko'rish va ular bilan muloqot qilish</p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-950/40 border border-red-500/20 p-3.5 text-xs text-red-200 flex items-start gap-2">
          <ShieldAlert className="h-4.5 w-4.5 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Grid: Orders list on left, Chat and status controls on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Orders list */}
        <div className="lg:col-span-5 space-y-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Buyurtmalar ro'yxati ({orders.length})</span>
          
          {isLoading && orders.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">Buyurtmalar yuklanmoqda...</div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">Buyurtmalar mavjud emas</div>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {orders.map((order) => {
                const isActive = selectedOrder?.id === order.id;
                return (
                  <button
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all ${
                      isActive
                        ? 'border-blue-500 bg-blue-950/40 shadow-lg'
                        : isDarkMode
                        ? 'bg-[#12294F]/30 border-blue-900/20 hover:bg-blue-950/20'
                        : 'bg-white border-slate-100 hover:bg-slate-50 shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-extrabold text-xs text-yellow-500">{order.id}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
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
                        {order.status === 'pending' ? 'Kutilmoqda' : order.status === 'assembling' ? 'Yig\'ilmoqda' : order.status === 'shipped' ? 'Yo\'lda' : order.status === 'delivered' ? 'Yetkazildi' : 'Bekor qilingan'}
                      </span>
                    </div>

                    <div className="text-xs space-y-1.5">
                      <p className="font-bold">Mijoz: <span className="text-slate-300 font-medium">{order.userName}</span></p>
                      <p className="font-bold">Summa: <span className="text-yellow-500">{formatPrice(order.totalAmount)}</span></p>
                      <p className="text-slate-400 text-[11px] truncate">{order.address}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column: Selected Order detail & chat */}
        <div className="lg:col-span-7">
          {selectedOrder ? (
            <div className={`p-5 rounded-3xl border space-y-6 ${
              isDarkMode ? 'bg-[#12294F]/20 border-blue-900/30' : 'bg-white border-slate-100 shadow-sm'
            }`}>
              
              {/* Order Status & controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-blue-900/10">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Tanlangan Buyurtma</span>
                  <h4 className="font-black text-sm text-yellow-500 mt-0.5">{selectedOrder.id}</h4>
                </div>

                {/* Status action dropdown */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-semibold">Status:</span>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) => handleUpdateStatus(selectedOrder.id, e.target.value)}
                    className="rounded-xl bg-[#12294F] border border-blue-900/50 px-3 py-1.5 text-xs text-white"
                  >
                    <option value="pending" disabled>Pending (Ombor yig'adi)</option>
                    <option value="assembling" disabled>Assembling (Omborda)</option>
                    <option value="shipped">Shipped (Kuryerga berildi)</option>
                    <option value="delivered">Delivered (Mijozga topshirildi)</option>
                    <option value="cancelled">Cancelled (Bekor qilish)</option>
                  </select>
                </div>
              </div>

              {/* Items Summary list */}
              <div className="space-y-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Buyurtma tarkibi</span>
                <div className="space-y-1.5">
                  {selectedOrder.items?.map((item: any) => (
                    <div key={item.id} className="flex justify-between items-center text-xs py-1.5 border-b border-blue-900/5">
                      <div className="flex items-center gap-2">
                        <img src={item.productImage} alt="" className="h-8 w-8 rounded-lg object-cover" />
                        <span className="font-bold truncate max-w-[180px]">{item.productName}</span>
                      </div>
                      <span className="font-bold text-slate-300">{item.quantity} ta x {formatPrice(item.price)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order chat segment */}
              <div className="space-y-3 pt-3 border-t border-blue-900/10">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4 text-blue-400" />
                  Mijoz bilan yozishmalar
                </span>

                {/* Messages Panel */}
                <div className="h-60 overflow-y-auto p-4 rounded-2xl bg-[#0B1E3D] border border-blue-900/30 space-y-3">
                  {chatMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 italic text-xs">
                      Suhbat bo'sh. Mijoz bilan muloqotni boshlang.
                    </div>
                  ) : (
                    chatMessages.map((msg) => {
                      const isMe = msg.senderRole === 'seller' || msg.senderRole === 'admin';
                      const isSystem = msg.senderId === 'system';
                      
                      if (isSystem) {
                        return (
                          <div key={msg.id} className="text-center">
                            <span className="inline-block px-2.5 py-1 rounded bg-slate-900/50 border border-slate-800 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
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
                            <div className="flex items-center gap-2 mb-1 justify-between font-bold text-[10px]">
                              <span>{isMe ? 'Siz' : msg.senderName}</span>
                              <span className="text-slate-400/80 font-normal">
                                {new Date(msg.createdAt).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="leading-relaxed font-semibold">{msg.text}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Input text form */}
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newMessageText}
                    onChange={(e) => setNewMessageText(e.target.value)}
                    placeholder="Xaridorga javob yozing..."
                    className="flex-1 rounded-xl bg-[#0B1E3D] border border-blue-900/40 px-3.5 py-2 text-xs text-white placeholder-blue-300/30 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isSendingMessage}
                    className="p-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-950/50 transition-all focus:outline-none"
                  >
                    <Send className="h-4.5 w-4.5" />
                  </button>
                </form>
              </div>

            </div>
          ) : (
            <div className="h-96 flex flex-col items-center justify-center text-center text-slate-500">
              <span className="text-4xl mb-2">📥</span>
              <p className="text-sm font-bold text-slate-400">Buyurtma tanlanmagan</p>
              <p className="text-xs text-slate-500">Mijoz bilan yozishish uchun chap ro'yxatdan buyurtmani bosing.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
