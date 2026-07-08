import { Category } from '../types';

interface CategoryBarProps {
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (id: string | null) => void;
  isDarkMode: boolean;
}

export default function CategoryBar({
  categories,
  selectedCategoryId,
  onSelectCategory,
  isDarkMode
}: CategoryBarProps) {
  return (
    <div className="space-y-4">
      <span className="text-brand-gold text-xs font-black uppercase tracking-[0.2em] block">
        Kategoriyalar bo'yicha saralash
      </span>
      
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none shrink-0">
        <button
          onClick={() => onSelectCategory(null)}
          className={`flex items-center gap-2 px-4.5 py-3 rounded-2xl border font-black text-xs uppercase tracking-wider shrink-0 transition-all focus:outline-none ${
            selectedCategoryId === null
              ? 'bg-brand-gold text-brand-bg border-brand-gold/50 shadow-md italic'
              : isDarkMode
              ? 'bg-brand-card border-brand-primary/20 hover:border-brand-primary/50 text-slate-200 hover:text-white'
              : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
          }`}
        >
          <span>Barcha Mahsulotlar</span>
        </button>

        {categories.map((cat) => {
          const isActive = selectedCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`flex items-center gap-2.5 px-4.5 py-2.5 rounded-2xl border font-black text-xs uppercase tracking-wider shrink-0 transition-all focus:outline-none ${
                isActive
                  ? 'bg-brand-gold text-brand-bg border-brand-gold/50 shadow-md italic'
                  : isDarkMode
                  ? 'bg-brand-card border-brand-primary/20 hover:border-brand-primary/50 text-slate-200 hover:text-white'
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
              }`}
            >
              <img 
                src={cat.image} 
                alt="" 
                className="h-6 w-6 rounded-lg object-cover border border-brand-primary/10" 
              />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
