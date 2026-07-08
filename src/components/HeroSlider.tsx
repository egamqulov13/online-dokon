import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Flame, ShieldCheck, Zap } from 'lucide-react';

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  badge: string;
  badgeIcon: any;
  buttonText: string;
  image: string;
  gradient: string;
}

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides: Slide[] = [
    {
      id: 1,
      title: "Yilning eng katta texnologik chegirmalari",
      subtitle: "Smartfonlar, noutbuklar va maishiy texnikalarga 20% gacha cheksiz chegirmalar! 'YANGI20' promokodi bilan yanada ko'proq tejang.",
      badge: "Kunning aksiyasi",
      badgeIcon: Flame,
      buttonText: "Xarid qilish",
      image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80",
      gradient: "from-brand-primary via-brand-card/90 to-brand-bg/40"
    },
    {
      id: 2,
      title: "Premium darajadagi qulaylik va sifat",
      subtitle: "Barcha narsalar bir joyda. Tezkor yetkazib berish, 100% kafolatlangan to'lov va oson qaytarish tizimi.",
      badge: "Kafolatli Xizmat",
      badgeIcon: ShieldCheck,
      buttonText: "Batafsil ko'rish",
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80",
      gradient: "from-brand-primary/90 via-brand-card to-brand-bg/30"
    },
    {
      id: 3,
      title: "Tezkor Yetkazib berish xizmati",
      subtitle: "Butun O'zbekiston bo'ylab uyingizgacha atigi 24 soat ichida mutlaqo bepul yetkazamiz!",
      badge: "Tezkor va Bepul",
      badgeIcon: Zap,
      buttonText: "Katalogga o'tish",
      image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&auto=format&fit=crop&q=80",
      gradient: "from-brand-card via-brand-primary/80 to-brand-bg/50"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="relative h-[280px] sm:h-[350px] md:h-[400px] w-full overflow-hidden rounded-3xl border border-brand-primary/20 shadow-2xl">
      {/* Slides wrapper */}
      <div className="relative h-full w-full">
        {slides.map((slide, index) => {
          const BadgeIcon = slide.badgeIcon;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 h-full w-full transition-all duration-1000 ease-in-out ${
                index === currentSlide 
                  ? 'opacity-100 scale-100 pointer-events-auto z-10' 
                  : 'opacity-0 scale-95 pointer-events-none z-0'
              }`}
            >
              {/* Background gradient & Image overlay */}
              <div className={`absolute inset-0 bg-gradient-to-r ${slide.gradient} z-10`} />
              <img
                src={slide.image}
                alt={slide.title}
                className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-overlay transition-transform duration-[10000ms] ease-out"
                style={{ transform: index === currentSlide ? 'scale(1.1)' : 'scale(1.0)' }}
              />

              {/* Content panel */}
              <div className="absolute inset-y-0 left-0 w-full md:w-[65%] z-20 flex flex-col justify-center px-8 md:px-16 text-left">
                {/* Badge */}
                <div className="flex items-center gap-1.5 self-start px-3.5 py-1.5 rounded-lg text-[10px] font-black bg-brand-gold text-brand-bg border border-brand-gold/30 mb-4 uppercase tracking-wider italic">
                  <BadgeIcon className="h-4.5 w-4.5" />
                  <span>{slide.badge}</span>
                </div>

                {/* Title */}
                <h2 className="text-2xl sm:text-3xl md:text-5xl font-display font-black tracking-tight text-white mb-3 max-w-lg leading-tight md:leading-none uppercase italic">
                  {slide.title}
                </h2>

                {/* Subtitle */}
                <p className="text-slate-300 text-xs sm:text-sm md:text-base max-w-md mb-6 leading-relaxed opacity-90 font-semibold">
                  {slide.subtitle}
                </p>

                {/* Button */}
                <div>
                  <button className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest bg-brand-primary hover:bg-brand-gold text-white hover:text-brand-bg shadow-lg shadow-brand-bg/80 transition-all hover:-translate-y-0.5 focus:outline-none">
                    {slide.buttonText}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Slider controls */}
      <button
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-30 h-11 w-11 flex items-center justify-center rounded-xl bg-black/30 hover:bg-black/60 border border-white/10 text-white/70 hover:text-white transition-all backdrop-blur-sm"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 h-11 w-11 flex items-center justify-center rounded-xl bg-black/30 hover:bg-black/60 border border-white/10 text-white/70 hover:text-white transition-all backdrop-blur-sm"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Carousel bullets */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-2.5 rounded-full transition-all ${
              index === currentSlide ? 'w-8 bg-brand-gold' : 'w-2.5 bg-white/40'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
