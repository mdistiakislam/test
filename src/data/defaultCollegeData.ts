import { SiteSettings, NoticeItem, GoverningPerson, FeatureCard, VideoItem, ImportantLink, ThemePreset } from '../types';

// Ready-made website theme templates. The site's main chrome reads the
// selected preset through CSS variables (--theme-primary / --theme-dark /
// --theme-accent) set in App.tsx; 'custom' uses the admin's own colours.
export const THEME_PRESETS: ThemePreset[] = [
  { id: 'emerald', nameBn: 'পান্না সবুজ (বর্তমান)', nameEn: 'Emerald (Current)', primary: '#047857', dark: '#064e3b', accent: '#f59e0b' },
  { id: 'navy-teal', nameBn: 'গাঢ় নীল ও টিল', nameEn: 'Navy & Teal', primary: '#1e3a8a', dark: '#172554', accent: '#14b8a6' },
  { id: 'maroon-gold', nameBn: 'মেরুন ও সোনালি', nameEn: 'Maroon & Gold', primary: '#7f1d1d', dark: '#450a0a', accent: '#d97706' },
  { id: 'royal-blue', nameBn: 'রয়েল ব্লু', nameEn: 'Royal Blue', primary: '#1d4ed8', dark: '#172554', accent: '#f59e0b' },
  { id: 'forest', nameBn: 'বন সবুজ', nameEn: 'Forest Green', primary: '#166534', dark: '#14532d', accent: '#84cc16' },
];

export function resolveTheme(settings: Pick<SiteSettings, 'themeId' | 'primaryColor' | 'accentColor'>): { primary: string; dark: string; accent: string } {
  const preset = THEME_PRESETS.find(p => p.id === settings.themeId);
  if (preset) return { primary: preset.primary, dark: preset.dark, accent: preset.accent };
  // 'custom' (or an unknown id): use the admin's own colours; dark falls
  // back to the primary colour when no separate dark shade is stored.
  return {
    primary: settings.primaryColor || '#047857',
    dark: settings.primaryColor || '#047857',
    accent: settings.accentColor || '#f59e0b',
  };
}

export const defaultSiteSettings: SiteSettings = {
  collegeNameBn: "রাজশাহী কোর্ট কলেজ, রাজপাড়া, রাজশাহী",
  collegeNameEn: "Rajshahi Court College, Rajpara, Rajshahi",
  locationBn: "৯এইচজে৯+এমসিপি, রাজশাহী বাইপাস, রাজপাড়া, রাজশাহী-৬০০০",
  locationEn: "9HJ9+MCP, Rajshahi Bypass, Rajshahi, Bangladesh",
  phone: "০৭২১-৭৭২৪১২, ০১৭১৭-০১৬১৯৯",
  email: "rajcourtcollege@gmail.com",
  eiin: "126487",
  collegeCode: "2508",
  establishedYear: "১৯৮৪",
  marqueeText: "করোনাভাইরাস ও ডেঙ্গু প্রতিরোধে স্বাস্থ্যবিধি মেনে চলুন। আতঙ্কিত না হয়ে সচেতন থাকুন। ২০২৬-২০২৭ শিক্ষাবর্ষের একাদশ ও ডিগ্রি (পাস) কোর্সের নিয়মিত ক্লাস চলমান।",
  breakingNews: "অনার্স ও ডিগ্রি কোর্সসমূহ এবং ২০২৬-২০২৭ শিক্ষাবর্ষের একাদশ শ্রেণির ওরিয়েন্টেশন ও ভর্তি কার্যক্রম সংক্রান্ত বিজ্ঞপ্তি।",
  heroImageUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80",
  libraryImageUrl: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80",
  logoUrl: "https://api.iconify.design/lucide:graduation-cap.svg",
  menuLogoUrl: "https://api.iconify.design/lucide:school.svg",
  crestUrl: "https://api.iconify.design/lucide:award.svg",
  copyrightBn: "All rights reserved © 2026, Rajshahi Court College. Design & Development by Md Ishtiak Islam",
  loginInstruction: "কলেজের অনুমোদিত অ্যাডমিনগণ শুধুমাত্র এই প্যানেলে লগইন করতে পারবেন। লগইন সমস্যা হলে কলেজ অফিসে যোগাযোগ করুন।",
  // "Forgot password" link on the login panel — a wa.me link opens the
  // WhatsApp chat, from which the user can then place a WhatsApp call.
  // (A web link cannot force a WhatsApp voice call directly.)
  forgotPasswordUrl: "https://wa.me/8801640092412",
  forgotPasswordLabel: "পাসওয়ার্ড ভুলে গেছেন?",
  // Website theme (see THEME_PRESETS above).
  themeId: "emerald",
  primaryColor: "#047857",
  accentColor: "#f59e0b",
  updatedAt: new Date().toISOString(),
  customFields: [
    { id: "cf-1", title: "EIIN নম্বর", value: "126487", displayLocation: "both" },
    { id: "cf-2", title: "কলেজ কোড", value: "2508", displayLocation: "both" },
    { id: "cf-3", title: "জাতীয় বিশ্ববিদ্যালয় কোড", value: "2508", displayLocation: "footer" },
    { id: "cf-4", title: "শিক্ষা বোর্ড কেন্দ্র কোড", value: "126", displayLocation: "footer" },
    { id: "cf-5", title: "জরুরি হেল্পলাইন", value: "০১৭১৭-০১৬১৯৯", displayLocation: "header" }
  ]
};

export const defaultNotices: NoticeItem[] = [
  {
    id: "notice-1",
    title: "একাদশ-দ্বাদশ শ্রেণির ছাত্রীদের শতভাগ উপবৃত্তি এবং ছাত্রদের দারিদ্র ও মেধার ভিত্তিতে উপবৃত্তি ও অন্যান্য আর্থিক সহায়তা প্রদান সম্পর্কিত নোটিশ (সংশোধিত)",
    category: "উপবৃত্তি",
    publishDate: "০২ ডিসেম্বর ২০২৬",
    fileUrl: "#",
    isPinned: true,
    description: "মাধ্যমিক ও উচ্চ শিক্ষা অধিদপ্তরের নির্দেশনা মোতাবেক ২০২৬ শিক্ষাবর্ষে একাদশ ও দ্বাদশ শ্রেণির ছাত্রীদের শতভাগ উপবৃত্তি এবং ছাত্রদের মেধা ও আর্থিক অসচ্ছলতার ভিত্তিতে উপবৃত্তি প্রদানের আবেদনপত্র আহ্বান করা হচ্ছে। যোগ্য শিক্ষার্থীদের আগামী ১৫ ডিসেম্বরের মধ্যে নির্ধারিত তথ্য ফরম পূরণ করে জমা দিতে হবে।",
    downloadCount: 142
  },
  {
    id: "notice-2",
    title: "একাদশ-দ্বাদশ শ্রেণির ছাত্রীদের উপবৃত্তি এবং ছাত্রদের দারিদ্র ও মেধার ভিত্তিতে উপবৃত্তি ও অন্যান্য আর্থিক সহায়তা প্রদান সম্পর্কিত তথ্য ফরম।",
    category: "ফরম",
    publishDate: "২৮ নভেম্বর ২০২৬",
    fileUrl: "#",
    isPinned: true,
    description: "উপবৃত্তি প্রাপ্তির আবেদন ফরম কলেজ অফিস ও ওয়েবসাইট থেকে ডাউনলোড করা যাবে। ফরমে অভিভাবকের আয়ের সনদ এবং নাগরিকত্ব সনদ সংযুক্ত করতে হবে।",
    downloadCount: 98
  },
  {
    id: "notice-3",
    title: "প্রত্যয়ন পত্রের জন্য সফট কপি এবং অনলাইন আবেদন পদ্ধতি।",
    category: "সনদ ও প্রত্যয়ন",
    publishDate: "২০ নভেম্বর ২০২৬",
    fileUrl: "#",
    isPinned: false,
    description: "কলেজের যেকোনো বিভাগের প্রাক্তন ও বর্তমান শিক্ষার্থীদের প্রত্যয়ন পত্র সংগ্রহের জন্য ডিজিটাল ফর্ম পূরণের নির্দেশ দেওয়া হচ্ছে।",
    downloadCount: 75
  },
  {
    id: "notice-4",
    title: "২০২৬-২০২৭ শিক্ষাবর্ষের একাদশ শ্রেণির রেজিস্ট্রেশনের তথ্যের হার্ডকপিতে স্বাক্ষর সংক্রান্ত নোটিশ;",
    category: "রেজিস্ট্রেশন",
    publishDate: "১৫ নভেম্বর ২০২৬",
    fileUrl: "#",
    isPinned: false,
    description: "একাদশ শ্রেণিতে ভর্তি হওয়া সকল শিক্ষার্থীকে স্বশরীরে উপস্থিত হয়ে রেজিস্ট্রেশন বিবরণীতে নিজ স্বাক্ষর যাচাই ও চূড়ান্ত করতে অনুরোধ করা যাচ্ছে।",
    downloadCount: 110
  },
  {
    id: "notice-5",
    title: "রাজশাহী কোর্ট কলেজ কেন্দ্রে- ২০২৫ সালের অনার্স তৃতীয় বর্ষ ফাইনাল পরীক্ষার আসন বিন্যাস;",
    category: "পরীক্ষা",
    publishDate: "১০ নভেম্বর ২০২৬",
    fileUrl: "#",
    isPinned: false,
    description: "জাতীয় বিশ্ববিদ্যালয়ের অধীনে অনার্স তৃতীয় বর্ষ ফাইনাল পরীক্ষা সুষ্ঠুভাবে সম্পাদনের লক্ষ্যে কলেজ কেন্দ্রে পরীক্ষার রুম ও আসন বিন্যাস প্রকাশ করা হলো।",
    downloadCount: 230
  },
  {
    id: "notice-6",
    title: "একাদশ শ্রেণির অর্ধ-বার্ষিক পরীক্ষার সংশোধিত সময়সূচি ও পরীক্ষার হল নির্দেশনা।",
    category: "পরীক্ষা",
    publishDate: "০২ নভেম্বর ২০২৬",
    fileUrl: "#",
    isPinned: false,
    description: "একাদশ শ্রেণির অর্ধ-বার্ষিক পরীক্ষা আগামী ১০ ডিসেম্বর ২০২৬ থেকে একযোগে শুরু হবে। পরীক্ষার প্রবেশপত্র আগামী ৫ ডিসেম্বরের মধ্যে অফিস থেকে সংগ্রহ করতে হবে।",
    downloadCount: 89
  }
];

