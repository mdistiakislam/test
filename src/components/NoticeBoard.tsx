import React from 'react';
import { Play, Globe, FileText, ArrowRight, Download, Calendar } from 'lucide-react';
import { NoticeItem } from '../types';

interface NoticeBoardProps {
  notices: NoticeItem[];
  onSelectNotice: (notice: NoticeItem) => void;
  onViewAllNotices: () => void;
}

export const NoticeBoard: React.FC<NoticeBoardProps> = ({ 
  notices, 
  onSelectNotice, 
  onViewAllNotices 
}) => {
  return (
    <div className="w-full bg-white border border-gray-300 rounded shadow-xs mb-6 overflow-hidden">
      {/* Header with globe icon */}
      <div className="p-3 border-b border-gray-200 flex items-center justify-between" style={{ background: 'linear-gradient(to right, var(--theme-primary), var(--theme-dark))' }}>
        <div className="flex items-center space-x-2.5">
          {/* Globe icon badge in the theme colour */}
          <div className="w-9 h-9 rounded-full bg-white/15 border border-white/40 flex items-center justify-center text-white shadow-2xs">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-bold text-white tracking-tight font-serif">
              Notice Board (নোটিশ বোর্ড)
            </h3>
            <p className="text-[11px] text-white/80">সর্বশেষ বিজ্ঞপ্তি ও আদেশসমূহ</p>
          </div>
        </div>

        <button
          onClick={onViewAllNotices}
          className="text-xs text-white hover:text-white/80 font-semibold flex items-center gap-1 hover:underline"
        >
          <span>আর্কাইভ</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Notice List */}
      <div className="p-3 space-y-2">
        {notices.slice(0, 5).map((notice, index) => (
          <div
            key={notice.id || index}
            onClick={() => onSelectNotice(notice)}
            className="group flex items-start space-x-2 p-1.5 hover:bg-[color-mix(in_srgb,var(--theme-primary)_8%,white)] rounded cursor-pointer transition-colors border-b border-dashed border-gray-100 last:border-0"
          >
            {/* Green bullet triangle arrow matching screenshot */}
            <span className="text-[var(--theme-primary)] mt-1 shrink-0 group-hover:translate-x-0.5 transition-transform">
              <Play className="w-2.5 h-2.5 fill-[var(--theme-primary)]" />
            </span>

            {/* Notice Title */}
            <div className="flex-1">
              <p className="text-xs md:text-[13px] text-gray-800 group-hover:text-[var(--theme-dark)] leading-snug font-normal">
                {notice.title}
              </p>
              <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-500">
                <span className="flex items-center gap-1">
                  <Calendar className="w-2.5 h-2.5 text-gray-400" />
                  {notice.publishDate}
                </span>
                {notice.category && (
                  <span className="px-1.5 py-0.2 rounded bg-gray-100 text-gray-600 border border-gray-200">
                    {notice.category}
                  </span>
                )}
                {notice.isPinned && (
                  <span className="px-1.5 py-0.2 rounded bg-red-100 text-red-700 font-medium">
                    জরুরি
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}

        {notices.length === 0 && (
          <p className="text-xs text-gray-500 text-center py-4">বর্তমানে কোনো নোটিশ নেই।</p>
        )}
      </div>

      {/* View All Button on bottom right (matching screenshot) */}
      <div className="p-2.5 bg-gray-50 border-t border-gray-200 flex justify-end">
        <button
          onClick={onViewAllNotices}
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs px-3.5 py-1.5 rounded font-medium shadow-2xs border border-gray-300 transition-colors flex items-center gap-1"
        >
          <span>View All</span>
          <ArrowRight className="w-3 h-3 text-gray-600" />
        </button>
      </div>
    </div>
  );
};
