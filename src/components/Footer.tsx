import React from 'react';
import { ArrowUp, MapPin, Phone, Mail, Globe, Shield } from 'lucide-react';
import { SiteSettings } from '../types';

interface FooterProps {
  settings: SiteSettings;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onOpenAdmin }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#1e2329] text-gray-300 text-xs mt-12 border-t-4 border-[var(--theme-primary)] relative">
      {/* College Information Strip */}
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 border-b border-gray-700/60">
        <div>
          <h4 className="text-white font-bold text-sm mb-2 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--theme-primary)]"></span>
            <span>{settings.collegeNameBn}</span>
          </h4>
          <p className="text-gray-400 text-xs leading-relaxed mb-3">
            {settings.collegeNameEn}
          </p>
          <div className="space-y-1 text-gray-300">
            <p className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
              <span>{settings.locationBn}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
              <span>ফোন: {settings.phone}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
              <span>ইমেইল: {settings.email}</span>
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm mb-2">জরুরি তথ্য</h4>
          <ul className="space-y-1.5 text-gray-300">
            <li>• EIIN: <span className="text-[var(--theme-accent)] font-mono font-semibold">{settings.eiin}</span></li>
            <li>• কলেজ কোড: <span className="text-[var(--theme-accent)] font-mono font-semibold">{settings.collegeCode}</span></li>
            {settings.customFields
              ?.filter(f => f.displayLocation === 'footer' || f.displayLocation === 'both')
              .map(f => (
                <li key={f.id}>• {f.title}: <span className="text-[var(--theme-accent)] font-semibold">{f.value}</span></li>
              ))}
            <li>• অফিস সময়: সকাল ৯:০০ টা - বিকাল ৪:০০ টা (রবি-বৃহঃ)</li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm mb-2">প্রশাসনিক অ্যাক্সেস</h4>
          <p className="text-gray-400 text-xs mb-3">
            কলেজ পরিচালনা পর্ষদ ও অনুমোদিত শিক্ষকদের জন্য সেন্ট্রাল ডাটাবেজ অ্যাডমিন পোর্টাল।
          </p>
          <button
            onClick={onOpenAdmin}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-[var(--theme-primary)] hover:opacity-90 text-white rounded text-xs font-semibold transition-colors"
          >
            <Shield className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
            <span>কলেজ লগইন</span>
          </button>
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-400 border-t border-gray-800">
        <p className="font-medium text-gray-300">
          {settings.copyrightBn || "All rights reserved © 2026, Rajshahi Court College. Design & Development by Md Ishtiak Islam"}
        </p>
        <p className="mt-1 sm:mt-0 text-[var(--theme-accent)] font-medium">
          ডিজাইন ও ডেভেলপমেন্ট: এমডি ইশতিয়াক ইসলাম
        </p>
      </div>

      {/* Floating Magenta / Pink Back to Top Button (Exact color & position from screenshot) */}
      <button
        onClick={scrollToTop}
        aria-label="Back to Top"
        className="fixed bottom-6 right-6 z-40 w-10 h-10 bg-[#c03975] hover:bg-[#a82a61] text-white rounded flex items-center justify-center shadow-lg transition-all duration-300 transform hover:-translate-y-1"
        title="উপরে যান"
      >
        <ArrowUp className="w-5 h-5 stroke-[2.5]" />
      </button>
    </footer>
  );
};
