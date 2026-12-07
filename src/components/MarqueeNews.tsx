import React, { useState, useEffect } from 'react';
import { Play, BellRing, ChevronLeft, ChevronRight, ShieldAlert, Calendar } from 'lucide-react';
import { SiteSettings, NoticeItem } from '../types';

interface MarqueeNewsProps {
  settings: SiteSettings;
  notices: NoticeItem[];
  onSelectNotice?: (notice: NoticeItem) => void;
  onViewAllNews: () => void;
}

export const MarqueeNews: React.FC<MarqueeNewsProps> = ({ 
  settings, 
  notices, 
  onSelectNotice, 
  onViewAllNews 
}) => {
  const [currentNoticeIndex, setCurrentNoticeIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-scroll one notice by one every 4 seconds
  useEffect(() => {
    if (notices.length <= 1 || isPaused) return;

    const interval = setInterval(() => {
      setCurrentNoticeIndex((prev) => (prev + 1) % notices.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [notices.length, isPaused]);

  const prevNotice = () => {
    setCurrentNoticeIndex((prev) => (prev - 1 + notices.length) % notices.length);
  };

  const nextNotice = () => {
    setCurrentNoticeIndex((prev) => (prev + 1) % notices.length);
  };

  const currentNotice = notices[currentNoticeIndex] || {
    title: settings.breakingNews,
    publishDate: 'আজ',
    category: 'জরুরি'
  };

  return (
    <div className="w-full space-y-2 mb-4">
      {/* 1. সর্বশেষ নোটিশ (One-by-One Scrolling Ticker) */}
      <div 
        className="w-full bg-[#f8f9fa] border border-gray-300 rounded overflow-hidden flex items-stretch shadow-xs"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Red 'সর্বশেষ নোটিশ' Badge matching request */}
        <div className="bg-[#b31412] text-white px-3 py-2 flex items-center space-x-1.5 font-bold text-xs uppercase tracking-wider shrink-0 shadow-inner">
          <BellRing className="w-3.5 h-3.5 animate-bounce" />
          <span>সর্বশেষ নোটিশ</span>
        </div>

        {/* One-by-One Notice Display Area */}
        <div className="flex-1 overflow-hidden relative flex items-center px-3 py-1.5 min-w-0">
          <div 
            key={currentNoticeIndex}
            onClick={() => onSelectNotice && onSelectNotice(currentNotice as NoticeItem)}
            className="flex items-center space-x-2.5 text-xs md:text-[13px] text-gray-800 hover:text-[var(--theme-dark)] cursor-pointer transition-all duration-300 transform translate-y-0 w-full group truncate"
          >
            <span className="text-[var(--theme-primary)] shrink-0">
              <Play className="w-2.5 h-2.5 fill-[var(--theme-primary)]" />
            </span>

            {/* Title */}
            <span className="font-semibold text-gray-900 group-hover:underline truncate">
              {currentNotice.title}
            </span>

            {/* Date Badge */}
            {currentNotice.publishDate && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] bg-gray-200 text-gray-700 px-2 py-0.5 rounded shrink-0">
                <Calendar className="w-2.5 h-2.5 text-gray-500" />
                {currentNotice.publishDate}
              </span>
            )}
          </div>
        </div>

        {/* Counter & Navigation Controls */}
        <div className="flex items-center border-l border-gray-300 bg-gray-100 px-1 text-xs shrink-0">
          <span className="text-[11px] text-gray-500 font-mono px-2 hidden sm:inline">
            {currentNoticeIndex + 1} / {Math.max(notices.length, 1)}
          </span>
          <button
            onClick={prevNotice}
            aria-label="Previous Notice"
            className="p-1 hover:bg-gray-200 rounded text-gray-600"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={nextNotice}
            aria-label="Next Notice"
            className="p-1 hover:bg-gray-200 rounded text-gray-600"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 'All' Button on Right */}
        <button
          onClick={onViewAllNews}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 text-xs font-semibold shrink-0 border-l border-gray-300 transition-colors"
          title="সকল নোটিশ দেখুন"
        >
          All
        </button>
      </div>

      {/* 2. Main College Building Campus Banner */}
      <div className="relative w-full rounded border border-gray-300 overflow-hidden bg-white shadow-sm">
        {/* Top Header Text Overlay */}
        <div className="w-full bg-gradient-to-r from-[color-mix(in_srgb,var(--theme-accent)_8%,white)] via-white to-[color-mix(in_srgb,var(--theme-accent)_8%,white)] border-b border-gray-200 py-2 px-4 flex items-center justify-center space-x-3 text-center">
          <div className="w-9 h-9 rounded-full bg-[var(--theme-primary)] text-[var(--theme-accent)] border border-[var(--theme-accent)] flex items-center justify-center text-xs font-bold shadow-xs">
            RCC
          </div>
          <div>
            <h2 className="text-base md:text-xl font-bold text-[#a61c1c] font-serif leading-tight">
              {settings.collegeNameBn}
            </h2>
            <p className="text-xs md:text-sm font-semibold text-[var(--theme-dark)] tracking-wide">
              {settings.collegeNameEn}
            </p>
          </div>
        </div>

        {/* Building Photograph */}
        <div className="relative w-full h-44 sm:h-56 md:h-72 bg-gray-100 overflow-hidden">
          <img
            src={settings.heroImageUrl || "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80"}
            alt="Rajshahi Court College Main Campus"
            className="w-full h-full object-cover object-center transform hover:scale-102 transition-transform duration-700"
          />
          <div className="absolute bottom-2 left-2 bg-black/60 text-white text-[11px] px-2.5 py-1 rounded backdrop-blur-xs font-medium">
            মূল প্রশাসনিক ও একাডেমিক ভবন, রাজশাহী কোর্ট কলেজ
          </div>
        </div>
      </div>

      {/* 3. Awareness Marquee Bar */}
      <div className="w-full bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] border-y border-[color-mix(in_srgb,var(--theme-primary)_25%,white)] py-1.5 px-3 overflow-hidden text-xs md:text-sm text-[var(--theme-dark)] font-medium flex items-center shadow-2xs">
        <ShieldAlert className="w-4 h-4 text-[var(--theme-primary)] mr-2 shrink-0 animate-bounce" />
        <div className="flex-1 overflow-hidden relative">
          <div className="animate-marquee whitespace-nowrap">
            {settings.marqueeText}
          </div>
        </div>
      </div>
    </div>
  );
};
