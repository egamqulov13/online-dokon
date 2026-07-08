import { useState, useEffect } from 'react';
import { X, Trash2, Tag, CreditCard, DollarSign, MapPin, Sparkles, ShieldCheck } from 'lucide-react';
import { Product, CartItem, PromoCode } from '../types';
import { formatPrice } from '../utils';

interface CartModalProps {
  cartItems: CartItem[];
  products: Product[];
  onClose: () => void;
  onUpdateQty: (id: string, qty: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckoutSuccess: (order: any) => void;
  isDarkMode: boolean;
  token: string | null;
}

export default function CartModal({
  cartItems,
  products,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckoutSuccess,
  isDarkMode,
  token
}: CartModalProps) {
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [activePromo, setActivePromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('card');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // Hydrate cart items with actual product details
  const hydratedItems = cartItems.map(item => {
    const product = products.find(p => p.id === item.productId);
    return {
      ...item,
      product
    };
  }).filter(item => item.product !== undefined);

  // Calculate Subtotal
  const subtotal = hydratedItems.reduce((sum, item) => {
    const price = item.product!.discountPrice || item.product!.price;
    return sum + (price * item.quantity);
  }, 0);

  // Calculate discount amount
  let discountAmount = 0;
  if (activePromo) {
    if (activePromo.discountType === 'percentage') {
      discountAmount = subtotal * (activePromo.value / 100);
    } else {
      discountAmount = Math.min(activePromo.value, subtotal);
    }
  }

  const grandTotal = Math.max(0, subtotal - discountAmount);

  const handleValidatePromo = async () => {
    if (!promoCodeInput.trim()) return;
    setPromoError('');
    setPromoSuccess('');
    try {
      const response = await fetch(`/api/promo-codes/validate/${promoCodeInput.trim()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Promokod yaroqsiz');
      }

      setActivePromo(data);
      setPromoSuccess(`Muvaffaqiyatli: ${data.discountType === 'percentage' ? `${data.value}% chegirma` : `${formatPrice(data.value)} chegirma`} qo'llandi!`);
    } catch (err: any) {
      setPromoError(err.message || 'Xato promokod');
      setActivePromo(null);
    }
  };

  const handleCheckout = async () => {
    if (!token) {
      setCheckoutError('Xarid qilish uchun avval tizimga kiring!');
      return;
    }
    if (!address.trim()) {
      setCheckoutError('Yetkazib berish manzilini kiriting!');
      return;
    }
    if (!hydratedItems.length) {
      setCheckoutError('Savat bo\'sh!');
      return;
    }

    setIsSubmitting(true);
    setCheckoutError('');

    try {
      const checkoutPayload = {
        address,
        paymentMethod,
        items: hydratedItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.product!.price,
          discountPrice: item.product!.discountPrice
        })),
        totalAmount: grandTotal
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(checkoutPayload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Buyurtma yaratishda xatolik yuz berdi');
      }

      onCheckoutSuccess(data);
    } catch (err: any) {
      setCheckoutError(err.message || 'Xatolik yuz berdi');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      <div 
        id="cart-sidebar"
        className={`w-full max-w-lg h-full flex flex-col justify-between shadow-2xl border-l transition-all duration-300 animate-slide-in ${
          isDarkMode 
            ? 'bg-brand-bg border-brand-primary/30 text-white' 
            : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        {/* Header */}
        <div className={`px-6 py-5 flex items-center justify-between border-b ${
          isDarkMode ? 'bg-brand-card border-brand-primary/20' : 'bg-slate-50 border-slate-100'
        }`}>
          <div className="flex items-center gap-2">
            <span className="font-black text-sm uppercase tracking-wider text-brand-gold italic">Sizning savatingiz</span>
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brand-primary/25 text-blue-300 border border-brand-primary/20">
              {hydratedItems.length} mahsulot
            </span>
          </div>
          <button 
            onClick={onClose}
            className={`p-1.5 rounded-xl transition-all ${
              isDarkMode ? 'hover:bg-brand-primary/20 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {checkoutError && (
            <div className="rounded-xl bg-red-950/40 border border-red-500/20 p-3 text-xs text-red-200 font-bold">
              {checkoutError}
            </div>
          )}

          {hydratedItems.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <span className="text-4xl mb-3 animate-bounce">🛒</span>
              <p className="text-sm font-black uppercase tracking-wider text-slate-400">Savat bo'sh</p>
              <p className="text-xs text-slate-500 mt-1 font-semibold">Marketdan kerakli tovarlarni savatga qo'shing</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Items List */}
              <div className="space-y-3">
                {hydratedItems.map((item) => {
                  const product = item.product!;
                  const price = product.discountPrice || product.price;
                  return (
                    <div 
                      key={item.id}
                      className={`flex gap-3 p-3 rounded-2xl border transition-all ${
                        isDarkMode ? 'bg-brand-card/30 border-brand-primary/10 hover:border-brand-primary/35' : 'bg-slate-50 border-slate-100'
                      }`}
                    >
                      <img 
                        src={product.images[0]} 
                        alt={product.name} 
                        className="h-16 w-16 rounded-xl object-cover border border-brand-primary/10" 
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <h5 className="font-black text-sm uppercase italic leading-tight truncate">{product.name}</h5>
                          <span className="text-xs text-brand-gold font-black italic tracking-tight">{formatPrice(price)}</span>
                        </div>

                        {/* Qty and Trash */}
                        <div className="flex items-center justify-between mt-1">
                          <div className={`flex items-center rounded-lg border text-xs ${
                            isDarkMode ? 'border-brand-primary/30 bg-brand-card/20' : 'border-slate-200'
                          }`}>
                            <button
                              onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                              className="px-2 py-1 font-black hover:bg-slate-700/20"
                            >
                              -
                            </button>
                            <span className="px-2.5 py-1 font-black">{item.quantity}</span>
                            <button
                              onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                              className="px-2 py-1 font-black hover:bg-slate-700/20"
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => onRemoveItem(item.id)}
                            className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                            title="O'chirish"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Promo Code panel */}
              <div className={`p-4 rounded-2xl border ${
                isDarkMode ? 'bg-brand-card/50 border-brand-primary/20' : 'bg-slate-50 border-slate-100'
              }`}>
                <label className="block text-[10px] font-black text-brand-gold mb-1.5 uppercase tracking-widest italic">Promokodingiz bormi?</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute inset-y-0 left-3 my-auto h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={promoCodeInput}
                      onChange={(e) => setPromoCodeInput(e.target.value)}
                      placeholder="Masalan: YANGI20"
                      className={`w-full rounded-xl pl-9 pr-3 py-2 text-xs uppercase focus:outline-none ${
                        isDarkMode ? 'bg-brand-bg border border-brand-primary/30 text-white placeholder-blue-300/20 focus:border-brand-gold' : 'bg-white border border-slate-200 text-slate-800'
                      }`}
                    />
                  </div>
                  <button
                    onClick={handleValidatePromo}
                    className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-brand-primary hover:bg-brand-gold text-white hover:text-brand-bg transition-colors focus:outline-none"
                  >
                    Kiritish
                  </button>
                </div>
                {promoError && <p className="text-[11px] text-red-400 mt-1 font-bold">{promoError}</p>}
                {promoSuccess && <p className="text-[11px] text-emerald-400 mt-1 font-black flex items-center gap-1"><Sparkles className="h-3 w-3" /> {promoSuccess}</p>}
                <div className="mt-2 text-[10px] text-slate-500 font-semibold leading-relaxed">
                  Siz uchun test promokodlar: <span className="font-bold text-brand-gold">YANGI20</span> (20% chegirma) yoki <span className="font-bold text-brand-gold">PREMIUM50</span> (50 000 so'm chegirma).
                </div>
              </div>

              {/* Shipping Details */}
              <div className="space-y-3 pt-3 border-t border-brand-primary/10">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-brand-gold italic">Yetkazib berish</h4>
                
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">Manzil:</label>
                  <div className="relative">
                    <MapPin className="absolute inset-y-0 left-3.5 my-auto h-4.5 w-4.5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Viloyat, shahar/tuman, ko'cha, uy/kvartira raqami..."
                      className={`w-full rounded-xl pl-10 pr-3 py-2.5 text-xs focus:outline-none ${
                        isDarkMode ? 'bg-brand-card border border-brand-primary/30 text-white placeholder-blue-300/30 focus:border-brand-gold' : 'bg-slate-100 border border-slate-200 text-slate-800'
                      }`}
                    />
                  </div>
                </div>

                {/* Payment option */}
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">To'lov usuli:</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border p-2.5 text-xs font-black transition-all focus:outline-none ${
                        paymentMethod === 'card'
                          ? 'border-brand-primary bg-brand-primary/15 text-blue-400'
                          : 'border-brand-primary/20 hover:border-brand-primary/45 text-slate-400'
                      }`}
                    >
                      <CreditCard className="h-4 w-4" />
                      <span>Plastik Karta</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cash')}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border p-2.5 text-xs font-black transition-all focus:outline-none ${
                        paymentMethod === 'cash'
                          ? 'border-brand-primary bg-brand-primary/15 text-blue-400'
                          : 'border-brand-primary/20 hover:border-brand-primary/45 text-slate-400'
                      }`}
                    >
                      <DollarSign className="h-4 w-4" />
                      <span>Naqd Pul (Qabulda)</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Checkout Summary Footer */}
        {hydratedItems.length > 0 && (
          <div className={`px-6 py-5 border-t space-y-4 shrink-0 ${
            isDarkMode ? 'bg-brand-card border-brand-primary/25' : 'bg-slate-50 border-slate-100 shadow-inner'
          }`}>
            <div className="space-y-1.5 text-xs font-bold">
              <div className="flex justify-between">
                <span className="text-slate-400">Oraliq jami:</span>
                <span className="text-slate-200">{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Chegirma:</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-400">Yetkazib berish (Tezkor):</span>
                <span className="text-emerald-400 font-black uppercase text-[9px] tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">Bepul</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-brand-primary/15">
                <span className="font-black text-sm uppercase tracking-wider">Umumiy to'lov:</span>
                <span className="font-black text-lg text-brand-gold italic">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            {token ? (
              <button
                onClick={handleCheckout}
                disabled={isSubmitting}
                className="w-full rounded-xl bg-brand-primary hover:bg-brand-gold text-white hover:text-brand-bg font-black uppercase tracking-widest py-3.5 shadow-lg shadow-brand-bg/80 transition-all hover:-translate-y-0.5 focus:outline-none disabled:opacity-50 text-xs italic"
              >
                {isSubmitting ? 'Rasmiylashtirilmoqda...' : 'Buyurtma berish'}
              </button>
            ) : (
              <div className="p-3.5 rounded-xl bg-brand-gold/10 border border-brand-gold/20 text-brand-gold text-xs font-black uppercase tracking-wider text-center italic">
                Sotib olish uchun avval tizimga kiring!
              </div>
            )}

            <div className="flex items-center justify-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              <span>Xavfsiz va kafolatlangan tranzaksiyalar</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
