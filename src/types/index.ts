export interface CustomSettingField {
  id: string;
  title: string;
  value: string;
  displayLocation: 'header' | 'footer' | 'both' | 'none';
}

export interface SiteSettings {
  id?: string;
  collegeNameBn: string;
  collegeNameEn: string;
  locationBn: string;
  locationEn: string;
  phone: string;
  email: string;
  eiin: string;
  collegeCode: string;
  marqueeText: string;
  breakingNews: string;
  heroImageUrl: string;
  libraryImageUrl: string;
  logoUrl?: string;
  menuLogoUrl?: string;
  crestUrl?: string;
  establishedYear?: string;
  copyrightBn?: string;
  updatedAt?: string;
  customFields?: CustomSettingField[];
  // Admin-editable instruction shown on the login panel (never credentials).
  // Empty = nothing shown on the login panel.
  loginInstruction?: string;
  // "Forgot password" link on the login panel. Empty URL = button hidden.
  forgotPasswordUrl?: string;
  forgotPasswordLabel?: string;
  // Website theme: preset id ('custom' = use primaryColor/accentColor below).
  themeId?: string;
  primaryColor?: string;
  accentColor?: string;
}

export interface ThemePreset {
  id: string;
  nameBn: string;
  nameEn: string;
  primary: string;
  dark: string;
  accent: string;
}

export interface NoticeItem {
  id: string;
  title: string;
  category: string;
  publishDate: string;
  fileUrl?: string;
  description?: string;
  isPinned?: boolean;
  priority?: number;
  downloadCount?: number;
}

export interface GoverningPerson {
  id: string;
  role: 'president' | 'principal' | 'it_consultant' | 'faculty' | 'staff';
  personType?: 'teacher' | 'staff' | 'leadership';
  nameBn: string;
  nameEn: string;
  designation: string;
  photoUrl: string;
  phone?: string;
  email?: string;
  message?: string;
  order: number;
  qualification?: string;
  department?: string;
}

export interface FeatureCardItem {
  label: string;
  url?: string;
  type?: 'link' | 'pdf' | 'modal';
  description?: string;
}

export interface FeatureCard {
  id: string;
  slug: string;
  title: string;
  icon: string;
  category: string;
  order: number;
  items: FeatureCardItem[];
}

export interface VideoItem {
  id: string;
  title: string;
  youtubeId: string;
  channel: string;
  category: string;
  order: number;
  thumbnailUrl?: string;
}

export interface ImportantLink {
  id: string;
  title: string;
  url: string;
  category: 'government' | 'board' | 'hotline' | 'other';
  code?: string;
  icon?: string;
  order: number;
}

export interface AdmissionInfo {
  id: string;
  program: string;
  session: string;
  deadline: string;
  requirements: string;
  applyUrl: string;
}

export interface PageTable {
  headers: string[];
  rows: string[][];
  caption?: string;
}

export interface PageDocument {
  id?: string;
  title: string;
  fileUrl: string;
  size?: string;
  date?: string;
}

export interface CustomPage {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  category: string;
  featuredImage?: string;
  content: string;
  table?: PageTable;
  documents?: PageDocument[];
  updatedAt?: string;
  isVisible?: boolean;
}

export interface SliderItem {
  id: string;
  title: string;
  subtitle: string;
  bgImage: string;
  order: number;
}

export interface SubjectMark {
  subject: string;
  marks: number;
  grade: string;
  point: number;
}

export interface StudentRecord {
  id: string;
  roll: string;
  reg: string;
  name: string;
  classGroup: string; // e.g. একাদশ শ্রেণি, দ্বাদশ শ্রেণি, স্নাতক (পাস), স্নাতক (সম্মান)
  department: string; // e.g. বিজ্ঞান, মানবিক, ব্যবসায় শিক্ষা, কলা
  gender: 'ছাত্র' | 'ছাত্রী';
  session: string;
  gpa: string;
  status: 'কৃতকার্য' | 'অকৃতকার্য' | 'ফলাফল অপেক্ষমান';
  subjectMarks?: SubjectMark[];
  photoUrl?: string;
}