export const defaultGoverningPersons: GoverningPerson[] = [
  {
    id: "gov-1",
    role: "president",
    personType: "leadership",
    nameBn: "মোঃ রায়হানুল ইসলাম রাই",
    nameEn: "Md. Raihanul Islam Rai",
    designation: "সভাপতি, গভর্নিং বডি",
    photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    phone: "০১৭১১-xxxxxx",
    email: "president@rajcourtcollege.edu.bd",
    message: "রাজশাহী কোর্ট কলেজ উত্তরবঙ্গের অন্যতম ঐতিহ্যবাহী শিক্ষা প্রতিষ্ঠান। এখানে শিক্ষার্থীদের মেধার বিকাশ, নৈতিক মূল্যবোধ ও বিজ্ঞানমনস্ক আধুনিক জাতি হিসেবে গড়ে তুলতে আমরা নিরলস প্রচেষ্টা চালিয়ে যাচ্ছি। কলেজ প্রশাসনের পক্ষ থেকে সবাইকে আন্তরিক শুভেচ্ছা।",
    order: 1
  },
  {
    id: "gov-2",
    role: "principal",
    personType: "leadership",
    nameBn: "শায়দা খানম (ভারপ্রাপ্ত অধ্যক্ষ)",
    nameEn: "Shayda Khanom, Principal (In Charge)",
    designation: "অধ্যক্ষ (ভারপ্রাপ্ত)",
    photoUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    phone: "০১৭১২-xxxxxx",
    email: "principal@rajcourtcollege.edu.bd",
    message: "আমাদের মূল লক্ষ্য শুধু পাঠ্যপুস্তকের জ্ঞান নয়, বরং একজন শিক্ষার্থীকে আদর্শ ও মানবিক গুণসম্পন্ন সৎ নাগরিক হিসেবে গড়ে তোলা। তথ্যপ্রযুক্তির সর্বোত্তম ব্যবহার ও নিয়মিত পাঠদানের মাধ্যমে আমাদের শিক্ষার্থীরা সাফল্যের স্বাক্ষর রাখছে।",
    order: 2
  },
  {
    id: "gov-3",
    role: "it_consultant",
    personType: "leadership",
    nameBn: "মোঃ নিজাম উদ্দিন",
    nameEn: "Md. Nizam Uddin",
    designation: "Lecturer & Consultant of IT",
    department: "আইসিটি বিভাগ",
    photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    phone: "01717-016199",
    email: "nizamuddin@rajcourtcollege.edu.bd",
    message: "আইসিটি ও ডিজিটাল ক্লাসরুমের আধুনিকায়ন, অটোমেশন এবং ডাটাবেজ সিস্টেমের মাধ্যমে রাজশাহী কোর্ট কলেজ উত্তরবঙ্গের শিক্ষা ক্ষেত্রে অগ্রণী ভূমিকা পালন করছে।",
    order: 3
  },
  // Faculty Members (Teachers)
  {
    id: "gov-4",
    role: "faculty",
    personType: "teacher",
    nameBn: "ড. আহমেদ শরীফ",
    nameEn: "Dr. Ahmed Sharif",
    designation: "সহযোগী অধ্যাপক ও বিভাগীয় প্রধান",
    department: "বাংলা বিভাগ",
    photoUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80",
    phone: "০১৭২২-xxxxxx",
    email: "bangla@rajcourtcollege.edu.bd",
    order: 4
  },
  {
    id: "gov-5",
    role: "faculty",
    personType: "teacher",
    nameBn: "মোঃ কামরুল হাসান",
    nameEn: "Md. Kamrul Hasan",
    designation: "সহকারী অধ্যাপক",
    department: "ইংরেজি বিভাগ",
    photoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    phone: "০১৭২৩-xxxxxx",
    email: "english@rajcourtcollege.edu.bd",
    order: 5
  },
  {
    id: "gov-6",
    role: "faculty",
    personType: "teacher",
    nameBn: "মোছাঃ ফাতেমা আক্তার",
    nameEn: "Most. Fatema Akter",
    designation: "সহকারী অধ্যাপক",
    department: "পদার্থবিজ্ঞান বিভাগ",
    photoUrl: "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&w=400&q=80",
    phone: "০১৭২৪-xxxxxx",
    email: "physics@rajcourtcollege.edu.bd",
    order: 6
  },
  {
    id: "gov-7",
    role: "faculty",
    personType: "teacher",
    nameBn: "মোঃ হারুনুর রশীদ",
    nameEn: "Md. Harunur Rashid",
    designation: "প্রভাষক",
    department: "রসায়ন বিভাগ",
    photoUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80",
    phone: "০১৭২৫-xxxxxx",
    email: "chemistry@rajcourtcollege.edu.bd",
    order: 7
  },
  {
    id: "gov-8",
    role: "faculty",
    personType: "teacher",
    nameBn: "মোঃ জহিরুল ইসলাম",
    nameEn: "Md. Zahirul Islam",
    designation: "প্রভাষক",
    department: "গণিত বিভাগ",
    photoUrl: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80",
    phone: "০১৭২৬-xxxxxx",
    email: "math@rajcourtcollege.edu.bd",
    order: 8
  },
  {
    id: "gov-9",
    role: "faculty",
    personType: "teacher",
    nameBn: "নাসরিন সুলতানা",
    nameEn: "Nasrin Sultana",
    designation: "প্রভাষক",
    department: "হিসাববিজ্ঞান বিভাগ",
    photoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
    phone: "০১৭২৭-xxxxxx",
    email: "accounting@rajcourtcollege.edu.bd",
    order: 9
  },
  // Staff Members
  {
    id: "gov-10",
    role: "staff",
    personType: "staff",
    nameBn: "মোঃ আনিসুর রহমান",
    nameEn: "Md. Anisur Rahman",
    designation: "প্রধান সহকারী ও হিসাবরক্ষক",
    department: "প্রশাসনিক শাখা",
    photoUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
    phone: "০১৭২৮-xxxxxx",
    order: 10
  },
  {
    id: "gov-11",
    role: "staff",
    personType: "staff",
    nameBn: "মোঃ মোর্শেদ আলম",
    nameEn: "Md. Morshed Alam",
    designation: "উচ্চমান সহকারী",
    department: "পরীক্ষা শাখা",
    photoUrl: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80",
    phone: "০১৭২৯-xxxxxx",
    order: 11
  },
  {
    id: "gov-12",
    role: "staff",
    personType: "staff",
    nameBn: "মোঃ রফিকুল ইসলাম",
    nameEn: "Md. Rafiqul Islam",
    designation: "ল্যাব সহকারী",
    department: "বিজ্ঞানাগার",
    photoUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80",
    phone: "০১৭৩০-xxxxxx",
    order: 12
  },
  {
    id: "gov-13",
    role: "staff",
    personType: "staff",
    nameBn: "মোঃ বেলাল হোসেন",
    nameEn: "Md. Belal Hossain",
    designation: "কম্পিউটার অপারেটর ও আইসিটি টেকনিশিয়ান",
    department: "আইসিটি সেল",
    photoUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
    phone: "০১৭৩১-xxxxxx",
    order: 13
  },
  {
    id: "gov-14",
    role: "staff",
    personType: "staff",
    nameBn: "মোঃ জাহাঙ্গীর আলম",
    nameEn: "Md. Jahangir Alam",
    designation: "অফিস সহায়ক (এমএলএসএস)",
    department: "সাধারণ শাখা",
    photoUrl: "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=400&q=80",
    phone: "০১৭৩২-xxxxxx",
    order: 14
  }
];

