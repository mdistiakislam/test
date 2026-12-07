import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  Download, 
  FileText, 
  Phone, 
  Mail, 
  User, 
  CheckCircle2, 
  ExternalLink,
  Search,
  BookOpen
} from 'lucide-react';
import { NoticeItem, GoverningPerson, FeatureCardItem } from '../types';

interface NoticeModalProps {
  notice: NoticeItem | null;
  onClose: () => void;
}

export const NoticeModal: React.FC<NoticeModalProps> = ({ notice, onClose }) => {
  if (!notice) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-lg shadow-2xl max-w-xl w-full overflow-hidden border border-gray-300">
        <div className="flex items-center justify-between p-4 border-b bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)]">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-[color-mix(in_srgb,var(--theme-primary)_12%,white)] rounded text-[var(--theme-primary)]">
              <FileText className="w-5 h-5" />
            </span>
            <div>
              <span className="text-[11px] font-semibold text-[var(--theme-primary)] uppercase tracking-wider">
                {notice.category || "সাধারণ নোটিশ"}
              </span>
              <h3 className="text-sm md:text-base font-bold text-gray-900 leading-tight">
                নোটিশ বিবরণী
              </h3>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-200 text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <h2 className="text-base md:text-lg font-bold text-[var(--theme-dark)] leading-snug">
            {notice.title}
          </h2>

          <div className="flex items-center space-x-4 text-xs text-gray-500 pb-3 border-b border-gray-100">
            <span className="flex items-center gap-1.5 font-medium">
              <Calendar className="w-3.5 h-3.5 text-[var(--theme-primary)]" />
              প্রকাশের তারিখ: {notice.publishDate}
            </span>
            <span>•</span>
            <span>ডাউনলোড: {notice.downloadCount || 1} বার</span>
          </div>

          <div className="bg-gray-50 p-4 rounded-md border border-gray-200 text-xs md:text-sm text-gray-700 leading-relaxed whitespace-pre-line">
            {notice.description || "এই নোটিশটি সম্পর্কে বিস্তারিত তথ্যের জন্য কলেজ অফিসে যোগাযোগ করুন অথবা সংযুক্ত ফাইলটি ডাউনলোড করুন।"}
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => {
                const blob = new Blob([`${notice.title}\n\n${notice.description || ''}\n\nপ্রকাশের তারিখ: ${notice.publishDate}`], { type: 'text/plain;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${notice.title.slice(0, 30)}.txt`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-[var(--theme-primary)] hover:bg-[var(--theme-primary)] text-white rounded text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>পিডিএফ / নোটিশ কপি ডাউনলোড</span>
            </button>

            <button
              onClick={onClose}
              className="px-3 py-1.5 border border-gray-300 text-gray-700 hover:bg-gray-100 rounded text-xs font-medium"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface AllNoticesModalProps {
  notices: NoticeItem[];
  isOpen: boolean;
  onClose: () => void;
  onSelectNotice: (notice: NoticeItem) => void;
}

export const AllNoticesModal: React.FC<AllNoticesModalProps> = ({ 
  notices, 
  isOpen, 
  onClose,
  onSelectNotice 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  if (!isOpen) return null;

  const categories = ['all', ...Array.from(new Set(notices.map(n => n.category).filter(Boolean)))];

  const filteredNotices = notices.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (n.description && n.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCat = selectedCategory === 'all' || n.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-gray-300">
        <div className="p-4 border-b bg-[var(--theme-dark)] text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-[var(--theme-accent)]" />
            <h3 className="text-base font-bold">
              রাজশাহী কোর্ট কলেজ - নোটিশ বোর্ড আর্কাইভ
            </h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-3 bg-gray-50 border-b border-gray-200 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="নোটিশ খুঁজুন (শিরোনাম বা বিষয় দিয়ে)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs bg-white border border-gray-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]"
          >
            <option value="all">সকল বিভাগ / ক্যাটাগরি</option>
            {categories.filter(c => c !== 'all').map((c, i) => (
              <option key={i} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Notice List */}
        <div className="flex-1 overflow-y-auto p-4 divide-y divide-gray-100 space-y-2">
          {filteredNotices.map((n) => (
            <div
              key={n.id}
              onClick={() => {
                onClose();
                onSelectNotice(n);
              }}
              className="p-3 hover:bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] rounded cursor-pointer transition-colors group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-[color-mix(in_srgb,var(--theme-primary)_12%,white)] text-[var(--theme-primary)] font-medium">
                      {n.category || "নোটিশ"}
                    </span>
                    <span className="text-[11px] text-gray-500">
                      তারিখ: {n.publishDate}
                    </span>
                  </div>
                  <h4 className="text-xs md:text-sm font-semibold text-gray-900 group-hover:text-[var(--theme-dark)] leading-snug">
                    {n.title}
                  </h4>
                </div>
                <button className="shrink-0 p-1.5 text-gray-400 group-hover:text-[var(--theme-primary)]">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {filteredNotices.length === 0 && (
            <div className="py-12 text-center text-xs text-gray-500">
              কোনো নোটিশ খুঁজে পাওয়া যায়নি।
            </div>
          )}
        </div>

        <div className="p-3 border-t bg-gray-50 flex justify-between items-center text-xs text-gray-500">
          <span>মোট নোটিশ: {filteredNotices.length} টি</span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded font-medium"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};

interface LeadershipModalProps {
  person: GoverningPerson | null;
  onClose: () => void;
}

export const LeadershipModal: React.FC<LeadershipModalProps> = ({ person, onClose }) => {
  if (!person) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full overflow-hidden border border-gray-300">
        <div className="p-4 border-b bg-[var(--theme-dark)] text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <User className="w-5 h-5 text-[var(--theme-accent)]" />
            <h3 className="text-sm md:text-base font-bold">
              {person.designation} এর পরিচিতি ও বাণী
            </h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="w-28 h-36 rounded-md overflow-hidden border-2 border-[var(--theme-primary)] shrink-0 shadow-sm">
              <img
                src={person.photoUrl}
                alt={person.nameBn}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="space-y-1 text-center sm:text-left">
              <h2 className="text-base font-bold text-gray-900">{person.nameBn}</h2>
              <p className="text-xs text-[var(--theme-primary)] font-semibold">{person.nameEn}</p>
              <p className="text-xs text-gray-600">{person.designation}</p>
              {person.phone && (
                <p className="text-xs text-gray-600 flex items-center justify-center sm:justify-start gap-1.5 mt-2">
                  <Phone className="w-3.5 h-3.5 text-[var(--theme-primary)]" />
                  <span>মোবাইল: {person.phone}</span>
                </p>
              )}
              {person.email && (
                <p className="text-xs text-gray-600 flex items-center justify-center sm:justify-start gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[var(--theme-primary)]" />
                  <span>ইমেইল: {person.email}</span>
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-gray-100 pt-3">
            <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-1.5">
              বাণী / বার্তা
            </h4>
            <div className="bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] p-3.5 rounded border border-[color-mix(in_srgb,var(--theme-primary)_12%,white)] text-xs md:text-sm text-gray-700 leading-relaxed italic">
              "{person.message || "রাজশাহী কোর্ট কলেজের শিক্ষা ও প্রশাসনিক পরিবেশকে সুসংহত রাখতে আমরা নিরলসভাবে কাজ করে যাচ্ছি।"}"
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded text-xs font-semibold"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface FeatureItemModalProps {
  cardTitle: string | null;
  item: FeatureCardItem | null;
  onClose: () => void;
}

export const FeatureItemModal: React.FC<FeatureItemModalProps> = ({ cardTitle, item, onClose }) => {
  if (!item || !cardTitle) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full overflow-hidden border border-gray-300">
        <div className="p-4 border-b bg-[var(--theme-primary)] text-white flex items-center justify-between">
          <div>
            <span className="text-[10px] text-white/70 uppercase tracking-wider">{cardTitle}</span>
            <h3 className="text-sm md:text-base font-bold leading-tight">{item.label}</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-3 bg-gray-50 rounded border border-gray-200 text-xs text-gray-700 space-y-2">
            <p className="font-semibold text-[var(--theme-dark)]">
              সেবা ও বিভাগ: {cardTitle} → {item.label}
            </p>
            <p>
              {item.description || 
                `রাজশাহী কোর্ট কলেজের "${cardTitle}" সেবার আওতাভুক্ত "${item.label}" সম্পর্কিত ডিজিটাল তথ্য, ফরম ও নির্দেশনা এখানে সংরক্ষিত রয়েছে।`}
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center space-x-2 text-[var(--theme-primary)] font-medium">
              <CheckCircle2 className="w-4 h-4 text-[var(--theme-primary)]" />
              <span>অনলাইন আবেদন ও যাচাই ব্যবস্থা সক্রিয়</span>
            </div>
            <div className="flex items-center space-x-2 text-[var(--theme-primary)] font-medium">
              <CheckCircle2 className="w-4 h-4 text-[var(--theme-primary)]" />
              <span>ডিজিটাল সেবা প্রাপ্তির জন্য কলেজ অফিসে যোগাযোগ করুন</span>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
            <button
              onClick={() => {
                const blob = new Blob([`${item.label}\n\nরাজশাহী কোর্ট কলেজ ডিজিটাল সেবা ও ফরম`], { type: 'text/plain;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${item.label}.txt`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="px-3 py-1.5 bg-[var(--theme-primary)] hover:bg-[var(--theme-primary)] text-white rounded text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>ফরম / তথ্য ডাউনলোড</span>
            </button>

            <button
              onClick={onClose}
              className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded text-xs font-medium"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface NationalFlagModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NationalFlagModal: React.FC<NationalFlagModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full overflow-hidden border border-gray-300">
        <div className="p-4 border-b bg-[#006a4e] text-white flex items-center justify-between">
          <h3 className="text-base font-bold">গণপ্রজাতন্ত্রী বাংলাদেশের জাতীয় পতাকা</h3>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs md:text-sm text-gray-700">
          <div className="flex justify-center py-2">
            <div className="w-48 h-28 bg-[#006a4e] rounded relative flex items-center justify-center shadow-md">
              <div className="w-16 h-16 bg-[#f42a41] rounded-full -ml-3"></div>
            </div>
          </div>

          <p className="leading-relaxed">
            বাংলাদেশের জাতীয় পতাকা সবুজ আয়তক্ষেত্রের মধ্যে লাল বৃত্তের সমন্বয়ে গঠিত। সবুজ রঙ বাংলাদেশের সবুজ শ্যামল প্রকৃতি ও তারুণ্যের প্রতীক এবং লাল বৃত্তটি উদীয়মান সূর্য ও স্বাধীনতা যুদ্ধে আত্মোৎসর্গকারী বীর শহীদদের রক্তের প্রতীক।
          </p>

          <div className="bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] p-3 rounded border border-[color-mix(in_srgb,var(--theme-primary)_25%,white)] space-y-1 text-xs">
            <p><strong>অনুপাত:</strong> ১০:৬ (দৈর্ঘ্য ও প্রস্থ)</p>
            <p><strong>নকশাকার:</strong> শিব নারায়ণ দাশ ও কামরুল হাসান</p>
            <p><strong>গৃহীত:</strong> ১৭ জানুয়ারি ১৯৭২</p>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded text-xs font-semibold"
            >
              ঠিক আছে
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
