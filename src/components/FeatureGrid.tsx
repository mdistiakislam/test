import React from 'react';
import { 
  Building2, 
  GraduationCap, 
  CalendarCheck, 
  UserPlus, 
  Database, 
  Award, 
  FileText, 
  Users, 
  FileCheck, 
  ShieldCheck, 
  Sparkles, 
  Laptop, 
  Download, 
  BellRing,
  Play
} from 'lucide-react';
import { FeatureCard, FeatureCardItem, CustomPage } from '../types';

interface FeatureGridProps {
  cards: FeatureCard[];
  // Pages list (for visibility): items whose slug resolves to a hidden
  // page (isVisible === false) are not shown at all.
  pages?: CustomPage[];
  onSelectItem: (cardTitle: string, item: FeatureCardItem) => void;
}

export const FeatureGrid: React.FC<FeatureGridProps> = ({ cards, pages = [], onSelectItem }) => {
  // Hide items that link to a hidden page; hide a card entirely when it
  // loses all of its items (e.g. a card whose every item is hidden).
  const visibleCards = cards
    .map((card) => ({
      ...card,
      items: card.items.filter((item) => {
        const slug = item.url ? item.url.replace(/^#/, '') : '';
        if (!slug) return true;
        const page = pages.find((p) => p.slug === slug || p.id === slug);
        return !(page && page.isVisible === false);
      })
    }))
    .filter((card) => card.items.length > 0);
  // Map icon names to Lucide icons with customized colors and backgrounds
  const getIconData = (slug: string, iconName: string) => {
    switch (slug) {
      case 'college-admin':
        return {
          icon: <Building2 className="w-7 h-7 text-[var(--theme-primary)]" />,
          bg: 'bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] text-[var(--theme-primary)] border-[color-mix(in_srgb,var(--theme-primary)_25%,white)]'
        };
      case 'academic':
        return {
          icon: <GraduationCap className="w-7 h-7 text-indigo-700" />,
          bg: 'bg-indigo-50 text-indigo-700 border-indigo-200'
        };
      case 'student-menu':
        return {
          icon: <GraduationCap className="w-7 h-7 text-[var(--theme-primary)]" />,
          bg: 'bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] text-[var(--theme-primary)] border-[color-mix(in_srgb,var(--theme-primary)_25%,white)]'
        };
      case 'syllabus-routine':
        return {
          icon: <CalendarCheck className="w-7 h-7 text-rose-700" />,
          bg: 'bg-rose-50 text-rose-700 border-rose-200'
        };
      case 'admission':
        return {
          icon: <UserPlus className="w-7 h-7 text-[var(--theme-accent)]" />,
          bg: 'bg-[color-mix(in_srgb,var(--theme-accent)_8%,white)] text-[var(--theme-accent)] border-[color-mix(in_srgb,var(--theme-accent)_20%,white)]'
        };
      case 'database':
        return {
          icon: <Database className="w-7 h-7 text-[var(--theme-primary)]" />,
          bg: 'bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] text-[var(--theme-primary)] border-[color-mix(in_srgb,var(--theme-primary)_25%,white)]'
        };
      case 'exam-results':
        return {
          icon: <Award className="w-7 h-7 text-cyan-700" />,
          bg: 'bg-cyan-50 text-cyan-700 border-cyan-200'
        };
      case 'form-fillup':
        return {
          icon: <FileText className="w-7 h-7 text-blue-700" />,
          bg: 'bg-blue-50 text-blue-700 border-blue-200'
        };
      case 'citizen-charter':
        return {
          icon: <Users className="w-7 h-7 text-lime-700" />,
          bg: 'bg-lime-50 text-lime-700 border-lime-200'
        };
      case 'apa':
        return {
          icon: <FileCheck className="w-7 h-7 text-red-700" />,
          bg: 'bg-red-50 text-red-700 border-red-200'
        };
      case 'nis':
        return {
          icon: <ShieldCheck className="w-7 h-7 text-[var(--theme-primary)]" />,
          bg: 'bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] text-[var(--theme-primary)] border-[color-mix(in_srgb,var(--theme-primary)_25%,white)]'
        };
      case 'co-curricular':
        return {
          icon: <Sparkles className="w-7 h-7 text-pink-700" />,
          bg: 'bg-pink-50 text-pink-700 border-pink-200'
        };
      case 'online-education':
        return {
          icon: <Laptop className="w-7 h-7 text-orange-700" />,
          bg: 'bg-orange-50 text-orange-700 border-orange-200'
        };
      case 'form-download':
        return {
          icon: <Download className="w-7 h-7 text-sky-700" />,
          bg: 'bg-sky-50 text-sky-700 border-sky-200'
        };
      case 'office-orders':
        return {
          icon: <BellRing className="w-7 h-7 text-purple-700" />,
          bg: 'bg-purple-50 text-purple-700 border-purple-200'
        };
      default:
        return {
          icon: <FileText className="w-7 h-7 text-[var(--theme-primary)]" />,
          bg: 'bg-gray-50 text-gray-700 border-gray-200'
        };
    }
  };

  return (
    <div className="w-full mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleCards.map((card) => {
          const { icon, bg } = getIconData(card.slug, card.icon);
          return (
            <div
              key={card.id || card.slug}
              className="bg-white border border-gray-300 rounded shadow-2xs hover:shadow-sm transition-all duration-200 overflow-hidden flex flex-col"
            >
              {/* Card Header (with Title & Icon) */}
              <div className="p-3 border-b border-gray-200 flex items-center space-x-3 bg-gradient-to-r from-gray-50/80 to-white">
                <div className={`w-11 h-11 rounded-lg border flex items-center justify-center p-2 shadow-2xs shrink-0 ${bg}`}>
                  {icon}
                </div>
                <div>
                  <h4 className="text-sm md:text-base font-bold text-gray-800 leading-tight">
                    {card.title}
                  </h4>
                  <span className="text-[10px] text-gray-500 uppercase tracking-wider">
                    {card.category}
                  </span>
                </div>
              </div>

              {/* Sub-Items List */}
              <div className="p-3 flex-1 flex flex-col justify-start space-y-1.5">
                {card.items.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSelectItem(card.title, item)}
                    className="w-full text-left flex items-center space-x-2 py-1 px-1.5 rounded hover:bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] text-xs md:text-[13px] text-gray-700 hover:text-[var(--theme-dark)] transition-colors group cursor-pointer"
                  >
                    {/* Small Green play icon bullet matching screenshot */}
                    <span className="text-[var(--theme-primary)] shrink-0 group-hover:translate-x-0.5 transition-transform">
                      <Play className="w-2 h-2 fill-[var(--theme-primary)]" />
                    </span>
                    <span className="truncate group-hover:underline font-normal">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