export const defaultFeatureCards: FeatureCard[] = [
  {
    id: "card-1",
    slug: "college-admin",
    title: "কলেজ প্রশাসন",
    icon: "Building2",
    category: "administration",
    order: 1,
    items: [
      { label: "অধ্যক্ষ", url: "#principal" },
      { label: "উপাধ্যক্ষ", url: "#vice-principal" },
      { label: "একাডেমিক কাউন্সিল", url: "#academic-council" },
      { label: "শিক্ষক পরিষদ", url: "#teachers-council" },
      { label: "অর্গানোগ্রাম", url: "#organogram" },
      { label: "শিক্ষকবৃন্দ", url: "#faculty-list" },
      { label: "কর্মচারীবৃন্দ", url: "#staff-list" }
    ]
  },
  {
    id: "card-2",
    slug: "academic",
    title: "একাডেমিক",
    icon: "GraduationCap",
    category: "academic",
    order: 2,
    items: [
      { label: "উচ্চ মাধ্যমিক", url: "#hsc" },
      { label: "স্নাতক (পাস)", url: "#degree-pass" },
      { label: "স্নাতক (সম্মান) ও স্নাতকোত্তর", url: "#honours-masters" },
      { label: "কলা অনুষদ", url: "#faculty-arts" },
      { label: "সামাজিক বিজ্ঞান অনুষদ", url: "#faculty-social-science" },
      { label: "ব্যবসায় শিক্ষা অনুষদ", url: "#faculty-business" },
      { label: "বিজ্ঞান অনুষদ", url: "#faculty-science" }
    ]
  },
  {
    id: "card-student-menu",
    slug: "student-menu",
    title: "শিক্ষার্থী কর্নার ও ডিজিটাল সেবা",
    icon: "GraduationCap",
    category: "STUDENT MENU",
    order: 3,
    items: [
      { label: "শ্রেণিভিত্তিক শিক্ষার্থী ডাটাবেজ", url: "#student-roster" },
      { label: "কৃতি শিক্ষার্থী ও মেধা তালিকা", url: "#meritorious-students" },
      { label: "ক্লাস ও পরীক্ষার রুটিন", url: "#class-routines" },
      { label: "অধ্যয়ন সহায়ক সামগ্রী ও নোট", url: "#study-supplements" },
      { label: "ডিজিটাল অ্যাসাইনমেন্ট ও টাস্ক", url: "#student-assignments" },
      { label: "অনলাইন ফলাফল অনুসন্ধান", url: "#online-results" }
    ]
  },
  {
    id: "card-3",
    slug: "syllabus-routine",
    title: "সিলেবাস ও ক্লাস রুটিন",
    icon: "CalendarCheck",
    category: "academic",
    order: 4,
    items: [
      { label: "উচ্চ মাধ্যমিক সিলেবাস", url: "#routine-hsc" },
      { label: "স্নাতক (পাস) রুটিন", url: "#routine-degree" },
      { label: "স্নাতক (সম্মান)", url: "#routine-honours" },
      { label: "স্নাতকোত্তর", url: "#routine-masters" },
      { label: "স্নাতকোত্তোর শেষ পর্ব", url: "#routine-masters-final" },
      { label: "একাডেমিক কোর্স প্লান (উ/স্না)", url: "#course-plan" },
      { label: "ক্লাস রুটিন ২০২৬", url: "#full-routine" }
    ]
  },
  {
    id: "card-4",
    slug: "admission",
    title: "ভর্তি সম্পর্কিত",
    icon: "UserPlus",
    category: "admission",
    order: 5,
    items: [
      { label: "ভর্তির আবেদন (অনলাইন)", url: "#apply-online" },
      { label: "উচ্চ মাধ্যমিক ভর্তি নির্দেশিকা", url: "#hsc-admission" },
      { label: "স্নাতক (পাস) ভর্তি", url: "#degree-admission" },
      { label: "স্নাতক (সম্মান) ভর্তি", url: "#honours-admission" },
      { label: "স্নাতকোত্তর ১ম পর্ব", url: "#masters-part1" },
      { label: "স্নাতকোত্তোর শেষ পর্ব", url: "#masters-final" }
    ]
  },
  {
    id: "card-5",
    slug: "database",
    title: "ডাটাবেজ",
    icon: "Database",
    category: "database",
    order: 6,
    items: [
      { label: "কলেজ ডাটাবেজ", url: "#college-db" },
      { label: "শিক্ষক ডাটাবেজ", url: "#teacher-db" },
      { label: "স্টাফ ডাটাবেজ", url: "#staff-db" },
      { label: "স্টুডেন্ট ডাটাবেজ", url: "#student-db" },
      { label: "ই-পেমেন্ট পোর্টাল", url: "#e-payment" },
      { label: "ই-লাইব্রেরি ম্যানেজমেন্ট", url: "#e-library" }
    ]
  },
  {
    id: "card-6",
    slug: "exam-results",
    title: "পরীক্ষা ও ফলাফল সংক্রান্ত",
    icon: "Award",
    category: "exam",
    order: 7,
    items: [
      { label: "অভ্যন্তরীণ পরীক্ষার এডমিট কার্ড", url: "#admit-card" },
      { label: "স্নাতক (সম্মান) ও স্নাতকোত্তর ফলাফল", url: "#honours-result" },
      { label: "অভ্যন্তরীণ পরীক্ষার ফলাফল", url: "#internal-result" },
      { label: "উচ্চ মাধ্যমিক ফলাফল", url: "#hsc-result" },
      { label: "স্নাতক (পাস) ফলাফল", url: "#degree-result" },
      { label: "স্নাতকোত্তর ১ম পর্ব", url: "#masters-p1-result" },
      { label: "স্নাতকোত্তর শেষ পর্ব", url: "#masters-final-result" }
    ]
  },
  {
    id: "card-7",
    slug: "form-fillup",
    title: "ফরম পূরণ সম্পর্কিত",
    icon: "FileText",
    category: "exam",
    order: 8,
    items: [
      { label: "উচ্চ মাধ্যমিক ফরম পূরণ", url: "#hsc-form-fillup" },
      { label: "স্নাতক (পাস)", url: "#degree-form-fillup" },
      { label: "স্নাতক (সম্মান)", url: "#honours-form-fillup" },
      { label: "স্নাতকোত্তর ১ম পর্ব", url: "#masters-p1-form" },
      { label: "স্নাতকোত্তোর শেষ পর্ব", url: "#masters-final-form" }
    ]
  },
  {
    id: "card-8",
    slug: "citizen-charter",
    title: "সিটিজেন চার্টার",
    icon: "Users",
    category: "charter",
    order: 9,
    items: [
      { label: "সেবা প্রদান প্রতিশ্রুতি", url: "#service-promise" },
      { label: "কলেজ সিটিজেন চার্টার", url: "#college-charter" },
      { label: "মাউশি চার্টার", url: "#dshe-charter" },
      { label: "শিক্ষা মন্ত্রণালয় নির্দেশিকা", url: "#moedu-guidelines" },
      { label: "বার্ষিক প্রতিবেদন ২০২৫-২৬", url: "#annual-report" }
    ]
  },
  {
    id: "card-9",
    slug: "apa",
    title: "বার্ষিক কর্মসম্পাদন চুক্তি",
    icon: "FileCheck",
    category: "governance",
    order: 10,
    items: [
      { label: "বার্ষিক কর্ম সম্পাদন চুক্তি (APA)", url: "#apa-main" },
      { label: "অফিস আদেশ ও নোটিশ", url: "#office-orders" },
      { label: "প্রজ্ঞাপন/কর্মপদ্ধতি/কাঠামো", url: "#gazette-structure" },
      { label: "নীতিমালা/চুক্তি/অঙ্গীকার", url: "#policy-agreement" },
      { label: "ত্রৈমাসিক মূল্যায়ন প্রতিবেদন", url: "#quarterly-report" },
      { label: "আঞ্চলিক কার্যালয়ের চুক্তিসমূহ", url: "#regional-agreements" }
    ]
  },
  {
    id: "card-10",
    slug: "nis",
    title: "শুদ্ধাচার পরিকল্পনা",
    icon: "ShieldCheck",
    category: "governance",
    order: 11,
    items: [
      { label: "শুদ্ধাচার কর্মকৌশল (NIS)", url: "#nis-strategy" },
      { label: "আদেশ/বিজ্ঞপ্তি", url: "#nis-notices" },
      { label: "শুদ্ধাচার কর্মপরিকল্পনা ২০২৬", url: "#nis-action-plan" },
      { label: "বাস্তবায়ন প্রতিবেদন", url: "#nis-reports" },
      { label: "জাতীয় শুদ্ধাচার পুরস্কার নীতিমালা", url: "#nis-awards" }
    ]
  },
  {
    id: "card-11",
    slug: "co-curricular",
    title: "সহশিক্ষা কার্যক্রম",
    icon: "Sparkles",
    category: "activities",
    order: 12,
    items: [
      { label: "ডিবেটিং সোসাইটি (বিতর্ক ক্লাব)", url: "#debating" },
      { label: "বিএনসিসি সেনা শাখা", url: "#bncc-army" },
      { label: "বিএনসিসি বিমান শাখা", url: "#bncc-air" },
      { label: "রোভার স্কাউটস গ্রুপ", url: "#rover-scouts" },
      { label: "রেড ক্রিসেন্ট ইউনিট", url: "#red-crescent" },
      { label: "বাঁধন (স্বেচ্ছায় রক্তদান)", url: "#badhan" },
      { label: "গার্লস গাইড / রেঞ্জার", url: "#girls-guide" },
      { label: "বিজ্ঞান ও সাংস্কৃতিক ক্লাবসমূহ", url: "#cultural-clubs" }
    ]
  },
  {
    id: "card-12",
    slug: "online-education",
    title: "অনলাইন শিক্ষা",
    icon: "Laptop",
    category: "academic",
    order: 13,
    items: [
      { label: "উচ্চ মাধ্যমিক অনলাইন ক্লাস", url: "#online-hsc" },
      { label: "স্নাতক (পাস) ভিডিও লেকচার", url: "#online-degree" },
      { label: "স্নাতক (সম্মান) লাইভ ক্লাস", url: "#online-honours" },
      { label: "স্নাতকোত্তর ১ম পর্ব", url: "#online-masters-1" },
      { label: "স্নাতকোত্তোর শেষ পর্ব", url: "#online-masters-final" },
      { label: "অফিসিয়াল ইউটিউব চ্যানেল লিংক", url: "https://youtube.com" },
      { label: "অফিসিয়াল ফেসবুক পেজ লিংক", url: "https://facebook.com" }
    ]
  },
  {
    id: "card-13",
    slug: "form-download",
    title: "ফরম ডাউনলোড",
    icon: "Download",
    category: "downloads",
    order: 14,
    items: [
      { label: "শিক্ষক ও কর্মচারী ছুটির ফরম", url: "#leave-form" },
      { label: "পাসপোর্ট আবেদন প্রত্যয়ন ফরম", url: "#passport-form" },
      { label: "অনাপত্তি পত্র (NOC) ফরম", url: "#noc-form" },
      { label: "শিক্ষার্থী প্রত্যয়ন পত্র ফরম", url: "#testimonial-form" },
      { label: "চারিত্রিক সনদ আবেদন ফরম", url: "#character-cert" },
      { label: "মূল সনদ ও নম্বরপত্র উত্তোলন ফরম", url: "#marksheet-cert" },
      { label: "ছাড়পত্র (TC) আবেদন ফরম", url: "#tc-form" },
      { label: "অন্যান্য প্রশাসনিক ফরম", url: "#other-forms" }
    ]
  },
  {
    id: "card-14",
    slug: "office-orders",
    title: "অফিস আদেশ/বিজ্ঞপ্তি",
    icon: "BellRing",
    category: "administration",
    order: 15,
    items: [
      { label: "সকল অফিস আদেশ ও নোটিশ", url: "#all-office-orders" },
      { label: "অন্যান্য জরুরি নোটিশ", url: "#urgent-notices" },
      { label: "আভ্যন্তরীণ অফিস আদেশ", url: "#internal-orders" },
      { label: "সরকারি প্রজ্ঞাপন ও আদেশ", url: "#govt-gazette" },
      { label: "অনাপত্তি সনদ (NOC) তালিকা", url: "#noc-list" }
    ]
  }
];

