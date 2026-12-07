import React, { useState, useEffect, useRef } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Menu, 
  X, 
  Lock, 
  ChevronDown,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { SiteSettings, SliderItem, NavMenuItem, NavSubItem } from '../types';
import { defaultNavMenuItems } from '../data/defaultCollegeData';

interface HeaderProps {
  settings: SiteSettings;
  sliders?: SliderItem[];
  menuItems?: NavMenuItem[];
  onOpenAdmin: () => void;
  onNavigate: (sectionOrSlug: string) => void;
  isAdminLoggedIn?: boolean;
  currentSlug?: string | null;
}

export const Header: React.FC<HeaderProps> = ({ 
  settings, 
  sliders,
  menuItems,
  onOpenAdmin, 
  onNavigate, 
  isAdminLoggedIn,
  currentSlug 
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>(null);
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fallbackSlides = [
    {
      id: 'slide-1',
      title: "কেন্দ্রীয় গ্রন্থাগার",
      subtitle: "জ্ঞানের আলোয় উদ্ভাসিত রাজশাহী কোর্ট কলেজের আধুনিক পাঠাগার",
      bgImage: settings.libraryImageUrl || "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80",
      order: 1
    },
    {
      id: 'slide-2',
      title: "ডিজিটাল ক্যাম্পাস ও আইসিটি ল্যাব",
      subtitle: "আধুনিক কম্পিউটার ল্যাব এবং প্রযুক্তিভিত্তিক স্মার্ট ক্লাসরুম",
      bgImage: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
      order: 2
    },
    {
      id: 'slide-3',
      title: "বিজ্ঞানাগার ও গবেষণা",
      subtitle: "পদার্থ, রসায়ন, জীববিজ্ঞান ও আইসিটি ব্যাবহারিক ল্যাবরেটরি",
      bgImage: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80",
      order: 3
    }
  ];

  const activeSlides = (sliders && sliders.length > 0) ? sliders : fallbackSlides;

  // Auto-advance header slider every 5 seconds
  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % activeSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % activeSlides.length);
  };

  const prevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const handleMouseEnter = (itemId: string) => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setOpenDropdownId(itemId);
  };

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setOpenDropdownId(null);
    }, 150);
  };

  // Sort and filter menu items according to Super Admin configured order
  const activeNavItems = (menuItems && menuItems.length > 0 ? menuItems : defaultNavMenuItems)
    .filter(m => m.enabled)
    .sort((a, b) => a.order - b.order);

  const handleSubItemClick = (slug: string) => {
    setOpenDropdownId(null);
    setMobileMenuOpen(false);
    onNavigate(slug);
  };

  return (
    <header className="w-full bg-white shadow-xs select-none relative z-30">
      {/* Top Utility Strip with Custom Fields & Contact */}
      <div className="w-full bg-[var(--theme-dark)] text-white/70 text-[11px] px-4 py-1.5 border-b border-[var(--theme-dark)] hidden sm:flex items-center justify-between">
        <div className="flex items-center gap-4 flex-wrap">
          <span>EIIN: <strong className="text-white font-mono">{settings.eiin}</strong></span>
          <span>কলেজ কোড: <strong className="text-white font-mono">{settings.collegeCode}</strong></span>
          {settings.customFields
            ?.filter(f => f.displayLocation === 'header' || f.displayLocation === 'both')
            .map(f => (
              <span key={f.id} className="border-l border-[var(--theme-primary)] pl-3">
                {f.title}: <strong className="text-[var(--theme-accent)]">{f.value}</strong>
              </span>
            ))}
        </div>
        <div className="flex items-center gap-3">
          <span>হটলাইন: <strong className="text-[var(--theme-accent)] font-mono">{settings.phone.split(',')[0]}</strong></span>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-[10px] bg-[var(--theme-primary)] hover:opacity-90 text-white px-2 py-0.5 rounded font-semibold transition-colors cursor-pointer"
          >
            {isAdminLoggedIn ? 'ড্যাশবোর্ড' : 'কলেজ লগইন'}
          </button>
        </div>
      </div>

      {/* Top Slider Hero Banner (Auto-rotates every 5 seconds) */}
      <div className="relative w-full h-[220px] sm:h-[260px] md:h-[300px] overflow-hidden bg-[var(--theme-dark)]">
        {activeSlides.map((slide, idx) => (
          <div
            key={slide.id || idx}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === activeSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {/* Background Image with Overlay */}
            <img
              src={slide.bgImage}
              alt={slide.title}
              className="w-full h-full object-cover object-center filter brightness-[0.65]"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 to-black/30" />

            {/* Central Institutional Branding & Floating Title */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 z-20">
              {/* College Logo / Monogram */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-22 md:h-22 rounded-full p-1 bg-white/95 shadow-xl border-2 border-[var(--theme-accent)] mb-2 flex items-center justify-center transform hover:scale-105 transition-transform overflow-hidden">
                {settings.logoUrl ? (
                  <img src={settings.logoUrl} alt={settings.collegeNameBn} className="w-full h-full object-contain rounded-full" />
                ) : (
                  <div className="w-full h-full rounded-full border border-[var(--theme-primary)] flex flex-col items-center justify-center text-[var(--theme-dark)] p-1">
                    <span className="text-[10px] sm:text-xs font-bold leading-none">RCC</span>
                    <span className="text-[7px] text-gray-500 font-serif leading-none mt-0.5">ESTD 1984</span>
                    <span className="text-[8px] sm:text-[9px] font-bold text-[var(--theme-accent)] leading-none mt-0.5">রাজশাহী</span>
                  </div>
                )}
              </div>

              {/* Main Institution Bengali Title */}
              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold text-white tracking-wide drop-shadow-md font-serif">
                {settings.collegeNameBn}
              </h1>

              {/* English Subtitle */}
              <h2 className="text-xs sm:text-sm md:text-base font-medium text-white/70 mt-0.5 drop-shadow tracking-wider">
                {settings.collegeNameEn}
              </h2>

              {/* Current Slide Label Tag */}
              <div className="mt-2.5 inline-flex items-center space-x-2 bg-[var(--theme-dark)] backdrop-blur-xs border border-[var(--theme-primary)] px-3.5 py-0.5 rounded-full text-xs text-[var(--theme-accent)] font-semibold shadow-md">
                <span className="w-2 h-2 rounded-full bg-[var(--theme-accent)] animate-pulse"></span>
                <span className="truncate max-w-xs">{slide.title}</span>
              </div>
            </div>
          </div>
        ))}

        {/* Slide Indicator Dots */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex space-x-1.5">
          {activeSlides.map((_, dotIdx) => (
            <button
              key={dotIdx}
              onClick={() => setActiveSlide(dotIdx)}
              className={`w-2 h-2 rounded-full transition-all ${
                dotIdx === activeSlide ? 'w-6 bg-[var(--theme-accent)]' : 'bg-white/50 hover:bg-white'
              }`}
              aria-label={`Slide ${dotIdx + 1}`}
            />
          ))}
        </div>

        {/* Carousel Controls Left / Right */}
        <button 
          onClick={prevSlide}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 md:w-10 md:h-10 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center transition-all cursor-pointer"
          aria-label="Previous Slide"
        >
          <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
        </button>
        <button 
          onClick={nextSlide}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 md:w-10 md:h-10 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center transition-all cursor-pointer"
          aria-label="Next Slide"
        >
          <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
        </button>
      </div>

      {/* Main Navigation Bar with Dynamic Submenu Dropdowns */}
      <nav className="w-full bg-[var(--theme-dark)] text-white text-xs sm:text-sm font-medium shadow-md border-b-2 border-[var(--theme-accent)]">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 flex items-center justify-between">
          
          {/* Desktop Nav Items */}
          <div className="hidden lg:flex items-center space-x-0.5 overflow-visible py-0.5">
            {activeNavItems.map((item) => {
              const hasSub = Boolean(item.subItems && item.subItems.length > 0);
              const isOpen = openDropdownId === item.id;
              const isStudentMenu = item.key === 'students';
              const isHome = item.key === 'home';

              return (
                <div 
                  key={item.id} 
                  className="relative group"
                  onMouseEnter={() => handleMouseEnter(item.id)}
                  onMouseLeave={handleMouseLeave}
                >
                  <button
                    onClick={() => {
                      if (hasSub) {
                        setOpenDropdownId(isOpen ? null : item.id);
                      } else {
                        onNavigate(item.key);
                      }
                    }}
                    className={`px-3 py-2.5 transition-all whitespace-nowrap text-xs md:text-sm flex items-center gap-1 font-semibold rounded-t ${
                      isStudentMenu
                        ? 'bg-[var(--theme-accent)] text-[var(--theme-dark)] hover:bg-[var(--theme-accent)] font-bold shadow-xs'
                        : isHome
                        ? 'text-[var(--theme-accent)] hover:bg-[var(--theme-primary)] font-bold'
                        : isOpen
                        ? 'bg-[var(--theme-primary)] text-[var(--theme-accent)]'
                        : 'text-gray-100 hover:bg-[var(--theme-primary)] hover:text-white'
                    }`}
                  >
                    <span>{item.labelBn}</span>
                    {hasSub && (
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                    )}
                  </button>

                  {/* Dropdown Popover Menu */}
                  {hasSub && isOpen && (
                    <div 
                      className="absolute left-0 top-full w-64 bg-white rounded-b-lg shadow-2xl border-t-2 border-[var(--theme-accent)] border-x border-b border-gray-200 py-1.5 z-50 text-gray-800 animate-in fade-in slide-in-from-top-1 duration-150"
                      onMouseEnter={() => handleMouseEnter(item.id)}
                      onMouseLeave={handleMouseLeave}
                    >
                      {item.subItems!.filter(s => s.isVisible !== false).map((sub, sIdx) => (
                        <button
                          key={sub.id || sIdx}
                          onClick={() => handleSubItemClick(sub.slug)}
                          className="w-full text-left px-3.5 py-2 text-xs hover:bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] hover:text-[var(--theme-dark)] transition-colors flex items-center justify-between group/sub border-b border-gray-50 last:border-none"
                        >
                          <span className="font-semibold text-gray-800 group-hover/sub:text-[var(--theme-dark)]">
                            {sub.labelBn}
                          </span>
                          <span className="text-[10px] text-[var(--theme-primary)] opacity-0 group-hover/sub:opacity-100 transition-opacity">
                            দেখুন &rarr;
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* College Login Action Button */}
          <div className="flex items-center space-x-2 py-1.5 ml-auto">
            <button
              onClick={onOpenAdmin}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-linear-to-r from-[var(--theme-accent)] to-[var(--theme-accent)] hover:from-[var(--theme-accent)] hover:to-[var(--theme-accent)] text-[var(--theme-dark)] rounded-md text-xs font-bold shadow-xs transition-all hover:shadow cursor-pointer"
              title="কলেজ লগইন ও প্রশাসনিক কন্ট্রোল প্যানেল"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>কলেজ লগইন</span>
              {isAdminLoggedIn && (
                <span className="w-2 h-2 rounded-full bg-[var(--theme-primary)] ring-2 ring-white animate-pulse" title="লগইন সক্রিয়"></span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 text-white hover:bg-[var(--theme-primary)] rounded-md"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu with Accordion Submenus */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[var(--theme-primary)] bg-[var(--theme-dark)] py-2 px-3 space-y-1 text-xs">
            {activeNavItems.map((item) => {
              const hasSub = Boolean(item.subItems && item.subItems.length > 0);
              const isExpanded = mobileExpandedId === item.id;

              return (
                <div key={item.id} className="border-b border-[var(--theme-primary)] pb-1">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => {
                        if (hasSub) {
                          setMobileExpandedId(isExpanded ? null : item.id);
                        } else {
                          onNavigate(item.key);
                          setMobileMenuOpen(false);
                        }
                      }}
                      className="w-full text-left py-2 px-2 hover:bg-[var(--theme-primary)] rounded text-[var(--theme-accent)] font-bold flex items-center justify-between"
                    >
                      <span>{item.labelBn}</span>
                      {hasSub && (
                        <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      )}
                    </button>
                  </div>

                  {/* Sub-items list on mobile */}
                  {hasSub && isExpanded && (
                    <div className="pl-4 py-1 space-y-1 bg-[var(--theme-dark)] rounded-md mt-1">
                      {item.subItems!.filter(s => s.isVisible !== false).map((sub) => (
                        <button
                          key={sub.id}
                          onClick={() => handleSubItemClick(sub.slug)}
                          className="w-full text-left py-1.5 px-2 text-[11px] text-gray-200 hover:text-[var(--theme-accent)] hover:bg-[var(--theme-dark)] rounded block"
                        >
                          • {sub.labelBn}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </nav>
    </header>
  );
};
