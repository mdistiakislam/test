import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Send, 
  CheckCircle2, 
  Printer, 
  ArrowLeft, 
  Building, 
  Edit, 
  ShieldCheck,
  Table as TableIcon
} from 'lucide-react';
import { SiteSettings, CustomPage } from '../types';

interface ContactPageViewProps {
  settings: SiteSettings;
  page?: CustomPage | null;
  onBack: () => void;
  onEditPage?: (page: CustomPage) => void;
  isLoggedIn?: boolean;
}

export const ContactPageView: React.FC<ContactPageViewProps> = ({
  settings,
  page,
  onBack,
  onEditPage,
  isLoggedIn
}) => {
  const isActuallyLoggedIn = Boolean(
    isLoggedIn || 
    (typeof window !== 'undefined' && localStorage.getItem('rcc_admin_authed') === 'true')
  );

  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formMessage.trim()) return;

    // Save inquiry to localStorage
    const inquiries = JSON.parse(localStorage.getItem('rcc_inquiries') || '[]');
    inquiries.unshift({
      id: `inq-${Date.now()}`,
      name: formName,
      email: formEmail,
      phone: formPhone,
      subject: formSubject,
      message: formMessage,
      date: new Date().toISOString()
    });
    localStorage.setItem('rcc_inquiries', JSON.stringify(inquiries));

    setSubmitted(true);
    setTimeout(() => {
      setFormName('');
      setFormEmail('');
      setFormPhone('');
      setFormSubject('');
      setFormMessage('');
      setSubmitted(false);
    }, 4000);
  };

  return (
    <article className="w-full bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden mb-8 animate-in fade-in duration-200">
      {/* Top Breadcrumb & Actions */}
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
          <span className="text-gray-500">যোগাযোগ</span>
          <span>/</span>
          <span className="text-gray-900 font-medium">অফিস ও হেল্পডেস্ক</span>
        </div>

        <div className="flex items-center space-x-2">
          {isActuallyLoggedIn && page && onEditPage && (
            <button
              onClick={() => onEditPage(page)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-bold text-xs transition-all shadow-xs ring-2 ring-emerald-500/50 hover:scale-102"
              title="এই কন্টাক্ট পেজটির সকল তথ্য এডিট করুন"
            >
              <Edit className="w-3.5 h-3.5 text-amber-300" />
              <span>পেজ এডিট করুন</span>
            </button>
          )}

          <button
            onClick={() => window.print()}
            className="p-1 hover:bg-gray-200 text-gray-600 rounded transition-colors"
            title="প্রিন্ট করুন"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Admin Notice Bar when Logged In */}
      {isActuallyLoggedIn && page && onEditPage && (
        <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-b border-emerald-200 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-emerald-700 text-white rounded">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
            </span>
            <span className="font-bold">মাস্টার অ্যাডমিন কন্ট্রোল:</span>
            <span>কন্টাক্ট পেজের তথ্য, ফোন নম্বর বা যোগাযোগের তালিকা এডিট করতে পাশের বাটনে ক্লিক করুন।</span>
          </div>
          <button
            onClick={() => onEditPage(page)}
            className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded shadow-xs"
          >
            <Edit className="w-3 h-3 text-amber-300" />
            <span>কন্টাক্ট পেজ এডিট করুন</span>
          </button>
        </div>
      )}

      {/* Hero Header */}
      <div className="p-6 bg-linear-to-r from-emerald-900 via-teal-900 to-emerald-950 text-white">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-wide font-serif">
          {page?.title || 'যোগাযোগ ও সহায়তা কেন্দ্র (Contact Us)'}
        </h1>
        <p className="text-emerald-200 text-xs sm:text-sm mt-1">
          {page?.subtitle || 'রাজশাহী কোর্ট কলেজ, রাজপাড়া, রাজশাহী'}
        </p>
      </div>

      <div className="p-6 space-y-8">
        {/* Contact Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Building className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-gray-900 text-xs">ক্যাম্পাস অবস্থান</h4>
            <p className="text-gray-600 text-xs leading-relaxed">
              {settings.locationBn || 'রাজপাড়া, রাজশাহী বাইপাস সংলগ্ন, রাজশাহী - ৬০০০'}
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center">
              <Phone className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-gray-900 text-xs">টেলিফোন ও হটলাইন</h4>
            <p className="text-gray-600 text-xs leading-relaxed font-mono">
              {settings.phone || '০৭২১-৭৭২৪১২'}<br />
              মোবাইল: ০১৭১৭-০১৬১৯৯
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-gray-900 text-xs">ইমেইল ঠিকানা</h4>
            <p className="text-gray-600 text-xs leading-relaxed font-mono">
              {settings.email || 'principal@rajcourtcollege.edu.bd'}
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-gray-900 text-xs">অফিস সময়সূচি</h4>
            <p className="text-gray-600 text-xs leading-relaxed">
              রবিবার - বৃহস্পতিবার<br />
              সকাল ৯:০০ - বিকাল ৪:০০ (ছুটির দিন ব্যতিত)
            </p>
          </div>
        </div>

        {/* Custom Editable Table from Page CMS */}
        {page?.table && page.table.headers && page.table.headers.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
              <TableIcon className="w-4 h-4" />
              <span>{page.table.caption || 'দাপ্তরিক যোগাযোগ তালিকা'}</span>
            </div>
            <div className="overflow-x-auto border border-gray-300 rounded-lg shadow-2xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-emerald-800 text-white font-semibold">
                    {page.table.headers.map((h, idx) => (
                      <th key={idx} className="p-2.5 border-b border-emerald-900">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {page.table.rows.map((row: any, rIdx) => {
                    const cells: string[] = Array.isArray(row) ? row : (row && Array.isArray(row.cells) ? row.cells : []);
                    return (
                      <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50/70 hover:bg-emerald-50/40'}>
                        {cells.map((cell, cIdx) => (
                          <td key={cIdx} className="p-2.5 text-gray-800">{cell}</td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Contact Form & Google Map Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4 border-t border-gray-200">
          {/* Inquiry Form */}
          <div className="md:col-span-6 space-y-4">
            <div className="space-y-1">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <Send className="w-4 h-4 text-emerald-700" />
                <span>আমাদের বার্তা পাঠান (Contact & Inquiry Form)</span>
              </h3>
              <p className="text-gray-500 text-xs">
                ভর্তি, পরীক্ষা বা যেকোনো প্রশাসনিক তথ্যের জন্য নিচের ফর্মটি পূরণ করুন।
              </p>
            </div>

            {submitted ? (
              <div className="p-5 bg-emerald-50 border border-emerald-300 rounded-xl text-center space-y-2 text-xs">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-emerald-950 text-sm">আপনার বার্তা সফলভাবে গৃহীত হয়েছে!</h4>
                <p className="text-emerald-800">আমাদের হেল্পডেস্ক টিম শীঘ্রই আপনার সাথে যোগাযোগ করবে। ধন্যবাদ।</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">আপনার নাম *</label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="পুরো নাম লিখুন"
                      className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">মোবাইল নম্বর *</label>
                    <input
                      type="tel"
                      required
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      placeholder="০১৭১২-XXXXXX"
                      className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">ইমেইল (ঐচ্ছিক)</label>
                    <input
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="example@mail.com"
                      className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">বিষয় *</label>
                    <input
                      type="text"
                      required
                      value={formSubject}
                      onChange={(e) => setFormSubject(e.target.value)}
                      placeholder="যেমন: ভর্তি সম্পর্কিত তথ্য"
                      className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-1">বার্তা বা প্রশ্ন *</label>
                  <textarea
                    rows={4}
                    required
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder="আপনার বার্তা বা প্রশ্ন বিস্তারিত লিখুন..."
                    className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-amber-300" />
                  <span>বার্তা পাঠান</span>
                </button>
              </form>
            )}
          </div>

          {/* Location Map Preview */}
          <div className="md:col-span-6 space-y-3">
            <div className="space-y-1">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-600" />
                <span>ক্যাম্পাস লোকেশন (গুগল ম্যাপ)</span>
              </h3>
              <p className="text-gray-500 text-xs">
                রাজশাহী কোর্ট কলেজ, রাজপাড়া, রাজশাহী (বোর্ড কেন্দ্র কোড: ১২৬)
              </p>
            </div>

            <div className="w-full h-[280px] rounded-xl overflow-hidden border border-gray-300 shadow-sm relative">
              <iframe
                title="Rajshahi Court College Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3634.3989392231267!2d88.56157817596205!3d24.367425164807464!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39fbefd2d2a41753%3A0xe54b4231b53e80ab!2sRajshahi%20Court%20College!5e0!3m2!1sen!2sbd!4v1700000000000!5m2!1sen!2sbd"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
