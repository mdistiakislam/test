import React, { useState } from 'react';
import { 
  Play, 
  ChevronLeft, 
  ChevronRight, 
  Phone, 
  ExternalLink, 
  Info,
  Calendar as CalendarIcon 
} from 'lucide-react';
import { GoverningPerson, ImportantLink, SidebarWidgetSettings } from '../types';
import { defaultHotlines, defaultSidebarWidgets } from '../data/defaultCollegeData';

interface SidebarProps {
  governingPersons: GoverningPerson[];
  importantLinks: ImportantLink[];
  widgetSettings?: SidebarWidgetSettings;
  onSelectPerson: (person: GoverningPerson) => void;
  onOpenNationalFlagModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  governingPersons,
  importantLinks,
  widgetSettings = defaultSidebarWidgets,
  onSelectPerson,
  onOpenNationalFlagModal,
}) => {
  // Find President, Principal, and IT Consultant
  const president = governingPersons.find(p => p.role === 'president') || governingPersons[0];
  const principal = governingPersons.find(p => p.role === 'principal') || governingPersons[1];
  const itConsultant = governingPersons.find(p => p.role === 'it_consultant') || governingPersons[2];

  // Bengali calendar — starts on the real current month, Bengali month /
  // weekday names and Bengali digits throughout. Friday (শুক্রবার) and
  // Saturday (শনিবার) are weekend days and are marked red, as are the
  // admin-managed holidays (widgetSettings.holidays).
  const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const toBn = (n: number | string): string =>
    String(n).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);

  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  // Holiday the visitor tapped on — shown in a small popup under the grid.
  const [selectedHoliday, setSelectedHoliday] = useState<{ date: string; occasion: string } | null>(null);

  const monthNamesBn = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
  ];
  const weekdayNamesBn = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি'];

  const prevMonth = () => {
    setSelectedHoliday(null);
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setSelectedHoliday(null);
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Generate calendar days
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay(); // Sunday=0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const calendarDays: (number | null)[] = [];
  for (let i = 0; i < firstDayIndex; i++) {
    calendarDays.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    calendarDays.push(d);
  }

  const holidays = widgetSettings?.holidays || defaultSidebarWidgets.holidays || [];
  const holidayByDate = new Map(holidays.map(h => [h.date, h.occasion]));
  const isoDate = (day: number) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const toBnDate = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    return `${toBn(d)} ${monthNamesBn[m - 1]} ${toBn(y)}`;
  };

  const activeHotlines = widgetSettings?.customHotlines || defaultHotlines;
  const activeBanners = (widgetSettings?.banners || defaultSidebarWidgets.banners).filter(b => b.enabled);

  return (
    <aside className="w-full space-y-4">
      {/* 1. National Flag Card (Matching Screenshot) */}
      {widgetSettings?.showNationalFlag !== false && (
        <div className="bg-white border border-gray-300 rounded overflow-hidden shadow-2xs">
          <div className="bg-[var(--theme-primary)] text-white text-center py-1.5 font-bold text-xs uppercase tracking-wider">
            National Flag
          </div>
          <div 
            onClick={onOpenNationalFlagModal}
            className="p-3 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
            title="ক্লিক করে জাতীয় পতাকা ও সঙ্গীত সম্পর্কে জানুন"
          >
            {/* Bangladesh Flag Aspect Ratio 10:6 */}
            <div className="w-40 h-24 bg-[#006a4e] rounded relative flex items-center justify-center shadow-md overflow-hidden border border-gray-300 transform hover:scale-105 transition-transform">
              <div className="w-14 h-14 bg-[#f42a41] rounded-full -ml-3 shadow-inner"></div>
            </div>
            <span className="text-[11px] text-gray-600 mt-1.5 font-medium hover:text-[var(--theme-primary)]">
              গণপ্রজাতন্ত্রী বাংলাদেশ
            </span>
          </div>
        </div>
      )}

      {/* 2. সভাপতি (President) */}
      {widgetSettings?.showPresident !== false && president && (
        <div className="bg-white border border-gray-300 rounded overflow-hidden shadow-2xs">
          <div className="bg-[var(--theme-primary)] text-white text-center py-1.5 font-bold text-xs">
            সভাপতি
          </div>
          <div 
            onClick={() => onSelectPerson(president)}
            className="p-3 flex flex-col items-center text-center cursor-pointer hover:bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] transition-colors"
          >
            <div className="w-28 h-36 bg-gray-100 rounded border border-gray-300 overflow-hidden mb-2 shadow-xs">
              <img
                src={president.photoUrl}
                alt={president.nameBn}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <h5 className="text-xs font-bold text-gray-900 leading-tight">
              {president.nameBn}
            </h5>
            <p className="text-[11px] text-gray-600 mt-0.5">{president.designation}</p>
            <span className="text-[10px] text-[var(--theme-primary)] font-semibold mt-1 hover:underline">
              বাণী ও পরিচিতি দেখুন ►
            </span>
          </div>
        </div>
      )}

      {/* 3. অধ্যক্ষ (Principal) */}
      {widgetSettings?.showPrincipal !== false && principal && (
        <div className="bg-white border border-gray-300 rounded overflow-hidden shadow-2xs">
          <div className="bg-[var(--theme-primary)] text-white text-center py-1.5 font-bold text-xs">
            অধ্যক্ষ
          </div>
          <div 
            onClick={() => onSelectPerson(principal)}
            className="p-3 flex flex-col items-center text-center cursor-pointer hover:bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] transition-colors"
          >
            <div className="w-28 h-36 bg-gray-100 rounded border border-gray-300 overflow-hidden mb-2 shadow-xs">
              <img
                src={principal.photoUrl}
                alt={principal.nameBn}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <h5 className="text-xs font-bold text-gray-900 leading-tight">
              {principal.nameEn || principal.nameBn}
            </h5>
            <p className="text-[11px] text-gray-600 mt-0.5">{principal.designation}</p>
            <span className="text-[10px] text-[var(--theme-primary)] font-semibold mt-1 hover:underline">
              বাণী ও পরিচিতি দেখুন ►
            </span>
          </div>
        </div>
      )}

      {/* 4. Consultant of IT */}
      {widgetSettings?.showItConsultant !== false && itConsultant && (
        <div className="bg-white border border-gray-300 rounded overflow-hidden shadow-2xs">
          <div className="bg-[var(--theme-primary)] text-white text-center py-1.5 font-bold text-xs uppercase tracking-wider">
            Consultant of IT
          </div>
          <div 
            onClick={() => onSelectPerson(itConsultant)}
            className="p-3 flex flex-col items-center text-center cursor-pointer hover:bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] transition-colors"
          >
            <div className="w-28 h-36 bg-gray-100 rounded border border-gray-300 overflow-hidden mb-2 shadow-xs">
              <img
                src={itConsultant.photoUrl}
                alt={itConsultant.nameBn}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="text-center">
              <p className="text-xs font-bold text-red-700 italic flex items-center justify-center gap-1">
                <span>{itConsultant.nameEn}</span>
                <span>→</span>
              </p>
              <p className="text-[11px] text-gray-700 mt-0.5">
                Lecturer, Rajshahi Court College
              </p>
              {itConsultant.phone && (
                <p className="text-[11px] text-gray-600 font-medium mt-0.5 flex items-center justify-center gap-1">
                  <Phone className="w-3 h-3 text-[var(--theme-primary)]" />
                  <span>Mobile: {itConsultant.phone}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. Calendar — Bengali, weekends (Fri/Sat) and holidays marked red */}
      {widgetSettings?.showCalendar !== false && (
        <div className="bg-white border border-gray-300 rounded overflow-hidden shadow-2xs">
          <div className="bg-[var(--theme-primary)] text-white text-center py-1.5 font-bold text-xs uppercase tracking-wider flex items-center justify-between px-3">
            <button onClick={prevMonth} className="hover:bg-white/20 p-0.5 rounded" aria-label="আগের মাস">
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span>ক্যালেন্ডার</span>
            <button onClick={nextMonth} className="hover:bg-white/20 p-0.5 rounded" aria-label="পরের মাস">
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-3">
            <div className="text-center font-bold text-xs text-gray-800 tracking-wider mb-2">
              {monthNamesBn[month]} {toBn(year)}
            </div>

            {/* Bengali weekday header (Sunday first) */}
            <div className="grid grid-cols-7 gap-1 text-center font-bold text-[11px] border-b border-gray-200 pb-1 mb-1">
              {weekdayNamesBn.map((name, i) => (
                <span key={name} className={i === 5 || i === 6 ? 'text-red-600' : 'text-gray-700'}>
                  {name}
                </span>
              ))}
            </div>

            {/* Calendar Grid — today is outlined, weekends & holidays are red */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {calendarDays.map((day, idx) => {
                if (day === null) {
                  return <span key={idx} className="p-1"></span>;
                }
                const date = new Date(year, month, day);
                const dow = date.getDay(); // 0=Sunday … 5=Friday, 6=Saturday
                const isWeekend = dow === 5 || dow === 6;
                const occasion = holidayByDate.get(isoDate(day));
                const isHoliday = Boolean(occasion);
                const isToday =
                  day === today.getDate() &&
                  month === today.getMonth() &&
                  year === today.getFullYear();
                const title = isHoliday
                  ? `${toBnDate(isoDate(day))} — ছুটি: ${occasion}`
                  : isWeekend
                    ? `${toBnDate(isoDate(day))} — সাপ্তাহিক ছুটি (${dow === 5 ? 'শুক্রবার' : 'শনিবার'})`
                    : toBnDate(isoDate(day));
                return (
                  <button
                    key={idx}
                    type="button"
                    title={title}
                    onClick={() => {
                      if (isHoliday) {
                        setSelectedHoliday({ date: isoDate(day), occasion: occasion as string });
                      } else {
                        setSelectedHoliday(null);
                      }
                    }}
                    className={`relative p-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                      isHoliday
                        ? 'bg-red-600 text-white font-bold shadow-xs hover:bg-red-700'
                        : isWeekend
                          ? 'bg-red-50 text-red-600 font-bold hover:bg-red-100'
                          : isToday
                            ? 'bg-[var(--theme-primary)] text-white font-bold shadow-xs'
                            : 'hover:bg-gray-100 text-gray-800'
                    } ${isToday && !isHoliday ? 'ring-2 ring-[var(--theme-dark)]' : ''}`}
                  >
                    {toBn(day)}
                    {isHoliday && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Holiday detail — shown when a red holiday day is tapped */}
            {selectedHoliday && (
              <div className="mt-2 p-2.5 bg-red-50 border border-red-200 rounded text-center">
                <p className="text-[11px] font-bold text-red-800">
                  {toBnDate(selectedHoliday.date)} — ছুটির দিন
                </p>
                <p className="text-xs text-red-900 font-medium mt-0.5">
                  {selectedHoliday.occasion}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedHoliday(null)}
                  className="mt-1.5 text-[11px] text-red-700 underline font-semibold"
                >
                  বন্ধ করুন
                </button>
              </div>
            )}

            <p className="text-[10px] text-gray-500 text-center mt-2">
              <span className="text-red-600 font-bold">লাল</span> = শুক্রবার, শনিবার ও ছুটির দিন • ছুটির দিনে ক্লিক করলে উপলক্ষ দেখা যাবে
            </p>
          </div>
        </div>
      )}

      {/* 6. Important Links (গুরুত্বপূর্ণ লিংকসমূহ) */}
      {widgetSettings?.showLinks !== false && (
        <div className="bg-white border border-gray-300 rounded overflow-hidden shadow-2xs">
          <div className="bg-[var(--theme-primary)] text-white text-center py-1.5 font-bold text-xs">
            Important Links
          </div>
          <div className="p-3 space-y-1.5 text-xs">
            {importantLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-1.5 text-gray-700 hover:text-[var(--theme-primary)] py-1 hover:translate-x-0.5 transition-all group"
              >
                <Play className="w-2 h-2 text-[var(--theme-primary)] fill-[var(--theme-primary)] shrink-0" />
                <span className="truncate group-hover:underline">{link.title}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* 7. জরুরি হটলাইন (Emergency Hotlines) */}
      {widgetSettings?.showHotlines !== false && (
        <div className="bg-white border border-gray-300 rounded overflow-hidden shadow-2xs">
          <div className="bg-[var(--theme-primary)] text-white text-center py-1.5 font-bold text-xs">
            জরুরি হটলাইন
          </div>
          <div className="p-3 space-y-2">
            {activeHotlines.map((hotline, idx) => (
              <a
                key={idx}
                href={`tel:${hotline.code}`}
                className="flex items-center justify-between p-1.5 rounded border border-gray-200 hover:border-[var(--theme-accent)] hover:bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] transition-colors group shadow-2xs"
              >
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-0.5 rounded text-white font-bold text-xs ${hotline.color}`}>
                    {hotline.code}
                  </span>
                  <span className="text-[11px] text-gray-800 font-medium leading-tight group-hover:text-[var(--theme-dark)]">
                    {hotline.title}
                  </span>
                </div>
                <Phone className="w-3.5 h-3.5 text-gray-400 group-hover:text-[var(--theme-primary)] shrink-0 ml-1" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* 8. কাস্টম সাইডবার উইজেটসমূহ (Custom Widgets) */}
      {widgetSettings?.customWidgets && widgetSettings.customWidgets.filter(w => w.enabled !== false).length > 0 && (
        <div className="space-y-4">
          {widgetSettings.customWidgets
            .filter(w => w.enabled !== false)
            .sort((a, b) => (a.order || 0) - (b.order || 0))
            .map((widget) => (
              <div key={widget.id} className="bg-white border border-gray-300 rounded overflow-hidden shadow-2xs">
                {widget.title && (
                  <div className="bg-[var(--theme-primary)] text-white text-center py-1.5 font-bold text-xs uppercase tracking-wider">
                    {widget.title}
                  </div>
                )}
                
                <div className="p-3 text-xs text-gray-700">
                  {widget.type === 'custom_text' && (
                    <div className="whitespace-pre-line leading-relaxed text-gray-700 text-xs">
                      {widget.content}
                    </div>
                  )}

                  {widget.type === 'image' && widget.imageUrl && (
                    <div className="text-center">
                      {widget.linkUrl ? (
                        <a href={widget.linkUrl} target="_blank" rel="noreferrer" className="block hover:opacity-95 transition-opacity">
                          <img 
                            src={widget.imageUrl} 
                            alt={widget.title} 
                            className="w-full h-auto rounded border border-gray-200 object-cover max-h-48"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=400';
                            }}
                          />
                        </a>
                      ) : (
                        <img 
                          src={widget.imageUrl} 
                          alt={widget.title} 
                          className="w-full h-auto rounded border border-gray-200 object-cover max-h-48" 
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=400';
                          }}
                        />
                      )}
                      {widget.content && (
                        <p className="text-[11px] text-gray-600 mt-2 text-center">{widget.content}</p>
                      )}
                    </div>
                  )}

                  {widget.type === 'link_list' && (
                    <div className="space-y-1.5">
                      {widget.links && widget.links.length > 0 ? (
                        widget.links.map((link, lIdx) => (
                          <a
                            key={lIdx}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center space-x-1.5 text-gray-700 hover:text-[var(--theme-primary)] py-1 hover:translate-x-0.5 transition-all group"
                          >
                            <Play className="w-2 h-2 text-[var(--theme-primary)] fill-[var(--theme-primary)] shrink-0" />
                            <span className="truncate group-hover:underline">{link.label}</span>
                          </a>
                        ))
                      ) : (
                        <p className="text-gray-400 italic text-center text-[11px]">কোনো লিংক যোগ করা হয়নি</p>
                      )}
                    </div>
                  )}

                  {widget.type === 'notice_box' && (
                    <div className="bg-[color-mix(in_srgb,var(--theme-accent)_8%,white)] border border-[color-mix(in_srgb,var(--theme-accent)_20%,white)] rounded p-2.5 text-[color-mix(in_srgb,var(--theme-accent)_70%,black)]">
                      <div className="flex items-start space-x-2">
                        <Info className="w-4 h-4 text-[var(--theme-accent)] shrink-0 mt-0.5" />
                        <div className="text-xs leading-relaxed">{widget.content}</div>
                      </div>
                      {widget.linkUrl && (
                        <a 
                          href={widget.linkUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center text-[11px] text-[color-mix(in_srgb,var(--theme-accent)_70%,black)] font-bold hover:underline"
                        >
                          বিস্তারিত দেখুন <ExternalLink className="w-2.5 h-2.5 ml-1" />
                        </a>
                      )}
                    </div>
                  )}

                  {widget.type === 'custom_html' && (
                    <div 
                      className="prose prose-sm max-w-none text-xs"
                      dangerouslySetInnerHTML={{ __html: widget.content || '' }}
                    />
                  )}
                </div>
              </div>
            ))}
        </div>
      )}

      {/* 9. Awareness Banners (Corona, Xi Admission, Dengue - exact from screenshot) */}
      {widgetSettings?.showBanners !== false && (
        <div className="space-y-3">
          {activeBanners.map((banner) => (
            <div key={banner.id} className="bg-white border border-gray-300 rounded overflow-hidden shadow-2xs">
              <div className="bg-[var(--theme-primary)] text-white text-center py-1 font-bold text-[11px]">
                {banner.title}
              </div>
              <a
                href={banner.link || '#'}
                target="_blank"
                rel="noreferrer"
                className="block p-2 hover:opacity-95 transition-opacity"
              >
                <div className={`${banner.bgColor || 'bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)]'} border border-gray-200 rounded p-2 text-center text-xs`}>
                  <p className={`font-bold ${banner.textColor || 'text-[var(--theme-dark)]'}`}>{banner.subtitle}</p>
                  <p className="text-[10px] text-gray-600 mt-1">{banner.description}</p>
                </div>
              </a>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
};
