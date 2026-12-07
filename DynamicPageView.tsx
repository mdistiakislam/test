import React from 'react';
import { 
  ArrowLeft, 
  Calendar, 
  Download, 
  FileText, 
  CheckCircle2, 
  Table as TableIcon, 
  Clock, 
  Folder,
  Edit,
  Share2,
  Printer,
  ShieldCheck
} from 'lucide-react';
import { CustomPage } from '../types';

interface DynamicPageViewProps {
  page: CustomPage;
  onBack: () => void;
  onEditPage?: (page: CustomPage) => void;
  isLoggedIn?: boolean;
}

export const DynamicPageView: React.FC<DynamicPageViewProps> = ({ 
  page, 
  onBack, 
  onEditPage,
  isLoggedIn 
}) => {
  // Check both prop and localStorage to ensure zero delay or sync glitch
  const isActuallyLoggedIn = Boolean(
    isLoggedIn || 
    (typeof window !== 'undefined' && localStorage.getItem('rcc_admin_authed') === 'true')
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <article className="w-full bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden mb-8 animate-in fade-in duration-300">
      {/* Top Breadcrumb & Action Strip */}
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center space-x-2 text-gray-600">
          <button
            onClick={onBack}
            className="inline-flex items-center space-x-1 text-emerald-800 hover:text-emerald-950 font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>হোম</span>
          </button>
          <span>/</span>
          <span className="text-gray-500">{page.category || 'তথ্য'}</span>
          <span>/</span>
          <span className="text-gray-900 font-medium truncate max-w-xs">{page.title}</span>
        </div>

        <div className="flex items-center space-x-2">
          {/* ONLY show 'পেজ এডিট করুন' if logged in */}
          {isActuallyLoggedIn && onEditPage && (
            <button
              onClick={() => onEditPage(page)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-bold text-xs transition-all shadow-xs ring-2 ring-emerald-500/50 hover:scale-102"
              title="লগইন অবস্থায় এই পেজটি সরাসরি এডিট করুন"
            >
              <Edit className="w-3.5 h-3.5 text-amber-300" />
              <span>পেজ এডিট করুন</span>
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

      {/* Admin Notice Bar when Logged In */}
      {isActuallyLoggedIn && onEditPage && (
        <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-b border-emerald-200 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-emerald-700 text-white rounded">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
            </span>
            <span className="font-bold">মাস্টার অ্যাডমিন কন্ট্রোল:</span>
            <span>আপনি লগইন অবস্থায় আছেন। এই পেজের সমস্ত টেক্সট, টেবিল বা ড্রাইভ ফাইল এডিট করতে পাশের বাটনে ক্লিক করুন।</span>
          </div>
          <button
            onClick={() => onEditPage(page)}
            className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded shadow-xs transition-colors"
          >
            <Edit className="w-3 h-3 text-amber-300" />
            <span>এই পেজ এডিট করুন</span>
          </button>
        </div>
      )}

      {/* Featured Header & Banner */}
      <div className="p-4 sm:p-6 pb-2">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 flex items-center gap-1">
            <Folder className="w-3 h-3" />
            {page.category}
          </span>
          <span className="text-[11px] text-gray-400 font-mono">
            স্লাগ: /{page.slug}
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold font-serif text-gray-900 leading-tight">
          {page.title}
        </h1>

        {page.subtitle && (
          <p className="text-sm sm:text-base text-gray-600 mt-1 font-medium">
            {page.subtitle}
          </p>
        )}

        {page.updatedAt && (
          <div className="flex items-center space-x-3 text-xs text-gray-400 mt-3 pt-2 border-t border-gray-100">
            <span className="flex items-center space-x-1">
              <Calendar className="w-3 h-3" />
              <span>সর্বশেষ হালনাগাদ: {page.updatedAt.slice(0, 10)}</span>
            </span>
          </div>
        )}
      </div>

      {/* Featured Image if exists */}
      {page.featuredImage && (
        <div className="px-4 sm:px-6 my-3">
          <div className="w-full h-56 sm:h-72 md:h-80 rounded-lg overflow-hidden border border-gray-200 shadow-xs">
            <img 
              src={page.featuredImage} 
              alt={page.title} 
              className="w-full h-full object-cover" 
            />
          </div>
        </div>
      )}

      {/* Main Rich Content */}
      <div className="p-4 sm:p-6 pt-2 space-y-6 text-gray-700 leading-relaxed text-sm sm:text-base">
        <div className="whitespace-pre-line text-justify bg-gray-50/50 p-4 rounded-lg border border-gray-100 font-normal">
          {page.content}
        </div>

        {/* Custom Cell-by-Cell Interactive Table Grid */}
        {page.table && page.table.headers && page.table.headers.length > 0 && (
          <div className="my-6 space-y-2">
            {page.table.caption && (
              <div className="flex items-center space-x-2 text-emerald-900 font-bold text-sm sm:text-base">
                <TableIcon className="w-4 h-4 text-emerald-700" />
                <span>{page.table.caption}</span>
              </div>
            )}
            
            <div className="overflow-x-auto border border-gray-300 rounded shadow-2xs">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-emerald-900 text-white font-semibold">
                    {page.table.headers.map((h, idx) => (
                      <th key={idx} className="p-2.5 sm:p-3 border border-emerald-800 tracking-wider">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {page.table.rows && page.table.rows.map((row: any, rIdx) => {
                    const cells: string[] = Array.isArray(row) ? row : (row && Array.isArray(row.cells) ? row.cells : []);
                    return (
                      <tr 
                        key={rIdx} 
                        className={rIdx % 2 === 0 ? 'bg-white hover:bg-gray-50' : 'bg-gray-50/70 hover:bg-gray-100/70'}
                      >
                        {cells.map((cell, cIdx) => (
                          <td key={cIdx} className="p-2.5 sm:p-3 border border-gray-200 text-gray-800">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Attached Google Drive Documents & Forms (PDFs) */}
        {page.documents && page.documents.length > 0 && (
          <div className="mt-8 pt-4 border-t border-gray-200">
            <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center space-x-2">
              <FileText className="w-4 h-4 text-emerald-700" />
              <span>সংযুক্ত নথিপত্র ও গুগল ড্রাইভ নির্দেশিকা (PDF / Docs)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {page.documents.map((doc, idx) => (
                <div 
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-lg border border-gray-200 bg-gray-50 hover:bg-emerald-50/60 hover:border-emerald-300 transition-all group"
                >
                  <div className="flex items-center space-x-2.5 overflow-hidden pr-2">
                    <span className="p-2 bg-emerald-100 text-emerald-800 rounded group-hover:bg-emerald-800 group-hover:text-white transition-colors shrink-0">
                      <FileText className="w-4 h-4" />
                    </span>
                    <div className="truncate">
                      <p className="text-xs font-semibold text-gray-800 truncate group-hover:text-emerald-950">
                        {doc.title}
                      </p>
                      <p className="text-[10px] text-gray-500">
                        {doc.size || 'Google Drive Document'} • {doc.date || 'অনলাইন সংযুক্তি'}
                      </p>
                    </div>
                  </div>

                  <a
                    href={doc.fileUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1 px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-semibold shrink-0 shadow-2xs"
                    title="গুগল ড্রাইভ ফাইলে দেখুন"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>ভিউ / ডাউনলোড</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Footer Action Bar */}
      <div className="bg-gray-50 border-t border-gray-200 px-4 py-3 flex items-center justify-between text-xs text-gray-500">
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-1 text-emerald-800 hover:text-emerald-950 font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>হোম পেজে ফিরে যান</span>
        </button>

        {isActuallyLoggedIn && onEditPage && (
          <button
            onClick={() => onEditPage(page)}
            className="text-emerald-800 hover:underline font-semibold flex items-center gap-1"
          >
            <Edit className="w-3 h-3" />
            <span>এই পেজটি এডিট করতে ক্লিক করুন</span>
          </button>
        )}
      </div>
    </article>
  );
};