export const defaultVideos: VideoItem[] = [
  {
    id: "vid-1",
    title: "ঘূর্ণিঝড়ের আগে করণীয় (দুর্যোগ ব্যবস্থাপনা)",
    youtubeId: "dQw4w9WgXcQ", // Representative video id
    channel: "GEOID LEARN",
    category: "সচেতনতা",
    order: 1,
    thumbnailUrl: "https://images.unsplash.com/photo-1527482797697-8795b05a13fe?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "vid-2",
    title: "ভূমিকম্পের সময় করণীয় ও নিরাপত্তা পদক্ষেপ",
    youtubeId: "dQw4w9WgXcQ",
    channel: "Disaster Preparedness BD",
    category: "নিরাপত্তা",
    order: 2,
    thumbnailUrl: "https://images.unsplash.com/photo-1541888946425-d0fbb18f156d?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "vid-3",
    title: "উচ্চমাধ্যমিক শ্রেণির সমাজবিজ্ঞান (অনলাইন ক্লাস)",
    youtubeId: "dQw4w9WgXcQ",
    channel: "Nizam Uddin, Lecturer",
    category: "শিক্ষা",
    order: 3,
    thumbnailUrl: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "vid-4",
    title: "বন্যার সময় কি করণীয়...? স্বাস্থ্য ও খাদ্য নিরাপত্তা",
    youtubeId: "dQw4w9WgXcQ",
    channel: "Human Development Media",
    category: "জনসচেতনতা",
    order: 4,
    thumbnailUrl: "https://images.unsplash.com/photo-1516253593875-bd7ba052fbc5?auto=format&fit=crop&w=600&q=80"
  }
];

