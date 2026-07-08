import React, { useState, useEffect } from 'react';
import { X, Star, ShoppingCart, ShieldAlert, BadgeCheck, MessageSquarePlus } from 'lucide-react';
import { Product, Review, User } from '../types';
import { formatPrice, calculateDiscount } from '../utils';

interface ProductDetailModalProps {
  product: Product;
  user: User | null;
  onClose: () => void;
  onAddToCart: (qty: number) => void;
  isDarkMode: boolean;
  token: string | null;
}

export default function ProductDetailModal({
  product,
  user,
  onClose,
  onAddToCart,
  isDarkMode,
  token
}: ProductDetailModalProps) {
  const [activeImage, setActiveImage] = useState(product.images[0]);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [error, setError] = useState('');

  // Fetch reviews for this product
  const fetchReviews = async () => {
    try {
      const response = await fetch(`/api/products/${product.id}/reviews`);
      if (response.ok) {
        const data = await response.json();
        setReviews(data);
      }
    } catch (e) {
      console.error('Error fetching reviews:', e);
    }
  };

  useEffect(() => {
    fetchReviews();
    setActiveImage(product.images[0]);
    setQuantity(1);
    setError('');
  }, [product]);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError('Sharh yozish uchun avval tizimga kiring!');
      return;
    }
    if (!reviewText.trim()) {
      setError('Sharh matnini kiriting!');
      return;
    }

    setIsSubmittingReview(true);
    setError('');

    try {
      const response = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rating, text: reviewText })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Sharh yuborishda xatolik');
      }

      setReviewText('');
      setRating(5);
      fetchReviews();
    } catch (err: any) {
      setError(err.message || 'Xatolik yuz berdi');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const discountPercent = product.discountPrice 
    ? calculateDiscount(product.price, product.discountPrice) 
    : 0;

  const displayPrice = product.discountPrice || product.price;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div 
        className={`w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl border transition-all my-8 ${
          isDarkMode 
            ? 'bg-brand-bg border-brand-primary/30 text-white' 
            : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        {/* Modal Header */}
        <div className={`flex items-center justify-between px-6 py-4 border-b ${
          isDarkMode ? 'bg-brand-card border-brand-primary/20' : 'bg-slate-50 border-slate-100'
        }`}>
          <span className="font-black text-xs uppercase tracking-[0.2em] text-brand-gold italic">Mahsulot tafsilotlari</span>
          <button 
            onClick={onClose}
            className={`p-1.5 rounded-xl transition-all ${
              isDarkMode ? 'hover:bg-brand-primary/20 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-800'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 md:p-8 space-y-8">
          {/* Main Grid: Images & Basic Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            
            {/* Visual Panel: Large image and Thumbnails */}
            <div className="space-y-3">
              <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-950/25 border border-brand-primary/10">
                <img 
                  src={activeImage} 
                  alt={product.name} 
                  className="h-full w-full object-cover" 
                />
                {product.discountPrice && (
                  <span className="absolute top-4 left-4 bg-brand-gold text-brand-bg px-2.5 py-1 rounded-lg text-[10px] font-black border border-brand-gold/40 shadow-md uppercase tracking-wider italic">
                    {discountPercent}% CHEGIRMA
                  </span>
                )}
              </div>

              {/* Thumbnails list */}
              {product.images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(img)}
                      className={`h-16 w-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                        activeImage === img 
                          ? 'border-brand-gold scale-95' 
                          : 'border-brand-primary/20 hover:border-brand-primary/50'
                      }`}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Buy & Info Panel */}
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-brand-gold">
                  <div className="flex items-center">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="ml-1 text-sm font-black">{product.rating}</span>
                  </div>
                  <span className="text-slate-500">|</span>
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">{reviews.length} sharh</span>
                </div>

                <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-snug uppercase italic">
                  {product.name}
                </h2>
                
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  product.stock > 0 
                    ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                    : 'bg-red-500/10 text-red-500 border border-red-500/20'
                }`}>
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {product.stock > 0 ? `Omborda: ${product.stock} dona bor` : 'Zaxira tugagan'}
                </span>
              </div>

              {/* Price Panel */}
              <div className={`p-4 rounded-2xl border ${
                isDarkMode ? 'bg-brand-card/40 border-brand-primary/20' : 'bg-slate-50 border-slate-100'
              }`}>
                <div className="text-[10px] text-slate-500 mb-1 font-black uppercase tracking-wider italic">Sotish narxi:</div>
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-black text-brand-gold italic">
                    {formatPrice(displayPrice)}
                  </span>
                  {product.discountPrice && (
                    <span className="text-sm line-through text-slate-500 font-bold">
                      {formatPrice(product.price)}
                    </span>
                  )}
                </div>
                {product.discountPrice && (
                  <div className="text-[11px] text-emerald-500 font-black uppercase tracking-wider italic mt-1.5">
                    Siz tejaysiz: {formatPrice(product.price - product.discountPrice)}
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <h4 className="text-[10px] font-black uppercase tracking-[0.15em] text-brand-gold italic">Mahsulot tavsifi</h4>
                <p className="text-sm leading-relaxed text-slate-300">
                  {product.description || "Mahsulot bo'yicha batafsil ma'lumot kiritilmagan."}
                </p>
              </div>

              {/* Quantity selector & CTA */}
              {product.stock > 0 ? (
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">Miqdor:</span>
                    <div className={`flex items-center rounded-xl border ${
                      isDarkMode ? 'border-brand-primary/30 bg-brand-card/20' : 'border-slate-200'
                    }`}>
                      <button
                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                        className="px-3.5 py-1.5 font-bold hover:bg-slate-700/20 transition-colors"
                      >
                        -
                      </button>
                      <span className="px-4 py-1.5 font-black text-sm">{quantity}</span>
                      <button
                        onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                        className="px-3.5 py-1.5 font-bold hover:bg-slate-700/20 transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onAddToCart(quantity);
                      onClose();
                    }}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand-primary hover:bg-brand-gold text-white hover:text-brand-bg font-black uppercase tracking-widest py-3.5 px-6 shadow-xl shadow-brand-bg/80 transition-all hover:-translate-y-0.5 active:translate-y-0 text-xs italic"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    <span>Savatga qo'shish — {formatPrice(displayPrice * quantity)}</span>
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-red-950/20 border border-red-500/20 text-red-400 text-xs font-black uppercase tracking-wider text-center italic">
                  Xurmatli mijoz, bu mahsulot hozirda sotuvda mavjud emas.
                </div>
              )}

            </div>
          </div>

          {/* Reviews section (Reviews & Post Form) */}
          <div className="border-t border-brand-primary/20 pt-8 space-y-6">
            <h3 className="text-base font-black text-brand-gold uppercase tracking-wider italic flex items-center gap-2">
              Xaridorlar fikrlari ({reviews.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              
              {/* Reviews List */}
              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
                {reviews.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4">Bu mahsulotga hali fikr bildirilmagan. Birinchi bo'lib fikr qoldiring!</p>
                ) : (
                  reviews.map((rev) => (
                    <div 
                      key={rev.id}
                      className={`p-4 rounded-2xl border ${
                        isDarkMode ? 'bg-brand-card/30 border-brand-primary/15' : 'bg-slate-50 border-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-black text-xs text-slate-200 uppercase tracking-wider italic">{rev.userName}</span>
                        <div className="flex items-center text-brand-gold">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-3 w-3 ${i < rev.rating ? 'fill-current animate-pulse' : 'text-slate-600'}`} 
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-semibold">{rev.text}</p>
                      <span className="block text-[10px] text-slate-500 text-right mt-1.5 font-bold">
                        {new Date(rev.createdAt).toLocaleDateString('uz-UZ')}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {/* Review Post Form */}
              <div className={`p-5 rounded-2xl border ${
                isDarkMode ? 'bg-brand-card/50 border-brand-primary/20' : 'bg-slate-50 border-slate-100'
              }`}>
                <h4 className="font-black text-xs uppercase tracking-wider mb-3 flex items-center gap-2 italic text-brand-gold">
                  <MessageSquarePlus className="h-4.5 w-4.5 text-brand-primary" />
                  Fikr qoldirish
                </h4>

                {error && (
                  <div className="mb-3 rounded-xl bg-red-950/40 border border-red-500/20 p-2.5 text-xs text-red-200 flex items-start gap-1.5">
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
                    <span>{error}</span>
                  </div>
                )}

                {token ? (
                  <form onSubmit={handleAddReview} className="space-y-4">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-1.5">Baho bering:</label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setRating(star)}
                            className="p-1 focus:outline-none transition-transform active:scale-90"
                          >
                            <Star className={`h-6 w-6 ${
                              star <= rating ? 'fill-brand-gold text-brand-gold' : 'text-slate-600'
                            }`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-1">Munosabatingiz</label>
                      <textarea
                        required
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Mahsulot haqida fikringizni yozing..."
                        rows={3}
                        className="w-full rounded-xl bg-brand-bg border border-brand-primary/30 px-3.5 py-2 text-sm text-white placeholder-blue-300/30 focus:border-brand-gold focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingReview}
                      className="w-full rounded-xl bg-brand-gold hover:bg-yellow-400 text-brand-bg font-black py-2.5 text-xs uppercase tracking-widest shadow-md transition-colors italic"
                    >
                      {isSubmittingReview ? 'Yuborilmoqda...' : 'Fikrni yuborish'}
                    </button>
                  </form>
                ) : (
                  <div className="py-6 text-center">
                    <p className="text-xs text-slate-400 mb-3 font-semibold">Fikr qoldirish va baho berish uchun avval hisobingizga kiring!</p>
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
