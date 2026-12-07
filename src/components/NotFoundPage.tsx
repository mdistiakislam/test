import React from 'react';
import { Home, SearchX, ArrowRight } from 'lucide-react';
import { CustomPage } from '../types';

interface NotFoundPageProps {
  slug: string;
  pages: CustomPage[];
  onHome: () => void;
  onNavigate: (slug: string) => void;
}

// Designed in-app 404 page in the site's own look, shown when a clean URL
// (typed link, shared link, or a path restored by public/404.html) has a
// slug that matches no page and no feature-card item. The address bar keeps
// the requested URL — it is not silently rewritten to home.
export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  slug,
  pages,
  onHome,
  onNavigate
}) => {
  // Popular pages — only ones that exist and are visible right now.
  const candidates = [
    { slug: 'student-roster', label: 'শ্রেণিভিত্তিক শিক্ষার্থী ডাটাবেজ' },
    { slug: 'faculty-list', label: 'শিক্ষকবৃন্দ' },
    { slug: 'principal', label: 'অধ্যক্ষের কার্যালয়' },
    { slug: 'contact', label: 'যোগাযোগ' }
  ];
  const links = candidates.filter(c => {
    const p = pages.find(pg => pg.slug === c.slug);
    return p && p.isVisible !== false;
  });

  return (
    <div className="w-full bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden mb-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-[var(--theme-dark)] text-white px-4 py-8 text-center">
        <SearchX className="w-10 h-10 mx-auto text-[var(--theme-accent)] mb-2" />
        <p className="text-6xl sm:text-7xl font-extrabold text-[var(--theme-accent)] leading-none">৪০৪</p>
        <h1 className="text-xl sm:text-2xl font-bold font-serif mt-3">দুঃখিত, এই পেজটি পাওয়া যায়নি</h1>
        <p className="text-xs sm:text-sm text-white/80 mt-2 max-w-md mx-auto">
          আপনি যে লিঙ্কটি খুলেছেন সেটি ভুল হতে পারে, অথবা পেজটি সরিয়ে ফেলা হয়েছে।
        </p>
        {slug && (
          <p className="text-[11px] text-white/60 mt-3 font-mono break-all">/{slug}</p>
        )}
      </div>

      {/* Actions */}
      <div className="p-5 text-center">
        <button
          type="button"
          onClick={onHome}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--theme-primary)] hover:opacity-90 text-white rounded-lg text-sm font-bold shadow-xs transition-all cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>হোমে ফিরে যান</span>
        </button>

        {links.length > 0 && (
          <div className="mt-6">
            <p className="text-xs font-bold text-gray-500 mb-2.5">জনপ্রিয় পেজসমূহ</p>
            <div className="flex flex-wrap justify-center gap-2">
              {links.map(l => (
                <button
                  key={l.slug}
                  type="button"
                  onClick={() => onNavigate(l.slug)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] hover:bg-[color-mix(in_srgb,var(--theme-primary)_15%,white)] text-[var(--theme-primary)] border border-[color-mix(in_srgb,var(--theme-primary)_25%,white)] rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>{l.label}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