export const defaultImportantLinks: ImportantLink[] = [
  { id: "link-1", title: "শিক্ষা মন্ত্রণালয়", url: "https://moedu.gov.bd", category: "government", order: 1 },
  { id: "link-2", title: "রাজশাহী শিক্ষা বোর্ড", url: "https://rajshahieduboard.gov.bd", category: "board", order: 2 },
  { id: "link-3", title: "মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা অধিদপ্তর (মাউশি)", url: "https://dshe.gov.bd", category: "government", order: 3 },
  { id: "link-4", title: "জাতীয় বিশ্ববিদ্যালয় (NU)", url: "https://nu.ac.bd", category: "board", order: 4 },
  { id: "link-5", title: "জনপ্রশাসন মন্ত্রণালয়", url: "https://mopa.gov.bd", category: "government", order: 5 },
  { id: "link-6", title: "মুক্তিযুদ্ধ বিষয়ক মন্ত্রণালয়", url: "https://molwa.gov.bd", category: "government", order: 6 },
  { id: "link-7", title: "বাংলাদেশ ফরম পোর্টাল", url: "https://forms.gov.bd", category: "government", order: 7 },
  { id: "link-8", title: "শিক্ষক বাতায়ন (Shikkhak Batayon)", url: "https://teachers.gov.bd", category: "other", order: 8 },
  { id: "link-9", title: "EMIS | DSHE", url: "https://emis.gov.bd", category: "other", order: 9 }
];

export const defaultHotlines = [
  { code: "৩৩৩", title: "সরকারি তথ্য ও সেবা", subtitle: "Call 333", color: "bg-red-600" },
  { code: "৯৯৯", title: "জরুরি সেবা (পুলিশ, ফায়ার, এম্বুলেন্স)", subtitle: "Call 999", color: "bg-green-700" },
  { code: "১০৯", title: "নারী ও শিশু নির্যাতন প্রতিরোধ সেল", subtitle: "Call 109", color: "bg-pink-600" },
  { code: "১০৬", title: "দুদক অভিযোগ কেন্দ্র", subtitle: "Call 106", color: "bg-blue-600" },
  { code: "১০৯০", title: "দুর্যোগের আগাম বার্তা", subtitle: "Call 1090", color: "bg-amber-600" },
  { code: "১০৯৮", title: "শিশু সহায়তা চাইল্ড হেল্পলাইন", subtitle: "Call 1098", color: "bg-teal-600" }
];

export const defaultSliders = [
  {
    id: "slide-1",
    title: "কেন্দ্রীয় গ্রন্থাগার",
    subtitle: "জ্ঞানের আলোয় উদ্ভাসিত রাজশাহী কোর্ট কলেজের আধুনিক ডিজিটাল পাঠাগার",
    bgImage: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80",
    order: 1
  },
  {
    id: "slide-2",
    title: "ডিজিটাল ক্যাম্পাস ও আইসিটি ল্যাব",
    subtitle: "আধুনিক কম্পিউটার ল্যাব এবং প্রযুক্তিভিত্তিক স্মার্ট ক্লাসরুম",
    bgImage: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
    order: 2
  },
  {
    id: "slide-3",
    title: "বিজ্ঞানাগার ও গবেষণা",
    subtitle: "পদার্থ, রসায়ন, জীববিজ্ঞান ও আইসিটি ব্যাবহারিক ল্যাবরেটরি",
    bgImage: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80",
    order: 3
  },
  {
    id: "slide-4",
    title: "বার্ষিক ক্রীড়া ও সাংস্কৃতিক উৎসব",
    subtitle: "শিক্ষার্থীদের মেধার পরিপূর্ণ বিকাশ ও শরীরচর্চায় উৎসবমুখর ক্যাম্পাস",
    bgImage: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
    order: 4
  }
];

export const defaultStudents: any[] = [
  {
    id: "std-1",
    roll: "101",
    reg: "2026101234",
    name: "তানভীর হাসান",
    classGroup: "একাদশ শ্রেণি",
    department: "বিজ্ঞান",
    gender: "ছাত্র" as const,
    session: "২০২৬-২০২৭",
    gpa: "৫.০০",
    status: "কৃতকার্য" as const,
    subjectMarks: [
      { subject: "বাংলা", marks: 88, grade: "A+", point: 5.0 },
      { subject: "ইংরেজি", marks: 82, grade: "A+", point: 5.0 },
      { subject: "পদার্থবিজ্ঞান", marks: 91, grade: "A+", point: 5.0 },
      { subject: "রসায়ন", marks: 89, grade: "A+", point: 5.0 },
      { subject: "উচ্চতর গণিত", marks: 95, grade: "A+", point: 5.0 },
      { subject: "জীববিজ্ঞান", marks: 86, grade: "A+", point: 5.0 }
    ]
  },
  {
    id: "std-2",
    roll: "102",
    reg: "2026101235",
    name: "নুসরাত জাহান মিম",
    classGroup: "একাদশ শ্রেণি",
    department: "বিজ্ঞান",
    gender: "ছাত্রী" as const,
    session: "২০২৬-২০২৭",
    gpa: "৪.৮৩",
    status: "কৃতকার্য" as const,
    subjectMarks: [
      { subject: "বাংলা", marks: 80, grade: "A+", point: 5.0 },
      { subject: "ইংরেজি", marks: 78, grade: "A", point: 4.0 },
      { subject: "পদার্থবিজ্ঞান", marks: 85, grade: "A+", point: 5.0 },
      { subject: "রসায়ন", marks: 88, grade: "A+", point: 5.0 },
      { subject: "উচ্চতর গণিত", marks: 90, grade: "A+", point: 5.0 },
      { subject: "জীববিজ্ঞান", marks: 84, grade: "A+", point: 5.0 }
    ]
  },
  {
    id: "std-3",
    roll: "201",
    reg: "2026102341",
    name: "মো: আরিফুল ইসলাম",
    classGroup: "একাদশ শ্রেণি",
    department: "ব্যবসায় শিক্ষা",
    gender: "ছাত্র" as const,
    session: "২০২৬-২০২৭",
    gpa: "৪.৬৭",
    status: "কৃতকার্য" as const,
    subjectMarks: [
      { subject: "বাংলা", marks: 76, grade: "A", point: 4.0 },
      { subject: "ইংরেজি", marks: 74, grade: "A", point: 4.0 },
      { subject: "হিসাববিজ্ঞান", marks: 92, grade: "A+", point: 5.0 },
      { subject: "ব্যবসায় সংগঠন", marks: 85, grade: "A+", point: 5.0 },
      { subject: "ফিন্যান্স ও ব্যাংকিং", marks: 89, grade: "A+", point: 5.0 }
    ]
  },
  {
    id: "std-4",
    roll: "301",
    reg: "2026103456",
    name: "ফাতেমা তুজ জোহরা",
    classGroup: "একাদশ শ্রেণি",
    department: "মানবিক",
    gender: "ছাত্রী" as const,
    session: "২০২৬-২০২৭",
    gpa: "৫.০০",
    status: "কৃতকার্য" as const,
    subjectMarks: [
      { subject: "বাংলা", marks: 86, grade: "A+", point: 5.0 },
      { subject: "ইংরেজি", marks: 84, grade: "A+", point: 5.0 },
      { subject: "পৌরনীতি ও সুশাসন", marks: 90, grade: "A+", point: 5.0 },
      { subject: "অর্থনীতি", marks: 88, grade: "A+", point: 5.0 },
      { subject: "সমাজবিজ্ঞান", marks: 92, grade: "A+", point: 5.0 }
    ]
  },
  {
    id: "std-5",
    roll: "401",
    reg: "2025104567",
    name: "রাকিবুল হাসান শান্ত",
    classGroup: "স্নাতক (পাস)",
    department: "কলা",
    gender: "ছাত্র" as const,
    session: "২০২৫-২০২৬",
    gpa: "৩.৭৫",
    status: "কৃতকার্য" as const,
    subjectMarks: [
      { subject: "স্বাধীন বাংলাদেশের অভ্যুদয়", marks: 78, grade: "A", point: 3.75 },
      { subject: "রাষ্ট্রবিজ্ঞান ১ম পত্র", marks: 82, grade: "A+", point: 4.0 },
      { subject: "ইতিহাস ১ম পত্র", marks: 74, grade: "A-", point: 3.5 }
    ]
  },
  {
    id: "std-6",
    roll: "501",
    reg: "2024105678",
    name: "সুমাইয়া আক্তার ইতি",
    classGroup: "স্নাতক (সম্মান)",
    department: "ব্যবসায় শিক্ষা",
    gender: "ছাত্রী" as const,
    session: "২০২৪-২০২৫",
    gpa: "৩.৮৮",
    status: "কৃতকার্য" as const,
    subjectMarks: [
      { subject: "এডভান্সড অ্যাকাউন্টিং", marks: 85, grade: "A+", point: 4.0 },
      { subject: "ম্যানেজমেন্ট ইনফরমেশন সিস্টেম", marks: 82, grade: "A+", point: 4.0 }
    ]
  }
];

