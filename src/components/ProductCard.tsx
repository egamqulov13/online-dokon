import { Heart, Star, ShoppingCart, Percent } from 'lucide-react';
import { Product } from '../types';
import { formatPrice, calculateDiscount } from '../utils';

interface ProductCardProps {
  key?: string;
  product: Product;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onAddToCart: () => void | Promise<void>;
  onViewDetail: () => void;
  isDarkMode: boolean;
}

export default function ProductCard({
  product,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onViewDetail,
  isDarkMode
}: ProductCardProps) {
  const discountPercent = product.discountPrice 
    ? calculateDiscount(product.price, product.discountPrice) 
    : 0;

  const displayPrice = product.discountPrice || product.price;

  return (
    <div className={`group relative rounded-2xl border flex flex-col justify-between overflow-hidden transition-all duration-300 hover:shadow-xl ${
      isDarkMode 
        ? 'bg-brand-card border-brand-primary/15 text-white hover:border-brand-primary/40 hover:shadow-brand-bg/50' 
        : 'bg-white border-slate-100 text-slate-800 hover:shadow-slate-200/60'
    }`}>
      {/* Product Image Frame */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-950/20 shrink-0">
        <img
          src={product.images[0]}
          alt={product.name}
          onClick={onViewDetail}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 cursor-pointer"
        />

        {/* Wishlist toggle absolute button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className={`absolute top-3 right-3 z-10 h-8 w-8 flex items-center justify-center rounded-xl backdrop-blur-md shadow-md transition-all ${
            isFavorite 
              ? 'bg-red-500 text-white animate-pulse' 
              : 'bg-black/30 hover:bg-black/50 text-white/90 hover:text-white'
          }`}
        >
          <Heart className={`h-4.5 w-4.5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        {/* Discount Badge */}
        {product.discountPrice && (
          <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 rounded-lg bg-brand-gold text-brand-bg px-2 py-1 text-[10px] font-black uppercase tracking-wider shadow-md border border-brand-gold/50 italic">
            <Percent className="h-3 w-3 shrink-0" />
            <span>{discountPercent}% Chegirma</span>
          </div>
        )}
      </div>

      {/* Product Details Section */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5">
          {/* Category/Rating */}
          <div className="flex items-center gap-2 text-xs">
            <div className="flex items-center text-brand-gold">
              <Star className="h-3.5 w-3.5 fill-current" />
              <span className="ml-1 font-black">{product.rating}</span>
            </div>
            <span className="text-slate-500">|</span>
            <span className={`font-bold uppercase tracking-wider text-[10px] ${isDarkMode ? 'text-blue-300' : 'text-slate-500'}`}>
              {product.salesCount} sotildi
            </span>
          </div>

          {/* Product Title */}
          <h4
            onClick={onViewDetail}
            className={`font-black text-sm tracking-tight line-clamp-2 leading-tight cursor-pointer hover:underline uppercase italic ${
              isDarkMode ? 'text-slate-100 hover:text-brand-gold' : 'text-slate-800 hover:text-brand-primary'
            }`}
            title={product.name}
          >
            {product.name}
          </h4>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-4 pt-3 border-t border-brand-primary/10 flex items-end justify-between gap-2">
          <div className="space-y-0.5">
            {product.discountPrice && (
              <span className="block text-[10px] line-through text-slate-500 leading-none font-bold">
                {formatPrice(product.price)}
              </span>
            )}
            <span className="block font-black text-base sm:text-lg leading-none text-brand-gold italic tracking-tight">
              {formatPrice(displayPrice)}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart();
            }}
            disabled={product.stock === 0}
            className={`h-9 w-9 flex items-center justify-center rounded-xl transition-all shadow-md focus:outline-none ${
              product.stock === 0
                ? 'bg-slate-700/50 text-slate-500 cursor-not-allowed'
                : 'bg-brand-primary hover:bg-brand-gold hover:text-brand-bg text-white hover:scale-105 active:scale-95'
            }`}
            title={product.stock === 0 ? "Tugagan" : "Savatga qo'shish"}
          >
            <ShoppingCart className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
