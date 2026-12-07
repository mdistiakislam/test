import React, { useState } from 'react';
import { 
  Search, 
  GraduationCap, 
  Award, 
  CheckCircle2, 
  XCircle, 
  Printer, 
  ArrowLeft,
  Calendar,
  User,
  Filter,
  FileSpreadsheet,
  BookOpen,
  FileText,
  Clock,
  Download,
  Users,
  Trophy,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { 
  StudentRecord, 
  MeritoriousStudent, 
  StudentRoutine, 
  StudentSupplement, 
  StudentAssignment,
  CustomPage 
} from '../types';
import { 
  defaultMeritoriousStudents, 
  defaultStudentRoutines, 
  defaultStudentSupplements, 
  defaultStudentAssignments 
} from '../data/defaultCollegeData';

interface StudentPortalProps {
  students: StudentRecord[];
  meritoriousStudents?: MeritoriousStudent[];
  routines?: StudentRoutine[];
  supplements?: StudentSupplement[];
  assignments?: StudentAssignment[];
  onBack: () => void;
  onOpenAdmin?: () => void;
  isLoggedIn?: boolean;
  initialTab?: 'roster' | 'meritorious' | 'routines' | 'supplements' | 'assignments' | 'result';
  pageMeta?: CustomPage | null;
  onEditPage?: (page: CustomPage) => void;
  // Standalone mode: one sub-page only — no tab bar, no generic portal hero.
  // The page shows only the initialTab's content, with its own hero.
  standalone?: boolean;
  onNavigate?: (slug: string) => void;
}

export const StudentPortal: React.FC<StudentPortalProps> = ({
  students,
  meritoriousStudents = defaultMeritoriousStudents,
  routines = defaultStudentRoutines,
  supplements = defaultStudentSupplements,
  assignments = defaultStudentAssignments,
  onBack,
  onOpenAdmin,
  isLoggedIn,
  initialTab = 'roster',
  pageMeta,
  onEditPage,
  standalone = false,
  onNavigate
}) => {
  // Main Sub-tabs for the Student Menu
  const [activeTab, setActiveTab] = useState<'roster' | 'meritorious' | 'routines' | 'supplements' | 'assignments' | 'result'>(initialTab);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Per-tab hero (used in standalone mode, one sub-page per page)
  const TAB_META: Record<typeof activeTab, { title: string; subtitle: string; slug: string; label: string }> = {
    roster: { title: 'শ্রেণিভিত্তিক শিক্ষার্থী ডাটাবেজ', subtitle: 'একাদশ, দ্বাদশ ও ডিগ্রি শিক্ষার্থীদের তালিকা ও বিবরণ', slug: 'student-roster', label: 'শ্রেণিভিত্তিক শিক্ষার্থী ডাটাবেজ' },
    meritorious: { title: 'কৃতি শিক্ষার্থী ও মেধা তালিকা', subtitle: 'বোর্ড বৃত্তি, জিপিএ-৫ ও বিশেষ কৃতিত্ব অর্জনকারী', slug: 'meritorious-students', label: 'কৃতি শিক্ষার্থী ও মেধা তালিকা' },
    routines: { title: 'ক্লাস ও পরীক্ষার রুটিন', subtitle: 'বিভাগভিত্তিক নিয়মিত ক্লাসের সময়সূচি ও পিডিএফ', slug: 'class-routines', label: 'ক্লাস ও পরীক্ষার রুটিন' },
    supplements: { title: 'অধ্যয়ন সহায়ক সামগ্রী ও নোট', subtitle: 'শিক্ষকদের তৈরিকৃত লেকচার শিট ও হ্যান্ডনোট ড্রাইভ লিংক', slug: 'study-supplements', label: 'অধ্যয়ন সহায়ক সামগ্রী ও নোট' },
    assignments: { title: 'ডিজিটাল অ্যাসাইনমেন্ট ও টাস্ক', subtitle: 'বিষয়ভিত্তিক অ্যাসাইনমেন্ট ও জমাদানের ডেডলাইন', slug: 'student-assignments', label: 'ডিজিটাল অ্যাসাইনমেন্ট ও টাস্ক' },
    result: { title: 'অনলাইন ফলাফল অনুসন্ধান', subtitle: 'রোল ও রেজিস্ট্রেশন দিয়ে অভ্যন্তরীণ পরীক্ষার মার্কশিট', slug: 'online-results', label: 'অনলাইন ফলাফল অনুসন্ধান' }
  };
  const tabMeta = TAB_META[activeTab];
  const otherStudentPages = (Object.keys(TAB_META) as Array<keyof typeof TAB_META>)
    .filter((key) => key !== activeTab)
    .map((key) => TAB_META[key]);
  
  // Roster Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedGender, setSelectedGender] = useState<string>('all');

  // Meritorious Filter
  const [selectedYear, setSelectedYear] = useState<string>('all');

  // Result Search Form States
  const [searchRoll, setSearchRoll] = useState('');
  const [searchReg, setSearchReg] = useState('');
  const [searchExam, setSearchExam] = useState('একাদশ শ্রেণি বার্ষিক পরীক্ষা ২০২৬');
  const [searchResultStudent, setSearchResultStudent] = useState<StudentRecord | null>(null);
  const [searchSubmitted, setSearchSubmitted] = useState(false);

  // Filter students based on Class, Department, Gender and Search query
  const filteredStudents = students.filter((s) => {
    const matchesSearch = 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.roll.includes(searchTerm) ||
      s.reg.includes(searchTerm);
    const matchesClass = selectedClass === 'all' || s.classGroup.includes(selectedClass);
    const matchesDept = selectedDept === 'all' || (s.department && s.department.includes(selectedDept)) || s.classGroup.includes(selectedDept);
    const matchesGender = selectedGender === 'all' || s.gender === selectedGender;
    return matchesSearch && matchesClass && matchesDept && matchesGender;
  });

  // Calculate statistics
  const totalStudents = students.length;
  const maleCount = students.filter(s => s.gender === 'ছাত্র').length;
  const femaleCount = students.filter(s => s.gender === 'ছাত্রী').length;

  // Filter Meritorious students
  const filteredMeritStudents = selectedYear === 'all' 
    ? meritoriousStudents 
    : meritoriousStudents.filter(m => m.year === selectedYear);

  const handleResultSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchSubmitted(true);
    const found = students.find(
      (s) => s.roll.trim() === searchRoll.trim() || (searchReg && s.reg.trim() === searchReg.trim())
    );
    setSearchResultStudent(found || null);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden mb-8 animate-in fade-in duration-300">
      {/* Top Breadcrumb Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-2.5 flex items-center justify-between text-xs">
        <div className="flex items-center space-x-2 text-gray-600">
          <button
            onClick={onBack}
            className="inline-flex items-center space-x-1 text-emerald-800 hover:text-emerald-950 font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>হোম</span>
          </button>
          <span>/</span>
          {!standalone && (
            <>
              <span className="text-gray-500">শিক্ষার্থী তথ্য</span>
              <span>/</span>
            </>
          )}
          <span className="text-gray-900 font-bold">
            {standalone ? tabMeta.title : (
              <>
                {activeTab === 'roster' && 'শ্রেণিভিত্তিক শিক্ষার্থী তালিকা'}
                {activeTab === 'meritorious' && 'কৃতি শিক্ষার্থী সম্মাননা তালিকা'}
                {activeTab === 'routines' && 'ক্লাস ও পরীক্ষার রুটিন'}
                {activeTab === 'supplements' && 'অধ্যয়ন সহায়ক সামগ্রী ও লেকচার শিট'}
                {activeTab === 'assignments' && 'শিক্ষার্থী অ্যাসাইনমেন্ট'}
                {activeTab === 'result' && 'অনলাইন ফলাফল অনুসন্ধান'}
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {Boolean(isLoggedIn || (typeof window !== 'undefined' && localStorage.getItem('rcc_admin_authed') === 'true')) && (
            <button
              onClick={() => {
                if (pageMeta && onEditPage) {
                  onEditPage(pageMeta);
                } else if (onOpenAdmin) {
                  onOpenAdmin();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--theme-primary)] hover:opacity-90 text-white rounded font-bold text-xs shadow-xs ring-2 ring-emerald-500/50 hover:scale-102 transition-all cursor-pointer"
              title="এই পেজের শিক্ষার্থী তথ্য এডিট করুন"
            >
              <span>✏️ পেজ এডিট করুন</span>
            </button>
          )}

          <button
            onClick={handlePrint}
            className="p-1 hover:bg-gray-200 text-gray-600 rounded transition-colors"
            title="প্রিন্ট করুন"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="text-white p-5 sm:p-7" style={{ background: 'linear-gradient(to right, var(--theme-dark), var(--theme-primary))' }}>
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-11 h-11 rounded-lg bg-white/10 flex items-center justify-center border border-amber-400">
            <GraduationCap className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-serif">
              {standalone ? tabMeta.title : 'শিক্ষার্থী মেনু ও সেন্ট্রাল পোর্টাল'}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-200">
              {standalone
                ? tabMeta.subtitle
                : 'রাজশাহী কোর্ট কলেজের শ্রেণিভিত্তিক শিক্ষার্থী তালিকা, কৃতি শিক্ষার্থী, ক্লাস রুটিন, অ্যাসাইনমেন্ট ও ফলাফল'}
            </p>
          </div>
        </div>

        {/* Quick Stats Strip (roster only in standalone mode) */}
        {(!standalone || activeTab === 'roster') && (
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4 max-w-lg bg-black/25 p-2.5 rounded-lg border border-white/10 text-center text-xs">
          <div>
            <span className="text-gray-300 text-[10px] sm:text-xs">মোট ডাটাবেজ</span>
            <p className="text-base sm:text-lg font-bold text-amber-300 font-mono">{totalStudents} জন</p>
          </div>
          <div className="border-x border-white/10">
            <span className="text-gray-300 text-[10px] sm:text-xs">ছাত্র</span>
            <p className="text-base sm:text-lg font-bold text-white font-mono">{maleCount} জন</p>
          </div>
          <div>
            <span className="text-gray-300 text-[10px] sm:text-xs">ছাত্রী</span>
            <p className="text-base sm:text-lg font-bold text-emerald-300 font-mono">{femaleCount} জন</p>
          </div>
        </div>
        )}
      </div>

      {/* Navigation Sub-Tabs (hidden in standalone mode — one sub-page per page) */}
      {!standalone && (
      <div className="flex items-center overflow-x-auto bg-gray-100 border-b border-gray-300 px-4 pt-2 gap-1 text-xs">
        <button
          onClick={() => setActiveTab('roster')}
          className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
            activeTab === 'roster'
              ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
              : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <Users className="w-3.5 h-3.5 text-emerald-700" />
          <span>শ্রেণি ও বিভাগভিত্তিক তালিকা</span>
        </button>

        <button
          onClick={() => setActiveTab('meritorious')}
          className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
            activeTab === 'meritorious'
              ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
              : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <Trophy className="w-3.5 h-3.5 text-amber-600" />
          <span>কৃতি শিক্ষার্থীদের তালিকা</span>
        </button>

        <button
          onClick={() => setActiveTab('routines')}
          className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
            activeTab === 'routines'
              ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
              : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <Calendar className="w-3.5 h-3.5 text-emerald-700" />
          <span>ক্লাস রুটিন</span>
        </button>

        <button
          onClick={() => setActiveTab('supplements')}
          className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
            activeTab === 'supplements'
              ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
              : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
          <span>সাপ্লিমেন্ট ও স্টাডি মেটেরিয়াল</span>
        </button>

        <button
          onClick={() => setActiveTab('assignments')}
          className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
            activeTab === 'assignments'
              ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
              : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-emerald-700" />
          <span>অ্যাসাইনমেন্ট</span>
        </button>

        <button
          onClick={() => setActiveTab('result')}
          className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
            activeTab === 'result'
              ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
              : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <Award className="w-3.5 h-3.5 text-amber-600" />
          <span>অনলাইন ফলাফল অনুসন্ধান</span>
        </button>
      </div>
      )}

      <div className="p-4 sm:p-6">
        {/* ================= TAB 1: ROSTER (শ্রেণি, বিভাগ ও লিঙ্গভিত্তিক তালিকা) ================= */}
        {activeTab === 'roster' && (
          <div className="space-y-4">
            {/* Multi-tier Filters */}
            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg border border-gray-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              {/* Search input */}
              <div className="relative">
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">শিক্ষার্থীর নাম / রোল / রেজি</label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="রোল বা নাম লিখুন..."
                    className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none text-xs"
                  />
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                </div>
              </div>

              {/* Class Filter */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">শ্রেণি নির্বাচন</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none text-xs bg-white"
                >
                  <option value="all">সকল শ্রেণি</option>
                  <option value="একাদশ শ্রেণি">একাদশ শ্রেণি</option>
                  <option value="দ্বাদশ শ্রেণি">দ্বাদশ শ্রেণি</option>
                  <option value="স্নাতক (পাস)">স্নাতক (পাস)</option>
                  <option value="স্নাতক (সম্মান)">স্নাতক (সম্মান)</option>
                </select>
              </div>

              {/* Department / Group Filter */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">বিভাগ / শাখা</label>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none text-xs bg-white"
                >
                  <option value="all">সকল বিভাগ</option>
                  <option value="বিজ্ঞান">বিজ্ঞান বিভাগ</option>
                  <option value="মানবিক">মানবিক বিভাগ</option>
                  <option value="ব্যবসায় শিক্ষা">ব্যবসায় শিক্ষা বিভাগ</option>
                  <option value="কলা">কলা অনুষদ</option>
                </select>
              </div>

              {/* Gender Filter */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">লিঙ্গভিত্তিক ফিল্টার</label>
                <select
                  value={selectedGender}
                  onChange={(e) => setSelectedGender(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none text-xs bg-white"
                >
                  <option value="all">উভয় (ছাত্র ও ছাত্রী)</option>
                  <option value="ছাত্র">শুধুমাত্র ছাত্র</option>
                  <option value="ছাত্রী">শুধুমাত্র ছাত্রী</option>
                </select>
              </div>
            </div>

            {/* Students Table */}
            <div className="overflow-x-auto border border-gray-300 rounded-lg shadow-2xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[var(--theme-dark)] text-white font-semibold">
                    <th className="p-2.5 border border-emerald-800">রোল</th>
                    <th className="p-2.5 border border-emerald-800">শিক্ষার্থীর নাম</th>
                    <th className="p-2.5 border border-emerald-800">শ্রেণি ও শিক্ষাবর্ষ</th>
                    <th className="p-2.5 border border-emerald-800">বিভাগ / গ্রুপ</th>
                    <th className="p-2.5 border border-emerald-800">লিঙ্গ</th>
                    <th className="p-2.5 border border-emerald-800">রেজিস্ট্রেশন</th>
                    <th className="p-2.5 border border-emerald-800">স্ট্যাটাস</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((std, idx) => (
                      <tr key={std.id} className={idx % 2 === 0 ? 'bg-white hover:bg-gray-50' : 'bg-gray-50/60 hover:bg-gray-100'}>
                        <td className="p-2.5 border border-gray-200 font-mono font-bold text-emerald-900">
                          {std.roll}
                        </td>
                        <td className="p-2.5 border border-gray-200 font-semibold text-gray-900">
                          {std.name}
                        </td>
                        <td className="p-2.5 border border-gray-200 text-gray-700">
                          {std.classGroup} ({std.session})
                        </td>
                        <td className="p-2.5 border border-gray-200">
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-100 text-emerald-800">
                            {std.department || 'সাধারণ'}
                          </span>
                        </td>
                        <td className="p-2.5 border border-gray-200 text-gray-700">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            std.gender === 'ছাত্রী' ? 'bg-pink-100 text-pink-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {std.gender || 'ছাত্র'}
                          </span>
                        </td>
                        <td className="p-2.5 border border-gray-200 font-mono text-gray-600">
                          {std.reg}
                        </td>
                        <td className="p-2.5 border border-gray-200">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            std.status === 'কৃতকার্য' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {std.status} (জিপিএ {std.gpa})
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-gray-500">
                        কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি।
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 2: MERITORIOUS STUDENTS (কৃতি শিক্ষার্থীদের তালিকা) ================= */}
        {activeTab === 'meritorious' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50/70 p-3.5 rounded-lg border border-amber-200">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-600" />
                <h3 className="text-sm font-bold text-amber-950 font-serif">
                  প্রতি বছরের কৃতি শিক্ষার্থী ও মেধা তালিকা (Honors Roll)
                </h3>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <label className="font-semibold text-amber-900">শিক্ষাবর্ষ নির্বাচন:</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="px-2.5 py-1 border border-amber-300 rounded bg-white text-xs outline-none"
                >
                  <option value="all">সকল বছর</option>
                  <option value="২০২৬">২০২৬ সাল</option>
                  <option value="২০২৫">২০২৫ সাল</option>
                  <option value="২০২৪">২০২৪ সাল</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {filteredMeritStudents.map((merit) => (
                <div 
                  key={merit.id}
                  className="p-4 rounded-xl border border-gray-200 bg-white hover:border-amber-400 hover:shadow-md transition-all flex flex-col items-center text-center relative overflow-hidden group"
                >
                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400 text-emerald-950">
                    {merit.year}
                  </div>
                  <div className="w-20 h-20 rounded-full border-2 border-amber-400 p-0.5 overflow-hidden mb-3 shadow-xs">
                    <img
                      src={merit.photoUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"}
                      alt={merit.name}
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <h4 className="text-sm font-bold text-gray-900 leading-snug">{merit.name}</h4>
                  <p className="text-xs text-gray-500 font-medium">রোল: {merit.roll} • {merit.group} বিভাগ</p>
                  <div className="mt-2.5 px-3 py-1 bg-amber-50 rounded-full border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{merit.achievement}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 3: CLASS ROUTINES (ক্লাস রুটিন) ================= */}
        {activeTab === 'routines' && (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-lg flex items-center justify-between text-xs text-emerald-950">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-700" />
                <span className="font-semibold">শ্রেণিভিত্তিক সেন্ট্রাল ক্লাস রুটিন (Google Drive সংযুক্ত):</span>
              </div>
              <span className="text-emerald-700 font-mono text-[11px]">শিক্ষাবর্ষ ২০২৬-২০২৭</span>
            </div>

            <div className="space-y-3">
              {routines.map((routine) => (
                <div
                  key={routine.id}
                  className="p-4 rounded-lg border border-gray-200 bg-white hover:border-emerald-400 hover:shadow-xs transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center space-x-3">
                    <span className="p-2.5 bg-emerald-100 text-emerald-800 rounded-lg shrink-0">
                      <Calendar className="w-5 h-5" />
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-gray-900">{routine.title}</h4>
                      <p className="text-xs text-gray-500 mt-0.5">
                        শ্রেণি: <span className="font-semibold text-gray-700">{routine.classLevel}</span> • 
                        শাখা: <span className="font-semibold text-gray-700">{routine.group}</span> • 
                        কার্যকর: <span className="text-emerald-800 font-medium">{routine.effectiveDate}</span>
                      </p>
                    </div>
                  </div>

                  <a
                    href={routine.driveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded text-xs font-semibold transition-colors shadow-2xs shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>রুটিন দেখুন / ডাউনলোড (Drive PDF)</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 4: SUPPLEMENTS (সাপ্লিমেন্ট ও স্টাডি মেটেরিয়াল) ================= */}
        {activeTab === 'supplements' && (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 p-3.5 rounded-lg flex items-center gap-2 text-xs text-blue-950">
              <BookOpen className="w-4 h-4 text-blue-700" />
              <span className="font-semibold">অনলাইন লেকচার নোট, হ্যান্ডআউট ও পাঠ সহায়িকা (PDF):</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {supplements.map((sup) => (
                <div
                  key={sup.id}
                  className="p-4 rounded-lg border border-gray-200 bg-white hover:border-blue-400 hover:shadow-xs transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-100 text-blue-800">
                        {sup.subject}
                      </span>
                      <span className="text-[10px] text-gray-400">{sup.publishDate}</span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-gray-900 leading-snug">{sup.title}</h4>
                    <p className="text-[11px] text-gray-500 mt-1">
                      {sup.classLevel} {sup.teacherName && `• ${sup.teacherName}`}
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-[10px] text-gray-400">Google Drive Host</span>
                    <a
                      href={sup.driveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-1 px-2.5 py-1 bg-blue-800 hover:bg-blue-900 text-white rounded text-xs font-semibold transition-colors"
                    >
                      <Download className="w-3 h-3" />
                      <span>লেকচার শিট ডাউনলোড</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 5: ASSIGNMENTS (অ্যাসাইনমেন্ট) ================= */}
        {activeTab === 'assignments' && (
          <div className="space-y-4">
            <div className="bg-purple-50 border border-purple-200 p-3.5 rounded-lg flex items-center gap-2 text-xs text-purple-950">
              <FileText className="w-4 h-4 text-purple-700" />
              <span className="font-semibold">শ্রেণিভিত্তিক সাপ্তাহিক ও টার্ম অ্যাসাইনমেন্ট শিট:</span>
            </div>

            <div className="space-y-3">
              {assignments.map((asg) => (
                <div
                  key={asg.id}
                  className="p-4 rounded-lg border border-gray-200 bg-white hover:border-purple-400 hover:shadow-xs transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-100 text-purple-800">
                        {asg.subject}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        asg.status === 'চলমান' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {asg.status}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-gray-900">{asg.title}</h4>
                    <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      <span>জমাদানের শেষ তারিখ: <strong className="text-rose-700">{asg.deadline}</strong></span>
                      <span>• শ্রেণি: {asg.classLevel}</span>
                    </p>
                  </div>

                  <a
                    href={asg.driveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-purple-800 hover:bg-purple-900 text-white rounded text-xs font-semibold transition-colors shadow-2xs shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>প্রশ্নপত্র ডাউনলোড (PDF)</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 6: ONLINE RESULT SEARCH (অনলাইন ফলাফল অনুসন্ধান) ================= */}
        {activeTab === 'result' && (
          <div className="space-y-6">
            {/* Search Card */}
            <div className="bg-gray-50 border border-gray-300 rounded-lg p-5 max-w-xl mx-auto shadow-2xs">
              <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center space-x-2 border-b border-gray-200 pb-2">
                <Search className="w-4 h-4 text-emerald-700" />
                <span>ব্যক্তিগত ফলাফল ও মার্কশিট অনুসন্ধান করুন</span>
              </h3>

              <form onSubmit={handleResultSearch} className="space-y-3 text-xs">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">পরীক্ষার নাম</label>
                  <select
                    value={searchExam}
                    onChange={(e) => setSearchExam(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none bg-white text-xs"
                  >
                    <option>একাদশ শ্রেণি বার্ষিক পরীক্ষা ২০২৬</option>
                    <option>দ্বাদশ শ্রেণি নির্বাচনী পরীক্ষা ২০২৬</option>
                    <option>এইচএসসি প্রাক-নির্বাচনী পরীক্ষা ২০২৬</option>
                    <option>স্নাতক (পাস) প্রথম বর্ষ চূড়ান্ত পরীক্ষা ২০২৫</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">ক্লাস রোল নম্বর *</label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: 101"
                      value={searchRoll}
                      onChange={(e) => setSearchRoll(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">রেজিস্ট্রেশন নম্বর (ঐচ্ছিক)</label>
                    <input
                      type="text"
                      placeholder="যেমন: 2026101234"
                      value={searchReg}
                      onChange={(e) => setSearchReg(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none font-mono text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-[var(--theme-primary)] hover:opacity-90 text-white rounded font-bold text-xs shadow-xs transition-colors mt-2"
                >
                  ফলাফল দেখুন
                </button>
              </form>
            </div>

            {/* Marksheet Output */}
            {searchSubmitted && (
              <div className="max-w-2xl mx-auto animate-in fade-in duration-300">
                {searchResultStudent ? (
                  <div className="bg-white border-2 border-emerald-800 rounded-lg p-6 shadow-md print:border-black">
                    {/* Marksheet Header */}
                    <div className="text-center border-b-2 border-emerald-800 pb-4 mb-4">
                      <div className="w-12 h-12 mx-auto rounded-full bg-emerald-900 text-amber-300 font-bold flex items-center justify-center text-xs mb-1">
                        RCC
                      </div>
                      <h3 className="text-base sm:text-lg font-bold font-serif text-emerald-950">
                        রাজশাহী কোর্ট কলেজ, রাজপাড়া, রাজশাহী
                      </h3>
                      <p className="text-xs text-gray-600 font-medium">{searchExam}</p>
                      <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider mt-1 bg-emerald-50 inline-block px-3 py-0.5 rounded">
                        অফিসিয়াল মার্কশিট ও গ্রেড শীট
                      </h4>
                    </div>

                    {/* Student Info Box */}
                    <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50 p-3 rounded border border-gray-200 mb-4">
                      <p><strong>শিক্ষার্থীর নাম:</strong> {searchResultStudent.name}</p>
                      <p><strong>শ্রেণি ও গ্রুপ:</strong> {searchResultStudent.classGroup}</p>
                      <p><strong>রোল নম্বর:</strong> <span className="font-mono font-bold text-emerald-900">{searchResultStudent.roll}</span></p>
                      <p><strong>রেজিস্ট্রেশন:</strong> <span className="font-mono">{searchResultStudent.reg}</span></p>
                      <p><strong>শিক্ষাবর্ষ:</strong> {searchResultStudent.session}</p>
                      <p><strong>ফলাফল স্ট্যাটাস:</strong> <span className="text-emerald-700 font-bold">{searchResultStudent.status}</span></p>
                    </div>

                    {/* Subject-wise Marks Table */}
                    {searchResultStudent.subjectMarks && searchResultStudent.subjectMarks.length > 0 && (
                      <div className="border border-gray-300 rounded overflow-hidden mb-4">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-gray-100 text-gray-700 border-b border-gray-300">
                            <tr>
                              <th className="p-2">বিষয়ের নাম</th>
                              <th className="p-2 text-center">নম্বর</th>
                              <th className="p-2 text-center">লেটার গ্রেড</th>
                              <th className="p-2 text-center">গ্রেড পয়েন্ট</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {searchResultStudent.subjectMarks.map((sub, sIdx) => (
                              <tr key={sIdx} className="hover:bg-gray-50">
                                <td className="p-2 text-gray-800">{sub.subject}</td>
                                <td className="p-2 text-center font-mono">{sub.marks}</td>
                                <td className="p-2 text-center font-bold text-emerald-900">{sub.grade}</td>
                                <td className="p-2 text-center font-mono">{sub.point.toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* GPA Highlight */}
                    <div className="bg-emerald-950 text-white p-3 rounded flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-semibold">সর্বমোট অর্জিত জিপিএ (GPA):</span>
                      <span className="text-lg sm:text-xl font-bold font-mono text-amber-300">
                        {searchResultStudent.gpa} / ৫.০০
                      </span>
                    </div>

                    {/* Print Action */}
                    <div className="mt-4 flex justify-end print:hidden">
                      <button
                        onClick={handlePrint}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-gray-800 hover:bg-black text-white rounded text-xs font-semibold"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>মার্কশিট প্রিন্ট / সংরক্ষণ</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 text-center bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs">
                    <XCircle className="w-8 h-8 mx-auto text-rose-500 mb-2" />
                    <p className="font-bold text-sm">কোনো ফলাফল পাওয়া যায়নি!</p>
                    <p className="mt-1 text-gray-600">অনুগ্রহ করে সঠিক রোল নম্বর দিয়ে পুনরায় চেষ্টা করুন। (ডেমো রোল: 101, 102, 201, 301, 401, 501)</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Other student sub-pages (standalone mode only) */}
      {standalone && onNavigate && (
        <div className="mx-4 sm:mx-6 mb-6 p-4 rounded-lg border border-gray-200 bg-gray-50">
          <h3 className="text-xs font-bold text-gray-800 mb-2.5">অন্যান্য শিক্ষার্থী পেজ</h3>
          <ul className="space-y-1.5">
            {otherStudentPages.map((page) => (
              <li key={page.slug}>
                <button
                  type="button"
                  onClick={() => onNavigate(page.slug)}
                  className="w-full text-left flex items-center space-x-2 py-1 px-1.5 rounded hover:bg-emerald-50 text-xs text-gray-700 hover:text-emerald-900 transition-colors cursor-pointer"
                >
                  <span className="text-emerald-600 shrink-0">▶</span>
                  <span className="hover:underline">{page.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