export const defaultGalleryPhotos = [
  {
    id: "photo-1",
    title: "কলেজ প্রধান একাডেমিক ভবন ও ক্যাম্পাস প্রাঙ্গণ",
    category: "ক্যাম্পাস",
    imageUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80",
    date: "২০২৬-১১-১০"
  },
  {
    id: "photo-2",
    title: "কেন্দ্রীয় গ্রন্থাগার ও ডিজিটাল রিডিং কর্নার",
    category: "লাইব্রেরি",
    imageUrl: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80",
    date: "২০২৬-১০-১৫"
  },
  {
    id: "photo-3",
    title: "শেখ রাসেল ডিজিটাল কম্পিউটার ও আইসিটি ল্যাব",
    category: "আইসিটি",
    imageUrl: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80",
    date: "২০২৬-০৯-০৫"
  },
  {
    id: "photo-4",
    title: "পদার্থ ও রসায়ন বিজ্ঞানাগারে শিক্ষার্থীদের ব্যাবহারিক ক্লাস",
    category: "ল্যাব",
    imageUrl: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80",
    date: "২০২৬-০৮-২০"
  },
  {
    id: "photo-5",
    title: "বার্ষিক ক্রীড়া প্রতিযোগিতা ও মার্চপাস্ট",
    category: "সহশিক্ষা",
    imageUrl: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80",
    date: "২০২৬-০২-১২"
  },
  {
    id: "photo-6",
    title: "ডিবেটিং সোসাইটির বিভাগীয় বিতর্ক প্রতিযোগিতা",
    category: "সহশিক্ষা",
    imageUrl: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80",
    date: "২০২৬-০৩-২৬"
  }
];

// কৃতি শিক্ষার্থীদের তালিকা
export const defaultMeritoriousStudents = [
  {
    id: "merit-1",
    year: "২০২৬",
    name: "তানভীর হাসান",
    roll: "১০১",
    group: "বিজ্ঞান",
    achievement: "GPA-5.00 (Golden) ও রাজশাহী শিক্ষা বোর্ড মেধা বৃত্তি",
    photoUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: "merit-2",
    year: "২০২৬",
    name: "ফাতেমা তুজ জোহরা",
    roll: "৩০১",
    group: "মানবিক",
    achievement: "GPA-5.00 (ট্যালেন্টপুল বৃত্তি প্রাপ্ত)",
    photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: "merit-3",
    year: "২০২৫",
    name: "মাহমুদুল হক সিয়াম",
    roll: "১০৫",
    group: "বিজ্ঞান",
    achievement: "GPA-5.00 ও বুয়েট ভর্তি পরীক্ষায় উত্তীর্ণ",
    photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: "merit-4",
    year: "২০২৫",
    name: "সামিয়া আফরিন",
    roll: "২০২",
    group: "ব্যবসায় শিক্ষা",
    achievement: "GPA-5.00 ও জাতীয় বিশ্ববিদ্যালয় মেধা তালিকা",
    photoUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: "merit-5",
    year: "২০২৪",
    name: "সাকিব আল ইমরান",
    roll: "৪০১",
    group: "বিজ্ঞান",
    achievement: "বোর্ড সাধারণ বৃত্তি ও ঢাকা বিশ্ববিদ্যালয় চান্স",
    photoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80"
  }
];

// ক্লাস রুটিন (গুগল ড্রাইভ লিংক সমৃদ্ধ)
export const defaultStudentRoutines = [
  {
    id: "routine-1",
    title: "উচ্চ মাধ্যমিক একাদশ শ্রেণি ক্লাস রুটিন (২০২৬-২৭)",
    classLevel: "একাদশ শ্রেণি",
    group: "সকল",
    session: "২০২৬-২০২৭",
    driveUrl: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs/view?usp=sharing",
    effectiveDate: "০১ জুলাই ২০২৬"
  },
  {
    id: "routine-2",
    title: "উচ্চ মাধ্যমিক দ্বাদশ শ্রেণি প্রাক-নির্বাচনী ক্লাস রুটিন",
    classLevel: "দ্বাদশ শ্রেণি",
    group: "বিজ্ঞান ও ব্যবসায় শিক্ষা",
    session: "২০২৫-২০২৬",
    driveUrl: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs/view?usp=sharing",
    effectiveDate: "১৫ আগস্ট ২০২৬"
  },
  {
    id: "routine-3",
    title: "স্নাতক (পাস) ও স্নাতক (সম্মান) কেন্দ্রীয় ক্লাস রুটিন",
    classLevel: "স্নাতক (পাস)",
    group: "বি.এ, বি.এস.এস, বি.বি.এস",
    session: "২০২৪-২০২৫",
    driveUrl: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs/view?usp=sharing",
    effectiveDate: "০১ সেপ্টেম্বর ২০২৬"
  }
];

// সাপ্লিমেন্ট ও স্টাডি মেটেরিয়াল (গুগল ড্রাইভ লিংক)
export const defaultStudentSupplements = [
  {
    id: "sup-1",
    title: "পদার্থবিজ্ঞান ১ম পত্র: গতিবিদ্যা ও নিউটনীয় বলবিদ্যা পূর্ণাঙ্গ লেকচার নোট",
    subject: "পদার্থবিজ্ঞান",
    classLevel: "একাদশ শ্রেণি",
    teacherName: "প্রভাষক, পদার্থবিজ্ঞান বিভাগ",
    driveUrl: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs/view?usp=sharing",
    publishDate: "১০ নভেম্বর ২০২৬"
  },
  {
    id: "sup-2",
    title: "তথ্য ও যোগাযোগ প্রযুক্তি (ICT): এইচটিএমএল ও সি-প্রোগ্রামিং হ্যান্ডআউট",
    subject: "তথ্য ও যোগাযোগ প্রযুক্তি",
    classLevel: "দ্বাদশ শ্রেণি",
    teacherName: "মোঃ নিজাম উদ্দিন (আইটি কনসালট্যান্ট)",
    driveUrl: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs/view?usp=sharing",
    publishDate: "১৫ নভেম্বর ২০২৬"
  },
  {
    id: "sup-3",
    title: "হিসাববিজ্ঞান ১ম পত্র: ব্যাংক সমন্বয় বিবরণী ও রেওয়ামিল সমাধান শিট",
    subject: "হিসাববিজ্ঞান",
    classLevel: "একাদশ শ্রেণি",
    teacherName: "বিভাগীয় প্রধান, হিসাববিজ্ঞান",
    driveUrl: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs/view?usp=sharing",
    publishDate: "২০ নভেম্বর ২০২৬"
  }
];

// অ্যাসাইনমেন্ট
export const defaultStudentAssignments = [
  {
    id: "asg-1",
    title: "রসায়ন ১ম পত্র: মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন অ্যাসাইনমেন্ট-১",
    subject: "রসায়ন",
    classLevel: "একাদশ শ্রেণি",
    deadline: "২৫ ডিসেম্বর ২০২৬",
    driveUrl: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs/view?usp=sharing",
    status: "চলমান" as const
  },
  {
    id: "asg-2",
    title: "পৌরনীতি ও সুশাসন: সুশাসন প্রতিষ্ঠায় নাগরিকের কর্তব্য সম্পর্কিত রিপোর্ট",
    subject: "পৌরনীতি ও সুশাসন",
    classLevel: "দ্বাদশ শ্রেণি",
    deadline: "২০ ডিসেম্বর ২০২৬",
    driveUrl: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs/view?usp=sharing",
    status: "চলমান" as const
  },
  {
    id: "asg-3",
    title: "ইংরেজি ১ম পত্র: Theme Writing on Environmental Pollution",
    subject: "ইংরেজি",
    classLevel: "একাদশ শ্রেণি",
    deadline: "৩০ নভেম্বর ২০২৬",
    driveUrl: "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs/view?usp=sharing",
    status: "সময় উত্তীর্ণ" as const
  }
];