// Student Menu Extended Interfaces
export interface MeritoriousStudent {
  id: string;
  year: string; // e.g. "২০২৬", "২০২৫", "২০২৪"
  name: string;
  roll: string;
  group: string; // "বিজ্ঞান", "মানবিক", "ব্যবসায় শিক্ষা"
  achievement: string; // "GPA-5.00 (Golden)", "বোর্ড মেধা বৃত্তি", "ট্যালেন্টপুল বৃত্তি"
  photoUrl?: string;
}

export interface StudentRoutine {
  id: string;
  title: string;
  classLevel: string; // "একাদশ শ্রেণি", "দ্বাদশ শ্রেণি", "স্নাতক (পাস)", "স্নাতক (সম্মান)"
  classGroup?: string;
  group?: string; // "বিজ্ঞান", "মানবিক", "ব্যবসায় শিক্ষা", "সকল"
  session: string;
  driveUrl: string; // Google Drive Shareable Link
  effectiveDate?: string;
}

export interface StudentSupplement {
  id: string;
  title: string;
  subject: string;
  classLevel?: string;
  classGroup?: string;
  teacherName?: string;
  author?: string;
  driveUrl: string; // Google Drive Link
  publishDate?: string;
}

export interface StudentAssignment {
  id: string;
  title: string;
  subject: string;
  classLevel?: string;
  classGroup?: string;
  deadline: string;
  driveUrl: string; // Google Drive Link
  status: 'চলমান' | 'সময় উত্তীর্ণ' | string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  date: string;
}

export type UserPermission = 
  | 'pages'
  | 'students'
  | 'slider'
  | 'leadership'
  | 'gallery'
  | 'notices'
  | 'cards'
  | 'sidebar'
  | 'menu_order'
  | 'settings'
  | 'rbac';

export interface UserRole {
  id: string;
  username?: string;
  email: string;
  name: string;
  password?: string;
  role: 'super_admin' | 'editor';
  permissions: UserPermission[];
  assignedSections?: string[];
  createdAt?: string;
  isLocked?: boolean;
  failedAttempts?: number;
  lockedAt?: string;
}

export interface NavSubItem {
  id: string;
  labelBn: string;
  labelEn?: string;
  slug: string;
  isVisible?: boolean;
}

export interface NavMenuItem {
  id: string;
  key: string;
  labelBn: string;
  labelEn: string;
  order: number;
  enabled: boolean;
  isVisible?: boolean;
  subItems?: NavSubItem[];
}

export interface AdminTabItem {
  id: string;
  key: UserPermission;
  label: string;
  order: number;
  enabled: boolean;
}

export interface HotlineItem {
  id?: string;
  title: string;
  code: string;
  color: string;
}

// A college holiday / closed day shown red on the sidebar calendar.
// date is ISO "YYYY-MM-DD" (Gregorian); occasion is shown on hover/click.
export interface HolidayItem {
  date: string;
  occasion: string;
}

export interface AwarenessBanner {
  id: string;
  title: string;
  link: string;
  subtitle: string;
  description: string;
  bgColor: string;
  textColor: string;
  enabled: boolean;
}

export interface CustomSidebarWidget {
  id: string;
  title: string;
  type: 'custom_html' | 'custom_text' | 'image' | 'link_list' | 'notice_box';
  content?: string;
  imageUrl?: string;
  linkUrl?: string;
  links?: { label: string; url: string }[];
  order: number;
  enabled: boolean;
}

export interface SidebarWidgetSettings {
  showNationalFlag: boolean;
  showPresident: boolean;
  showPrincipal: boolean;
  showItConsultant: boolean;
  showCalendar: boolean;
  showLinks: boolean;
  showHotlines: boolean;
  showBanners: boolean;
  customHotlines: HotlineItem[];
  banners: AwarenessBanner[];
  customWidgets?: CustomSidebarWidget[];
  // Admin-managed holidays / closed days for the sidebar calendar.
  holidays?: HolidayItem[];
}
