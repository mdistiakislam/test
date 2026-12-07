import React from 'react';
import { 
  Users, 
  Trophy, 
  Calendar, 
  BookOpen, 
  FileCheck2, 
  Search, 
  ArrowRight,
  GraduationCap
} from 'lucide-react';
import { CustomPage } from '../types';

interface StudentMenuSectionProps {
  onNavigate: (slug: string) => void;
  pages?: CustomPage[];
}

export const StudentMenuSection: React.FC<StudentMenuSectionProps> = ({
  onNavigate,
  pages = []
}) => {
  // Helper to check page visibility (default true unless explicitly isVisible === false)
  const isPageVisible = (slug: string) => {
    const page = pages.find(p => p.slug === slug);
    if (!page) return true;
    return page.isVisible !== false;
  };

  const allItems = [
    {
      slug: 'student-roster',
      title: 'শ্রেণিভিত্তিক শিক্ষার্থী ডাটাবেজ',
      subtitle: 'একাদশ, দ্বাদশ ও ডিগ্রি শিক্ষার্থীদের তালিকা ও বিবরণ',
      icon: Users,
      bgColor: 'bg-emerald-50',
      iconColor: 'text-emerald-700',
      borderColor: 'border-emerald-200 hover:border-emerald-500'
    },
    {
      slug: 'meritorious-students',
      title: 'কৃতি শিক্ষার্থী ও মেধা তালিকা',
      subtitle: 'বোর্ড বৃত্তি, জিপিএ-৫ ও বিশেষ কৃতিত্ব অর্জনকারী',
      icon: Trophy,
      bgColor: 'bg-amber-50',
      iconColor: 'text-amber-700',
      borderColor: 'border-amber-200 hover:border-amber-500'
    },
    {
      slug: 'class-routines',
      title: 'ক্লাস ও পরীক্ষার রুটিন',
      subtitle: 'বিভাগভিত্তিক নিয়মিত ক্লাসের সময়সূচি ও পিডিএফ',
      icon: Calendar,
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-700',
      borderColor: 'border-blue-200 hover:border-blue-500'
    },
    {
      slug: 'study-supplements',
      title: 'অধ্যয়ন সহায়ক সামগ্রী ও নোট',
      subtitle: 'শিক্ষকদের তৈরিকৃত লেকচার শিট ও হ্যান্ডনোট ড্রাইভ লিংক',
      icon: BookOpen,
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-700',
      borderColor: 'border-purple-200 hover:border-purple-500'
    },
    {
      slug: 'student-assignments',
      title: 'ডিজিটাল অ্যাসাইনমেন্ট ও টাস্ক',
      subtitle: 'বিষয়ভিত্তিক অ্যাসাইনমেন্ট ও জমাদানের ডেডলাইন',
      icon: FileCheck2,
      bgColor: 'bg-teal-50',
      iconColor: 'text-teal-700',
      borderColor: 'border-teal-200 hover:border-teal-500'
    },
    {
      slug: 'online-results',
      title: 'অনলাইন ফলাফল অনুসন্ধান',
      subtitle: 'রোল ও রেজিস্ট্রেশন দিয়ে অভ্যন্তরীণ পরীক্ষার মার্কশিট',
      icon: Search,
      bgColor: 'bg-rose-50',
      iconColor: 'text-rose-700',
      borderColor: 'border-rose-200 hover:border-rose-500'
    }
  ];

  // Filter out any invisible items (e.g. online-results is invisible by default)
  const visibleItems = allItems.filter(item => isPageVisible(item.slug));

  return (
    <section className="w-full bg-white rounded-xl border border-gray-200/90 p-4 sm:p-5 shadow-xs my-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-3.5 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800 shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-gray-900 text-base sm:text-lg flex items-center gap-2 font-serif">
              <span>শিক্ষার্থী কর্নার ও ডিজিটাল সেবা</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full uppercase">
                Student Menu
              </span>
            </h3>
            <p className="text-gray-500 text-xs">
              কলেজের শিক্ষার্থীদের জন্য একাডেমিক রুটিন, হ্যান্ডনোট, কৃতি তালিকা ও তথ্যভাণ্ডার
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('student-roster')}
          className="self-start sm:self-auto px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <span>শিক্ষার্থী পোর্টাল প্রবেশ</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Grid of Student Menu Sub-Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.slug}
              onClick={() => onNavigate(item.slug)}
              className={`p-3.5 rounded-xl border ${item.borderColor} ${item.bgColor} flex items-start gap-3 transition-all transform hover:-translate-y-0.5 hover:shadow-sm cursor-pointer group`}
            >
              <div className={`w-10 h-10 rounded-lg bg-white flex items-center justify-center ${item.iconColor} shadow-2xs shrink-0 group-hover:scale-110 transition-transform`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-gray-900 text-xs sm:text-sm group-hover:text-emerald-900 transition-colors">
                  {item.title}
                </h4>
                <p className="text-[11px] text-gray-600 line-clamp-2 mt-0.5 leading-relaxed">
                  {item.subtitle}
                </p>
                <div className="mt-2 flex items-center text-[11px] font-bold text-emerald-800 group-hover:translate-x-1 transition-transform">
                  <span>বিস্তারিত দেখুন</span>
                  <ArrowRight className="w-3 h-3 ml-1" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