// ফ্রন্টএন্ড নেভিগেশন মেনু ক্রম (Reorderable by Super Admin)
// ফ্রন্টএন্ড নেভিগেশন মেনু ক্রম (Reorderable by Super Admin with Submenu Support)
export const defaultNavMenuItems = [
  { 
    id: "nav-1", 
    key: "home", 
    labelBn: "মূল পাতা", 
    labelEn: "Home", 
    order: 1, 
    enabled: true 
  },
  { 
    id: "nav-2", 
    key: "about", 
    labelBn: "আমাদের সম্পর্কে", 
    labelEn: "About Us", 
    order: 2, 
    enabled: true,
    subItems: [
      { id: "sub-about-1", labelBn: "কলেজ পরিচিতি ও ইতিহাস", slug: "about-college" },
      { id: "sub-about-2", labelBn: "অধ্যক্ষের কার্যালয় ও বাণী", slug: "principal" },
      { id: "sub-about-3", labelBn: "উপাধ্যক্ষের কার্যালয়", slug: "vice-principal" },
      { id: "sub-about-4", labelBn: "শিক্ষক ও কর্মকর্তা পরিষদ", slug: "faculty-list" },
      { id: "sub-about-5", labelBn: "সিটিজেন চার্টার (সেবা প্রতিশ্রুতি)", slug: "service-promise" }
    ]
  },
  { 
    id: "nav-3", 
    key: "academic", 
    labelBn: "একাডেমিক", 
    labelEn: "Academic", 
    order: 3, 
    enabled: true,
    subItems: [
      { id: "sub-acad-1", labelBn: "উচ্চ মাধ্যমিক (HSC)", slug: "hsc" },
      { id: "sub-acad-2", labelBn: "স্নাতক (পাস) কোর্স", slug: "degree-pass" },
      { id: "sub-acad-3", labelBn: "স্নাতক (সম্মান) ও স্নাতকোত্তর", slug: "honours-masters" },
      { id: "sub-acad-4", labelBn: "ক্লাস ও পরীক্ষার রুটিন", slug: "class-routines" },
      { id: "sub-acad-5", labelBn: "একাডেমিক কাউন্সিল", slug: "academic-council" }
    ]
  },
  { 
    id: "nav-4", 
    key: "students", 
    labelBn: "শিক্ষার্থী মেনু", 
    labelEn: "Student Menu", 
    order: 4, 
    enabled: true,
    subItems: [
      { id: "sub-std-1", labelBn: "শ্রেণিভিত্তিক শিক্ষার্থী তালিকা", slug: "student-roster" },
      { id: "sub-std-2", labelBn: "কৃতি শিক্ষার্থীদের তালিকা", slug: "meritorious-students" },
      { id: "sub-std-3", labelBn: "ক্লাস ও পরীক্ষার রুটিন", slug: "class-routines" },
      { id: "sub-std-4", labelBn: "অধ্যয়ন সহায়ক সামগ্রী ও হ্যান্ডনোট", slug: "study-supplements" },
      { id: "sub-std-5", labelBn: "শিক্ষার্থী অ্যাসাইনমেন্ট", slug: "student-assignments" },
      { id: "sub-std-6", labelBn: "অনলাইন ফলাফল অনুসন্ধান", slug: "online-results", isVisible: false }
    ]
  },
  { 
    id: "nav-5", 
    key: "notices", 
    labelBn: "নোটিশ", 
    labelEn: "Notices", 
    order: 5, 
    enabled: true,
    subItems: [
      { id: "sub-not-1", labelBn: "সকল সাধারণ নোটিশ", slug: "all-notices" },
      { id: "sub-not-2", labelBn: "পরীক্ষা সংক্রান্ত নোটিশ", slug: "admit-card" },
      { id: "sub-not-3", labelBn: "ফরম ডাউনলোড কেন্দ্র", slug: "form-download-center" }
    ]
  },
  { 
    id: "nav-6", 
    key: "admission", 
    labelBn: "ভর্তি", 
    labelEn: "Admission", 
    order: 6, 
    enabled: true,
    subItems: [
      { id: "sub-adm-1", labelBn: "অনলাইনে ভর্তি আবেদন", slug: "apply-online" },
      { id: "sub-adm-2", labelBn: "উচ্চ মাধ্যমিক ভর্তি নির্দেশিকা", slug: "hsc" },
      { id: "sub-adm-3", labelBn: "ডিগ্রি (পাস) ও অনার্স ভর্তি", slug: "degree-pass" }
    ]
  },
  { 
    id: "nav-7", 
    key: "result", 
    labelBn: "ফলাফল", 
    labelEn: "Result", 
    order: 7, 
    enabled: true,
    subItems: [
      { id: "sub-res-1", labelBn: "অনলাইন রেজাল্ট অনুসন্ধান", slug: "online-results" },
      { id: "sub-res-2", labelBn: "কৃতি শিক্ষার্থী সম্মাননা তালিকা", slug: "meritorious-students" },
      { id: "sub-res-3", labelBn: "পরীক্ষার প্রবেশপত্র সংক্রান্ত", slug: "admit-card" }
    ]
  },
  { 
    id: "nav-8", 
    key: "teachers", 
    labelBn: "শিক্ষক ও কর্মকর্তা", 
    labelEn: "Teachers & Staffs", 
    order: 8, 
    enabled: true,
    subItems: [
      { id: "sub-tea-1", labelBn: "শিক্ষক পরিষদ প্রোফাইল", slug: "faculty-list" },
      { id: "sub-tea-2", labelBn: "কর্মচারীবৃন্দ তালিকা", slug: "staff-list" }
    ]
  },
  { 
    id: "nav-9", 
    key: "gallery", 
    labelBn: "গ্যালারি", 
    labelEn: "Gallery", 
    order: 9, 
    enabled: true,
    subItems: [
      { id: "sub-gal-1", labelBn: "ফটোগ্যালারি", slug: "gallery" },
      { id: "sub-gal-2", labelBn: "ভিডিও গ্যালারি", slug: "gallery-videos" }
    ]
  },
  { 
    id: "nav-10", 
    key: "contact", 
    labelBn: "যোগাযোগ", 
    labelEn: "Contact", 
    order: 10, 
    enabled: true,
    subItems: [
      { id: "sub-con-1", labelBn: "অফিস ও হেল্পডেস্ক", slug: "contact" },
      { id: "sub-con-2", labelBn: "আমাদের অবস্থান (ম্যাপ)", slug: "contact" }
    ]
  }
];

// মাস্টার অ্যাডমিন ড্যাশবোর্ড ট্যাব ক্রম (Reorderable by Super Admin)
export const defaultAdminTabs = [
  { id: "tab-1", key: "pages" as const, label: "পেজ ও সেল টেবিল", order: 1, enabled: true },
  { id: "tab-2", key: "students" as const, label: "শিক্ষার্থী মেনু ও রেজাল্ট", order: 2, enabled: true },
  { id: "tab-3", key: "slider" as const, label: "হেডার স্লাইডার (৫ সে.)", order: 3, enabled: true },
  { id: "tab-4", key: "leadership" as const, label: "শিক্ষক ও ডুপ্লিকেট রো", order: 4, enabled: true },
  { id: "tab-5", key: "gallery" as const, label: "ছবি ও ভিডিও গ্যালারি", order: 5, enabled: true },
  { id: "tab-6", key: "notices" as const, label: "নোটিশ বোর্ড", order: 6, enabled: true },
  { id: "tab-7", key: "cards" as const, label: "১৪টি সেবা কার্ড", order: 7, enabled: true },
  { id: "tab-8", key: "sidebar" as const, label: "সাইডবার উইজেট কাস্টমাইজ", order: 8, enabled: true },
  { id: "tab-9", key: "menu_order" as const, label: "মেনু ক্রম ও সিরিয়াল", order: 9, enabled: true },
  { id: "tab-10", key: "rbac" as const, label: "রোল পারমিশন ও ইউজার লক", order: 10, enabled: true },
  { id: "tab-11", key: "settings" as const, label: "সাধারণ সেটিংস", order: 11, enabled: true }
];

// সাইডবার উইজেট সেটিংস
export const defaultSidebarWidgets = {
  showNationalFlag: true,
  showPresident: true,
  showPrincipal: true,
  showItConsultant: true,
  showCalendar: true,
  showLinks: true,
  showHotlines: true,
  showBanners: true,
  customHotlines: [
    { title: "সরকারি তথ্য ও সেবা", code: "৩৩৩", color: "bg-purple-700" },
    { title: "জরুরি সেবা (পুলিশ/অ্যাম্বুলেন্স)", code: "৯৯৯", color: "bg-red-600" },
    { title: "নারী ও শিশু নির্যাতন প্রতিরোধ", code: "১০৯", color: "bg-pink-600" },
    { title: "দুদক অভিযোগ কেন্দ্র", code: "১০৬", color: "bg-amber-600" },
    { title: "দুর্যোগের আগাম বার্তা", code: "১০৯০", color: "bg-teal-700" },
    { title: "শিশু সহায়তা হেল্পলাইন", code: "১০৯৮", color: "bg-blue-600" }
  ],
  // Example Bangladesh public holidays (verified dates):
  // 2026-12-16 বিজয় দিবস, 2026-12-25 বড়দিন, 2027-02-21 শহিদ দিবস /
  // আন্তর্জাতিক মাতৃভাষা দিবস, 2027-03-26 স্বাধীনতা দিবস.
  holidays: [
    { date: "2026-12-16", occasion: "বিজয় দিবস" },
    { date: "2026-12-25", occasion: "বড়দিন (যিশু খ্রিস্টের জন্মদিন)" },
    { date: "2027-02-21", occasion: "শহিদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস" },
    { date: "2027-03-26", occasion: "স্বাধীনতা দিবস" }
  ],
  banners: [
    {
      id: "b-1",
      title: "করোনা ভাইরাস প্রতিরোধে যোগাযোগ",
      link: "https://corona.gov.bd",
      subtitle: "জাতীয় করোনা পোর্টাল",
      description: "করোনা টেস্ট ও টিকার তথ্যের জন্য ভিজিট করুন",
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-900",
      enabled: true
    },
    {
      id: "b-2",
      title: "একাদশ শ্রেণিতে ভর্তি",
      link: "http://xiclassadmission.gov.bd",
      subtitle: "অনলাইনে একাদশ শ্রেণিতে ভর্তি",
      description: "ভর্তি সংক্রান্ত যাবতীয় নির্দেশনা ও ফলাফল",
      bgColor: "bg-blue-50",
      textColor: "text-blue-900",
      enabled: true
    },
    {
      id: "b-3",
      title: "ডেঙ্গু প্রতিরোধে করণীয়",
      link: "#",
      subtitle: "জমে থাকা পানি পরিষ্কার রাখুন",
      description: "৩ দিনে ১ দিন, জমা পানি ফেলে দিন। এডিস মশার বিস্তার রোধ করুন।",
      bgColor: "bg-rose-50",
      textColor: "text-rose-900",
      enabled: true
    }
  ],
  customWidgets: [
    {
      id: "cw-1",
      title: "ডিজিটাল লাইব্রেরি কর্নার",
      type: "custom_text" as const,
      content: "কলেজের ই-লাইব্রেরিতে রয়েছে ১৫,০০০+ ই-বুক ও জার্নাল। রেজিস্ট্রেশনের জন্য লাইব্রেরি সেকশনে যোগাযোগ করুন।",
      linkUrl: "/page/e-library",
      order: 1,
      enabled: true
    },
    {
      id: "cw-2",
      title: "জুলাই স্মৃতি কর্নার",
      type: "custom_text" as const,
      content: "আমাদের বীর শহীদদের স্মরণে বিশেষ আলোকচিত্র প্রদর্শনী ও স্মৃতিস্তম্ভ।",
      linkUrl: "/page/gallery",
      order: 2,
      enabled: true
    }
  ]
};

// ইউজার ও রোল পারমিশন (৩ বার ভুল পাসওয়ার্ডে লক ও মাস্টার অ্যাডমিন রিকভারি সমর্থন)
//
// MASTER LOGIN — visible in the RBAC tab ("রোল পারমিশন ও ইউজার লক").
//   Email:    dev@mail.com
//   Password: dev@1234
//   Username: dev
//   Role:     super_admin — all 11 permissions (Full Access).
// This entry is the first item in defaultUserRoles, so it is seeded to
// Firestore by seedAllToFirestore() / migrateToNewFirebaseProject() and is
// re-injected by fetchUserRoles() if an existing user_roles collection
// does not contain it yet. It can never be deleted from the RBAC UI
// (delete is hidden for super_admin) and the login handler bypasses the
// 3-failed-attempts lock for this exact credential, so the master can
// always get back in and unlock other accounts.
// NOTE: passwords in this project are stored in plain text in the
// user_roles collection, following the existing design of this codebase.
// Change dev@1234 to a strong password before production use.
export const MASTER_DEV_USER = {
  id: "role-master-dev",
  username: "dev",
  email: "dev@mail.com",
  name: "Developer (Master Admin)",
  password: "dev@1234",
  role: "super_admin" as const,
  permissions: ['pages', 'students', 'slider', 'leadership', 'gallery', 'notices', 'cards', 'sidebar', 'menu_order', 'settings', 'rbac'] as any[],
  assignedSections: ['সবকিছু (Full Access)'],
  createdAt: "2026-12-07",
  failedAttempts: 0,
  isLocked: false
};

export const defaultUserRoles = [
  MASTER_DEV_USER,
  {
    id: "role-1",
    username: "admin",
    email: "principal@rajcourtcollege.edu.bd",
    name: "শায়দা খানম (ভারপ্রাপ্ত অধ্যক্ষ - মাস্টার অ্যাডমিন)",
    password: "admin123", // ডিফল্ট পাসওয়ার্ড
    role: "super_admin" as const,
    permissions: ['pages', 'students', 'slider', 'leadership', 'gallery', 'notices', 'cards', 'sidebar', 'menu_order', 'settings', 'rbac'] as any[],
    createdAt: "২০২৬-০১-০১",
    failedAttempts: 0,
    isLocked: false
  },
  {
    id: "role-2",
    username: "nizamuddin",
    email: "nizamuddin@rajcourtcollege.edu.bd",
    name: "মোঃ নিজাম উদ্দিন (আইটি কনসালট্যান্ট ও সুপার অ্যাডমিন)",
    password: "admin123",
    role: "super_admin" as const,
    permissions: ['pages', 'students', 'slider', 'leadership', 'gallery', 'notices', 'cards', 'sidebar', 'menu_order', 'settings', 'rbac'] as any[],
    createdAt: "২০২৬-০১-০১",
    failedAttempts: 0,
    isLocked: false
  },
  {
    id: "role-3",
    username: "notices",
    email: "notices@rajcourtcollege.edu.bd",
    name: "নোটিশ ও জনসংযোগ কর্মকর্তা",
    password: "user123",
    role: "editor" as const,
    permissions: ['notices', 'pages'] as any[],
    assignedSections: ['নোটিশ বোর্ড', 'অফিস আদেশ'],
    createdAt: "২০২৬-০২-১০",
    failedAttempts: 0,
    isLocked: false
  },
  {
    id: "role-4",
    username: "exam",
    email: "exam@rajcourtcollege.edu.bd",
    name: "পরীক্ষা নিয়ন্ত্রক ও শিক্ষার্থী শাখা",
    password: "user123",
    role: "editor" as const,
    permissions: ['students', 'pages'] as any[],
    assignedSections: ['পরীক্ষা ও ফলাফল', 'ডাটাবেজ'],
    createdAt: "২০২৬-০৩-০১",
    failedAttempts: 0,
    isLocked: false
  }
];


