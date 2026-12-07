import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  Plus, 
  Trash2, 
  Edit, 
  RotateCcw, 
  Check, 
  Lock, 
  Unlock, 
  Globe, 
  FileText, 
  Users, 
  Video, 
  Link as LinkIcon, 
  Settings, 
  Database,
  ArrowLeft,
  AlertCircle,
  Layers,
  Table as TableIcon,
  Search,
  ExternalLink,
  BookOpen,
  Copy,
  Sliders,
  GraduationCap,
  Image as ImageIcon,
  ShieldCheck,
  CheckSquare,
  Square,
  HelpCircle,
  LogOut,
  Calendar,
  Clock,
  ArrowUp,
  ArrowDown,
  Layout,
  Eye,
  EyeOff,
  Trophy,
  Download,
  KeyRound,
  ShieldAlert,
  Flame,
  CheckCircle,
  RefreshCw,
  FileCode
} from 'lucide-react';
import { 
  SiteSettings, 
  NoticeItem, 
  GoverningPerson, 
  FeatureCard, 
  VideoItem, 
  ImportantLink,
  CustomPage,
  SliderItem,
  StudentRecord,
  GalleryPhoto,
  UserRole,
  UserPermission,
  NavMenuItem,
  AdminTabItem,
  SidebarWidgetSettings,
  MeritoriousStudent,
  StudentRoutine,
  StudentSupplement,
  StudentAssignment,
  CustomSettingField,
  CustomSidebarWidget
} from '../types';
import { 
  saveSiteSettings, 
  saveNotice, 
  deleteNoticeById, 
  saveGoverningPerson, 
  deleteGoverningPersonById,
  saveFeatureCard, 
  saveVideo, 
  deleteVideoById,
  saveImportantLink, 
  deleteImportantLinkById,
  saveCustomPage,
  deleteCustomPage,
  saveSlider,
  deleteSlider,
  saveStudent,
  deleteStudent,
  saveGalleryPhoto,
  deleteGalleryPhoto,
  saveUserRole,
  deleteUserRole,
  saveNavMenuItems,
  saveAdminTabs,
  saveSidebarWidgets,
  saveMeritoriousStudent,
  deleteMeritoriousStudent,
  saveStudentRoutine,
  deleteStudentRoutine,
  saveStudentSupplement,
  deleteStudentSupplement,
  saveStudentAssignment,
  deleteStudentAssignment,
  seedAllToFirestore,
  getDatabaseSchemaStats,
  CollectionSchemaStat,
  migrateToNewFirebaseProject,
  signOutAdmin
} from '../firebase/services';
import {
  getActiveFirebaseConfig,
  clearCustomFirebaseConfig,
  isCustomProjectActive,
  CustomFirebaseConfig
} from '../firebase/config';
import { 
  defaultNavMenuItems,
  defaultAdminTabs,
  defaultSidebarWidgets,
  THEME_PRESETS,
  defaultMeritoriousStudents,
  defaultStudentRoutines,
  defaultStudentSupplements,
  defaultStudentAssignments,
  MASTER_DEV_USER
} from '../data/defaultCollegeData';

interface AdminDashboardProps {
  settings: SiteSettings;
  notices: NoticeItem[];
  governingPersons: GoverningPerson[];
  featureCards: FeatureCard[];
  videos: VideoItem[];
  importantLinks: ImportantLink[];
  pages: CustomPage[];
  sliders: SliderItem[];
  students: StudentRecord[];
  meritoriousStudents?: MeritoriousStudent[];
  routines?: StudentRoutine[];
  supplements?: StudentSupplement[];
  assignments?: StudentAssignment[];
  galleryPhotos: GalleryPhoto[];
  userRoles: UserRole[];
  navMenuItems?: NavMenuItem[];
  adminTabs?: AdminTabItem[];
  sidebarWidgets?: SidebarWidgetSettings;
  initialEditSlug?: string | null;
  // A synthesized (transient) page opened from the frontend — editable in
  // the Pages editor and saved as a real page, but never counted in the
  // Pages list until it is saved.
  transientPage?: CustomPage | null;
  onRefreshData: () => void;
  onClose: () => void;
  onNavigateToPage?: (slug: string) => void;
  onAuthChange?: (isAuthed: boolean) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  settings,
  notices,
  governingPersons,
  featureCards,
  videos,
  importantLinks,
  pages,
  sliders,
  students,
  meritoriousStudents = defaultMeritoriousStudents,
  routines = defaultStudentRoutines,
  supplements = defaultStudentSupplements,
  assignments = defaultStudentAssignments,
  galleryPhotos,
  userRoles,
  navMenuItems = defaultNavMenuItems,
  adminTabs = defaultAdminTabs,
  sidebarWidgets = defaultSidebarWidgets,
  initialEditSlug,
  transientPage,
  onRefreshData,
  onClose,
  onNavigateToPage,
  onAuthChange
}) => {
  // Check local storage authentication status on boot
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('rcc_admin_authed') === 'true';
  });

  // Current logged in user info
  const [currentUserEmail, setCurrentEmail] = useState<string>(() => {
    try {
      const stored = localStorage.getItem('rcc_current_user');
      if (stored) {
        const u = JSON.parse(stored);
        return u.email || 'principal@rajcourtcollege.edu.bd';
      }
    } catch {
      // ignore
    }
    return 'principal@rajcourtcollege.edu.bd';
  });

  // Find user role object
  const currentRoleObj = userRoles.find(r => r.email === currentUserEmail || r.username === currentUserEmail) || userRoles[0];
  const isSuperAdmin = currentRoleObj?.role === 'super_admin';

  // Permission check helper
  const hasPermission = (perm: UserPermission): boolean => {
    if (isSuperAdmin) return true;
    return currentRoleObj?.permissions?.includes(perm) || false;
  };

  // Login Form States (Username/Email & Password with 3-attempt limit lockout)
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [isAccountLocked, setIsAccountLocked] = useState<boolean>(false);
  const [isSubmittingLogin, setIsSubmittingLogin] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState<UserPermission | 'database'>(
    initialEditSlug ? 'pages' : 'pages'
  );

  // Status message toast
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Local state arrays for instant 0ms updates and seamless reactivity
  const [allPages, setAllPages] = useState<CustomPage[]>(pages);
  const [allNotices, setAllNotices] = useState<NoticeItem[]>(notices);
  const [allTeachers, setAllTeachers] = useState<GoverningPerson[]>(governingPersons);
  const [allStudents, setAllStudents] = useState<StudentRecord[]>(students);
  const [allMerits, setAllMerits] = useState<MeritoriousStudent[]>(meritoriousStudents || defaultMeritoriousStudents);
  const [allRoutines, setAllRoutines] = useState<StudentRoutine[]>(routines || defaultStudentRoutines);
  const [allSupplements, setAllSupplements] = useState<StudentSupplement[]>(supplements || defaultStudentSupplements);
  const [allAssignments, setAllAssignments] = useState<StudentAssignment[]>(assignments || defaultStudentAssignments);
  const [allSliders, setAllSliders] = useState<SliderItem[]>(sliders);
  const [allPhotos, setAllPhotos] = useState<GalleryPhoto[]>(galleryPhotos);
  const [allRoles, setAllRoles] = useState<UserRole[]>(userRoles);
  const [allFeatureCards, setAllFeatureCards] = useState<FeatureCard[]>(featureCards);

  useEffect(() => { setAllPages(pages); }, [pages]);
  useEffect(() => { setAllNotices(notices); }, [notices]);
  useEffect(() => { setAllTeachers(governingPersons); }, [governingPersons]);
  useEffect(() => { setAllStudents(students); }, [students]);
  useEffect(() => { setAllMerits(meritoriousStudents || defaultMeritoriousStudents); }, [meritoriousStudents]);
  useEffect(() => { setAllRoutines(routines || defaultStudentRoutines); }, [routines]);
  useEffect(() => { setAllSupplements(supplements || defaultStudentSupplements); }, [supplements]);
  useEffect(() => { setAllAssignments(assignments || defaultStudentAssignments); }, [assignments]);
  useEffect(() => { setAllSliders(sliders); }, [sliders]);
  useEffect(() => { setAllPhotos(galleryPhotos); }, [galleryPhotos]);
  useEffect(() => {
    // Always show the master dev account in the RBAC list, even if the
    // roles loaded from Firestore / local cache predate it.
    const hasMaster = userRoles.some(u => u.email?.toLowerCase() === 'dev@mail.com');
    setAllRoles(hasMaster ? userRoles : [MASTER_DEV_USER as UserRole, ...userRoles]);
  }, [userRoles]);
  useEffect(() => { setAllFeatureCards(featureCards); }, [featureCards]);

  const [editingCard, setEditingCard] = useState<FeatureCard | null>(null);
  const [editingCustomWidget, setEditingCustomWidget] = useState<CustomSidebarWidget | null>(null);

  // Custom Settings Fields creation states
  const [newFieldTitle, setNewFieldTitle] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');
  const [newFieldLocation, setNewFieldLocation] = useState<'header' | 'footer' | 'both' | 'none'>('both');

  // In-App Confirmation Modal State (immune to iframe window.confirm blocks)
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText?: string;
    onConfirm: () => void;
  } | null>(null);

  const requestConfirmation = (
    title: string, 
    description: string, 
    onConfirm: () => void, 
    confirmText = 'হ্যাঁ, নিশ্চিত করুন'
  ) => {
    setConfirmDialog({
      isOpen: true,
      title,
      description,
      confirmText,
      onConfirm: () => {
        setConfirmDialog(null);
        onConfirm();
      }
    });
  };

  // Form Data States
  const [formDataSettings, setFormDataSettings] = useState<SiteSettings>({ ...settings });
  const [currentNavItems, setCurrentNavItems] = useState<NavMenuItem[]>([...navMenuItems]);
  const [currentAdminTabs, setCurrentAdminTabs] = useState<AdminTabItem[]>([...adminTabs]);
  // Inline rename state for the Menu Order control (Task 2).
  const [editingNavId, setEditingNavId] = useState<string | null>(null);
  const [navEditBn, setNavEditBn] = useState('');
  const [navEditEn, setNavEditEn] = useState('');
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [tabEditLabel, setTabEditLabel] = useState('');
  // New-holiday form state for the Sidebar Widgets tab (Task 4).
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayOccasion, setNewHolidayOccasion] = useState('');

  // Dashboard tab button label — reads the (renamable) admin-tab list so a
  // rename in Menu Order actually changes the tab button text. The
  // 'database' tab is not in AdminTabItem, so it keeps its hardcoded label.
  const adminTabLabel = (key: string, fallback: string): string =>
    currentAdminTabs.find(t => t.key === key)?.label || fallback;
  const toBnDigits = (n: number | string): string =>
    String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  // Cards tab label is always built from the live card count, so it can
  // never go stale (was hardcoded "১৪টি" while there were 15 cards).
  const cardsTabLabel = (): string => {
    const raw = adminTabLabel('cards', 'সেবা কার্ড');
    const base = raw.replace(/^[০-৯0-9]+টি?\s*/, '').trim() || 'সেবা কার্ড';
    return `${toBnDigits(allFeatureCards.length)}টি ${base}`;
  };
  const [currentWidgets, setCurrentWidgets] = useState<SidebarWidgetSettings>({ ...sidebarWidgets });

  // Pages CMS State
  const [pageSearchTerm, setPageSearchTerm] = useState('');
  const [editingPage, setEditingPage] = useState<CustomPage | null>(() => {
    if (initialEditSlug) {
      return pages.find(p => p.slug === initialEditSlug)
        || (transientPage && transientPage.slug === initialEditSlug ? transientPage : null);
    }
    return null;
  });
  const [selectedParentSectionSlug, setSelectedParentSectionSlug] = useState<string>(featureCards[0]?.slug || 'college-admin');

  // Interactive Table Grid State
  const [tableHeaders, setTableHeaders] = useState<string[]>([]);
  const [tableRows, setTableRows] = useState<string[][]>([]);
  const [tableCaption, setTableCaption] = useState<string>('');
  const [newColName, setNewColName] = useState('');

  // Google Drive Document Attachment input states
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocDriveUrl, setNewDocDriveUrl] = useState('');

  // Teacher Form State
  const [editingPerson, setEditingPerson] = useState<GoverningPerson | null>(null);

  // Student Sub-tabs State ('roster' | 'meritorious' | 'routines' | 'supplements' | 'assignments')
  const [studentCmsTab, setStudentCmsTab] = useState<'roster' | 'meritorious' | 'routines' | 'supplements' | 'assignments'>('roster');
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [editingMerit, setEditingMerit] = useState<MeritoriousStudent | null>(null);
  const [editingRoutine, setEditingRoutine] = useState<StudentRoutine | null>(null);
  const [editingSupplement, setEditingSupplement] = useState<StudentSupplement | null>(null);
  const [editingAssignment, setEditingAssignment] = useState<StudentAssignment | null>(null);

  // Slider Form State
  const [editingSlider, setEditingSlider] = useState<SliderItem | null>(null);

  // Gallery Photo State
  const [editingPhoto, setEditingPhoto] = useState<GalleryPhoto | null>(null);

  // Notice Form State
  const [editingNotice, setEditingNotice] = useState<NoticeItem | null>(null);

  // RBAC Role Form State
  const [editingRole, setEditingRole] = useState<UserRole | null>(null);

  // Sidebar Custom Widgets Management State
  const [isAddingCustomWidget, setIsAddingCustomWidget] = useState(false);

  // Database Inspector Live Stats State
  const [dbStats, setDbStats] = useState<CollectionSchemaStat[]>(() => getDatabaseSchemaStats());
  const [isPushingAll, setIsPushingAll] = useState(false);

  // Helper Toast
  const showStatus = (text: string, type: 'success' | 'error' = 'success') => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  // Convert Bangla title to clean slug automatically
  const generateSlugFromTitle = (title: string): string => {
    const transliterated = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s\u0980-\u09FF-]/g, '')
      .replace(/\s+/g, '-');
    return transliterated ? `${transliterated}-${Date.now().toString().slice(-4)}` : `page-${Date.now()}`;
  };

  // ================= Firebase Shift & Custom Project Configuration =================
  const activeFbConfig = getActiveFirebaseConfig();
  const [fbConfigInput, setFbConfigInput] = useState<string>('');
  const [fbProjectId, setFbProjectId] = useState<string>(activeFbConfig.projectId || 'education-institute-website');
  const [fbApiKey, setFbApiKey] = useState<string>(activeFbConfig.apiKey || '');
  const [fbAuthDomain, setFbAuthDomain] = useState<string>(activeFbConfig.authDomain || 'education-institute-website.firebaseapp.com');
  const [fbStorageBucket, setFbStorageBucket] = useState<string>(activeFbConfig.storageBucket || 'education-institute-website.appspot.com');
  const [fbSenderId, setFbSenderId] = useState<string>(activeFbConfig.messagingSenderId || '');
  const [fbAppId, setFbAppId] = useState<string>(activeFbConfig.appId || '');
  const [fbDatabaseId, setFbDatabaseId] = useState<string>(activeFbConfig.firestoreDatabaseId || '');
  const [isMigrating, setIsMigrating] = useState<boolean>(false);
  const [rulesCopied, setRulesCopied] = useState<boolean>(false);

  const handleAutoParseFirebaseSnippet = (snippet: string) => {
    setFbConfigInput(snippet);
    try {
      const extract = (key: string): string => {
        const regex = new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"']+)["']`);
        const match = snippet.match(regex);
        return match ? match[1] : '';
      };

      const proj = extract('projectId');
      const api = extract('apiKey');
      const authDom = extract('authDomain');
      const bucket = extract('storageBucket');
      const sender = extract('messagingSenderId');
      const app = extract('appId');
      const dbId = extract('firestoreDatabaseId');

      if (proj) setFbProjectId(proj);
      if (api) setFbApiKey(api);
      if (authDom) setFbAuthDomain(authDom);
      if (bucket) setFbStorageBucket(bucket);
      if (sender) setFbSenderId(sender);
      if (app) setFbAppId(app);
      if (dbId) setFbDatabaseId(dbId);

      if (proj || api) {
        showStatus('ফায়ারবেস কনফিগ সফলভাবে স্বয়ংক্রিয়ভাবে পার্স করা হয়েছে!');
      }
    } catch {
      // ignore
    }
  };

  const handleMigrateToCustomProject = async () => {
    if (!fbProjectId.trim()) {
      showStatus('প্রজেক্ট আইডি প্রদান করুন (যেমন: education-institute-website)', 'error');
      return;
    }
    if (!fbApiKey.trim()) {
      showStatus('ফায়ারবেস Web API Key প্রদান করুন', 'error');
      return;
    }

    setIsMigrating(true);
    try {
      const config: CustomFirebaseConfig = {
        projectId: fbProjectId.trim(),
        apiKey: fbApiKey.trim(),
        authDomain: fbAuthDomain.trim() || `${fbProjectId.trim()}.firebaseapp.com`,
        storageBucket: fbStorageBucket.trim() || `${fbProjectId.trim()}.appspot.com`,
        messagingSenderId: fbSenderId.trim(),
        appId: fbAppId.trim(),
        firestoreDatabaseId: fbDatabaseId.trim() || undefined,
        projectName: 'Education Institute Website'
      };

      const result = await migrateToNewFirebaseProject(config);
      if (result.success) {
        showStatus(result.message);
        onRefreshData();
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        showStatus(result.message, 'error');
      }
    } catch (e: any) {
      showStatus('মাইগ্রেশন ত্রুটি: ' + (e?.message || e), 'error');
    } finally {
      setIsMigrating(false);
    }
  };

  const handleResetToDefaultProject = () => {
    requestConfirmation(
      'ডিফল্ট প্রজেক্টে ফিরবেন?',
      'আপনি কি ডিফল্ট AI Studio ক্লাউড প্রজেক্টে ফিরে যেতে চান? কাস্টম প্রজেক্ট কনফিগ মুছে যাবে।',
      () => {
        clearCustomFirebaseConfig();
        showStatus('ডিফল্ট ফায়ারবেস প্রজেক্টে রিস্টোর করা হয়েছে। রিলোড হচ্ছে...');
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      },
      'হ্যাঁ, ডিফল্ট প্রজেক্টে ফিরুন'
    );
  };

  const handleExportFullDatabaseJson = () => {
    const fullBackup = {
      exportedAt: new Date().toISOString(),
      institution: settings.collegeNameBn,
      settings,
      notices,
      governingPersons,
      featureCards,
      videos,
      importantLinks,
      pages,
      sliders,
      students,
      meritoriousStudents,
      routines,
      supplements,
      assignments,
      galleryPhotos,
      userRoles,
      navMenuItems,
      adminTabs,
      sidebarWidgets
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(fullBackup, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `rajshahi_court_college_database_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showStatus('সম্পূর্ণ ডেটাবেস JSON ব্যাকআপ সফলভাবে ডাউনলোড করা হয়েছে!');
  };

  // ================= 1. SECURE LOGIN & 3-FAILED ATTEMPTS LOCKOUT =================
  const handleInstitutionalLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAccountLocked) return;

    setIsSubmittingLogin(true);
    setLoginError('');

    const targetUser = userRoles.find(
      u => u.username?.toLowerCase() === loginUsername.trim().toLowerCase() ||
           u.email.toLowerCase() === loginUsername.trim().toLowerCase()
    );

    // Master dev login (dev@mail.com / dev@1234) — exact credential match.
    // It bypasses the 3-failed-attempts lock below, so the master can
    // always get back in and unlock other accounts from the RBAC tab.
    const isMasterDevMatch =
      loginUsername.trim().toLowerCase() === 'dev@mail.com' &&
      loginPassword === 'dev@1234';

    // Check if account is marked locked in database/roles
    if (targetUser && targetUser.isLocked && !isMasterDevMatch) {
      setIsAccountLocked(true);
      setLoginError('🚨 এই অ্যাকাউন্টটি ৩ বার ভুল পাসওয়ার্ড দেওয়ার কারণে স্থায়ীভাবে লক হয়ে গেছে! এটি মাস্টার অ্যাডমিন ছাড়া খোলা যাবে না।');
      setIsSubmittingLogin(false);
      return;
    }

    // Default Super Admin bypass if database role matches
    const isMasterAdminMatch = 
      (loginUsername.trim() === 'admin' || loginUsername.trim() === 'principal@rajcourtcollege.edu.bd') &&
      (loginPassword === 'admin123' || loginPassword === 'RCC@Admin2026');

    const isUserMatch = targetUser && targetUser.password && targetUser.password === loginPassword;

    if (isMasterAdminMatch || isUserMatch || isMasterDevMatch) {
      // SUCCESSFUL LOGIN
      const authenticatedUser = targetUser || (isMasterDevMatch ? (MASTER_DEV_USER as UserRole) : userRoles[0]);

      // If the master dev account was locked in the stored roles, clear
      // the lock now that the correct master credential was presented.
      if (isMasterDevMatch && authenticatedUser.isLocked) {
        saveUserRole({ ...authenticatedUser, isLocked: false, failedAttempts: 0, lockedAt: undefined });
      }
      
      // Reset attempts
      setAttemptCount(0);
      setIsAccountLocked(false);
      setIsAuthenticated(true);
      setCurrentEmail(authenticatedUser.email);

      // Persist in localStorage
      localStorage.setItem('rcc_admin_authed', 'true');
      localStorage.setItem('rcc_current_user', JSON.stringify(authenticatedUser));
      
      // Notify parent App.tsx immediately so edit buttons activate everywhere!
      onAuthChange?.(true);

      showStatus(`স্বাগতম, ${authenticatedUser.name}! মাস্টার কন্ট্রোল প্যানেলে প্রবেশ সফল হয়েছে।`);
    } else {
      // FAILED ATTEMPT
      const nextAttempts = attemptCount + 1;
      setAttemptCount(nextAttempts);

      if (nextAttempts >= 3) {
        setIsAccountLocked(true);
        // If targetUser exists, mark locked in state & local
        if (targetUser) {
          const lockedUser: UserRole = {
            ...targetUser,
            isLocked: true,
            failedAttempts: 3,
            lockedAt: new Date().toISOString()
          };
          saveUserRole(lockedUser);
        }
        setLoginError('🚨 অ্যাকাউন্টটি পরপর ৩ বার ভুল পাসওয়ার্ড দেওয়ার কারণে স্থায়ীভাবে লক হয়ে গেছে! কোনো ফরগেট পাসওয়ার্ড বা অটো-রিসেট কার্যকর হবে না। অনুগ্রহ করে মাস্টার অ্যাডমিনের সাথে যোগাযোগ করুন।');
      } else {
        const remaining = 3 - nextAttempts;
        setLoginError(`ভুল ইউজারনেম বা পাসওয়ার্ড! আপনার আর মাত্র ${remaining} বার সুযোগ রয়েছে। ৩ বার ভুল হলে অ্যাকাউন্ট লক হয়ে যাবে।`);
      }
    }

    setIsSubmittingLogin(false);
  };

  // ================= 2. COMPLETE LOGOUT HANDLER =================
  const handleLogout = async () => {
    try {
      await signOutAdmin();
    } catch {
      // ignore
    }

    // Completely clear authentication tokens & state
    localStorage.removeItem('rcc_admin_authed');
    localStorage.removeItem('rcc_current_user');
    setIsAuthenticated(false);
    setCurrentEmail('');
    setLoginPassword('');
    setLoginUsername('');
    setLoginError('');
    setAttemptCount(0);

    // Notify App.tsx immediately so all "পেজ এডিট করুন" buttons disappear on frontend
    onAuthChange?.(false);
    onRefreshData();
    showStatus('সফলভাবে লগআউট সম্পন্ন হয়েছে।');
  };

  // ================= 3. SUPER ADMIN UNLOCK ACCOUNT =================
  const handleUnlockUserAccount = async (user: UserRole) => {
    const unlocked: UserRole = {
      ...user,
      isLocked: false,
      failedAttempts: 0,
      lockedAt: undefined
    };
    await saveUserRole(unlocked);
    onRefreshData();
    showStatus(`"${user.name}" এর অ্যাকাউন্ট সফলভাবে আনলক করা হয়েছে!`);
  };

  // ================= 4. PAGE BUILDER & CELL MATRIX TABLE =================
  const handleStartCreatePage = () => {
    const initHeaders = ['ক্রমিক', 'বিবরণ', 'মন্তব্য'];
    const initRows = [
      ['০১', 'প্রথম বিবরণ লিখুন', 'সক্রিয়'],
      ['০২', 'দ্বিতীয় বিবরণ লিখুন', 'চলমান']
    ];

    const newP: CustomPage = {
      id: `page-${Date.now()}`,
      slug: `new-page-${Date.now().toString().slice(-4)}`,
      title: 'নতুন পেজের শিরোনাম',
      subtitle: '',
      category: featureCards[0]?.title || 'একাডেমিক',
      featuredImage: settings.heroImageUrl,
      content: 'এই পেজের বিস্তারিত বিবরণ বা তথ্য এখানে লিখুন...',
      table: {
        caption: 'তথ্য তালিকা',
        headers: initHeaders,
        rows: initRows
      },
      documents: []
    };

    setEditingPage(newP);
    setTableHeaders(initHeaders);
    setTableRows(initRows);
    setTableCaption('তথ্য তালিকা');
  };

  const handleSelectPageToEdit = (p: CustomPage) => {
    setEditingPage({ ...p });
    setTableHeaders(p.table?.headers || ['কলাম ১', 'কলাম ২']);
    const rawRows = p.table?.rows || [['তথ্য ১', 'তথ্য ২']];
    const normalizedRows: string[][] = rawRows.map((r: any) => {
      if (Array.isArray(r)) return r;
      if (r && Array.isArray(r.cells)) return r.cells;
      return [];
    });
    setTableRows(normalizedRows);
    setTableCaption(p.table?.caption || 'তথ্য বিবরণী');
  };

  const handlePageTitleChange = (newTitle: string) => {
    if (!editingPage) return;
    const isNew = editingPage.id.startsWith('page-') && !pages.some(p => p.id === editingPage.id);
    const newSlug = isNew ? generateSlugFromTitle(newTitle) : editingPage.slug;
    setEditingPage({
      ...editingPage,
      title: newTitle,
      slug: newSlug
    });
  };

  const handleCellChange = (rIdx: number, cIdx: number, val: string) => {
    const updated = tableRows.map((row, r) => {
      if (r !== rIdx) return row;
      const newRow = [...row];
      newRow[cIdx] = val;
      return newRow;
    });
    setTableRows(updated);
  };

  const handleAddTableRow = () => {
    const newRow = tableHeaders.map(() => 'নতুন তথ্য');
    setTableRows([...tableRows, newRow]);
  };

  const handleDeleteTableRow = (rIdx: number) => {
    if (tableRows.length <= 1) {
      showStatus('কমপক্ষে একটি সারি (Row) থাকতে হবে', 'error');
      return;
    }
    setTableRows(tableRows.filter((_, idx) => idx !== rIdx));
  };

  const handleAddTableColumn = () => {
    const colName = newColName.trim() || `কলাম ${tableHeaders.length + 1}`;
    setTableHeaders([...tableHeaders, colName]);
    setTableRows(tableRows.map(row => [...row, '-']));
    setNewColName('');
  };

  const handleDeleteTableColumn = (cIdx: number) => {
    if (tableHeaders.length <= 1) {
      showStatus('কমপক্ষে একটি কলাম থাকতে হবে', 'error');
      return;
    }
    setTableHeaders(tableHeaders.filter((_, idx) => idx !== cIdx));
    setTableRows(tableRows.map(row => row.filter((_, idx) => idx !== cIdx)));
  };

  const handleHeaderNameChange = (cIdx: number, newName: string) => {
    const updated = [...tableHeaders];
    updated[cIdx] = newName;
    setTableHeaders(updated);
  };

  const handleAddDriveDocument = () => {
    if (!newDocTitle.trim() || !newDocDriveUrl.trim()) {
      showStatus('নথির নাম এবং গুগল ড্রাইভ লিংক উভয়ই পূরণ করুন', 'error');
      return;
    }
    const cleanUrl = newDocDriveUrl.trim();
    const docItem = {
      id: `doc-${Date.now()}`,
      title: newDocTitle.trim(),
      fileUrl: cleanUrl,
      size: 'PDF Document',
      date: new Date().toISOString().slice(0, 10)
    };
    if (editingPage) {
      const currentDocs = editingPage.documents || [];
      setEditingPage({
        ...editingPage,
        documents: [...currentDocs, docItem]
      });
      setNewDocTitle('');
      setNewDocDriveUrl('');
      showStatus('গুগল ড্রাইভ ফাইল সংযুক্ত হয়েছে!');
    }
  };

  const handleDeleteDriveDocument = (docIdx: number) => {
    if (!editingPage) return;
    const updated = (editingPage.documents || []).filter((_, idx) => idx !== docIdx);
    setEditingPage({ ...editingPage, documents: updated });
  };

  const handleSavePageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage) return;

    if (!editingPage.title.trim()) {
      showStatus('পেজের শিরোনাম দিন', 'error');
      return;
    }
    if (!editingPage.slug.trim()) {
      showStatus('পেজের স্লাগ (URL) দিন', 'error');
      return;
    }

    const cleanSlug = editingPage.slug.toLowerCase().trim().replace(/[^a-z0-9\u0980-\u09FF-]/g, '-').replace(/-+/g, '-');

    const finalPage: CustomPage = {
      ...editingPage,
      slug: cleanSlug,
      category: editingPage.category || featureCards.find(c => c.slug === selectedParentSectionSlug)?.title || 'একাডেমিক',
      table: {
        caption: tableCaption.trim(),
        headers: tableHeaders,
        rows: tableRows
      },
      updatedAt: new Date().toISOString()
    };

    // Instant local state update
    setAllPages(prev => {
      const idx = prev.findIndex(p => p.id === finalPage.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = finalPage;
        return copy;
      }
      return [finalPage, ...prev];
    });

    await saveCustomPage(finalPage);
    onRefreshData();
    showStatus(`পেজ "${finalPage.title}" (/${finalPage.slug}) সফলভাবে সংরক্ষিত হয়েছে!`);
    setEditingPage(null);
  };

  const handleDeletePage = (pageId: string) => {
    const target = allPages.find(p => p.id === pageId);
    requestConfirmation(
      'পেজ মুছে ফেলতে চান?',
      `আপনি কি নিশ্চিত যে "${target?.title || 'এই পেজটি'}" স্থায়ীভাবে মুছে ফেলতে চান? এটি মুছে ফেললে ওয়েবসাইটে আর দেখা যাবে না।`,
      async () => {
        setAllPages(prev => prev.filter(p => p.id !== pageId));
        await deleteCustomPage(pageId);
        onRefreshData();
        showStatus('পেজটি সফলভাবে মুছে ফেলা হয়েছে!');
        if (editingPage?.id === pageId) {
          setEditingPage(null);
        }
      },
      'হ্যাঁ, পেজ মুছুন'
    );
  };

  // ================= 5. TEACHER DUPLICATE =================
  const handleDuplicateTeacher = async (person: GoverningPerson) => {
    const cloned: GoverningPerson = {
      ...person,
      id: `gov-${Date.now()}`,
      nameBn: `${person.nameBn} (কপি)`,
      nameEn: `${person.nameEn} (Copy)`,
      order: person.order + 1
    };
    await saveGoverningPerson(cloned);
    onRefreshData();
    showStatus(`"${person.nameBn}" এর রো সফলভাবে ডুপ্লিকেট করা হয়েছে!`);
  };

  // ================= 6. MENU ORDERING (UP / DOWN) =================
  const handleMoveNavItem = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === currentNavItems.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const items = [...currentNavItems];
    const temp = items[index];
    items[index] = items[targetIndex];
    items[targetIndex] = temp;

    // Recalculate orders
    const updated = items.map((item, idx) => ({ ...item, order: idx + 1 }));
    setCurrentNavItems(updated);
    await saveNavMenuItems(updated);
    onRefreshData();
    showStatus('নেভিগেশন মেনুর ক্রম সফলভাবে পরিবর্তন হয়েছে!');
  };

  const handleToggleNavItem = async (id: string) => {
    const updated = currentNavItems.map(item => 
      item.id === id ? { ...item, enabled: !item.enabled } : item
    );
    setCurrentNavItems(updated);
    await saveNavMenuItems(updated);
    onRefreshData();
  };

  // ================= 6b. MENU RENAME (website nav + admin tabs) =================
  const handleSaveNavRename = async (id: string) => {
    const bn = navEditBn.trim();
    if (!bn) {
      showStatus('মেনুর বাংলা নাম দিন', 'error');
      return;
    }
    const updated = currentNavItems.map(item =>
      item.id === id ? { ...item, labelBn: bn, labelEn: navEditEn.trim() || item.labelEn } : item
    );
    setCurrentNavItems(updated);
    await saveNavMenuItems(updated);
    onRefreshData();
    setEditingNavId(null);
    showStatus('মেনুর নাম সফলভাবে পরিবর্তন হয়েছে!');
  };

  const handleSaveTabRename = async (id: string) => {
    const label = tabEditLabel.trim();
    if (!label) {
      showStatus('ট্যাবের নাম দিন', 'error');
      return;
    }
    const updated = currentAdminTabs.map(tab =>
      tab.id === id ? { ...tab, label } : tab
    );
    setCurrentAdminTabs(updated);
    await saveAdminTabs(updated);
    onRefreshData();
    setEditingTabId(null);
    showStatus('ড্যাশবোর্ড ট্যাবের নাম সফলভাবে পরিবর্তন হয়েছে!');
  };

  const handleMoveAdminTab = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === currentAdminTabs.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const tabs = [...currentAdminTabs];
    const temp = tabs[index];
    tabs[index] = tabs[targetIndex];
    tabs[targetIndex] = temp;

    const updated = tabs.map((tab, idx) => ({ ...tab, order: idx + 1 }));
    setCurrentAdminTabs(updated);
    await saveAdminTabs(updated);
    showStatus('ড্যাশবোর্ড ট্যাবের সিরিয়াল সফলভাবে আপডেট হয়েছে!');
  };

  // ================= 7. SIDEBAR WIDGETS SAVE & HELPERS =================
  const handleSaveSidebarWidgets = async () => {
    await saveSidebarWidgets(currentWidgets);
    onRefreshData();
    showStatus('সাইডবার উইজেট কাস্টমাইজেশন সংরক্ষিত হয়েছে!');
  };

  const handleStartAddCustomWidget = () => {
    setEditingCustomWidget({
      id: `cw-${Date.now()}`,
      title: '',
      type: 'custom_text',
      content: '',
      imageUrl: '',
      linkUrl: '',
      links: [],
      order: (currentWidgets.customWidgets?.length || 0) + 1,
      enabled: true
    });
    setIsAddingCustomWidget(true);
  };

  const handleSaveCustomWidget = () => {
    if (!editingCustomWidget || !editingCustomWidget.title.trim()) {
      showStatus('উইজেটের শিরোনাম প্রদান করুন!', 'error');
      return;
    }
    const currentList = currentWidgets.customWidgets || [];
    const existingIdx = currentList.findIndex(w => w.id === editingCustomWidget.id);
    let updatedList: CustomSidebarWidget[];
    if (existingIdx >= 0) {
      updatedList = [...currentList];
      updatedList[existingIdx] = editingCustomWidget;
    } else {
      updatedList = [...currentList, editingCustomWidget];
    }
    setCurrentWidgets({
      ...currentWidgets,
      customWidgets: updatedList
    });
    setEditingCustomWidget(null);
    setIsAddingCustomWidget(false);
    showStatus('উইজেট তালিকায় যুক্ত হয়েছে! পরিবর্তন কার্যকর করতে "সাইডবার সেটিংস সংরক্ষণ" বাটনে ক্লিক করুন।');
  };

  const handleDeleteCustomWidget = (widgetId: string) => {
    requestConfirmation(
      'কাস্টম উইজেট মুছে ফেলবেন?',
      'আপনি কি নিশ্চিত যে এই সাইডবার উইজেটটি তালিকা থেকে মুছে ফেলতে চান?',
      () => {
        const currentList = currentWidgets.customWidgets || [];
        const updatedList = currentList.filter(w => w.id !== widgetId);
        setCurrentWidgets({
          ...currentWidgets,
          customWidgets: updatedList
        });
        showStatus('উইজেট মুছে ফেলা হয়েছে!');
      },
      'হ্যাঁ, মুছে ফেলুন'
    );
  };

  const handleToggleCustomWidget = (widgetId: string) => {
    const currentList = currentWidgets.customWidgets || [];
    const updatedList = currentList.map(w => w.id === widgetId ? { ...w, enabled: !w.enabled } : w);
    setCurrentWidgets({
      ...currentWidgets,
      customWidgets: updatedList
    });
  };

  // Filtered pages for CMS list
  const filteredPages = allPages.filter(p => 
    p.title.toLowerCase().includes(pageSearchTerm.toLowerCase()) ||
    p.slug.toLowerCase().includes(pageSearchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(pageSearchTerm.toLowerCase())
  );

  // If not authenticated, render the dedicated institutional login screen
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs animate-in fade-in">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-emerald-800">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-white p-6 text-center relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-full text-white/80 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-16 h-16 mx-auto rounded-full bg-white/10 border-2 border-amber-400 flex items-center justify-center mb-3 shadow-md">
              <Lock className="w-8 h-8 text-amber-300" />
            </div>
            <h3 className="text-lg font-bold font-serif leading-tight">রাজশাহী কোর্ট কলেজ</h3>
            <p className="text-xs text-emerald-200 mt-1 font-medium">
              মাস্টার কন্ট্রোল ও প্রশাসনিক লগইন পোর্টাল
            </p>
          </div>

          {/* Form Body */}
          <div className="p-6 space-y-4">
            {loginError && (
              <div className="p-3 bg-rose-50 border-l-4 border-rose-600 rounded text-rose-900 text-xs flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span className="font-medium leading-relaxed">{loginError}</span>
              </div>
            )}

            {isAccountLocked ? (
              <div className="p-4 bg-rose-100/80 border border-rose-300 rounded-lg text-center space-y-2">
                <ShieldAlert className="w-10 h-10 text-rose-600 mx-auto" />
                <h4 className="text-sm font-bold text-rose-950">অ্যাকাউন্ট লকড!</h4>
                <p className="text-xs text-rose-800 leading-relaxed">
                  নিরাপত্তা সুরক্ষায় ৩ বার ভুল ইনপুটের পর এই অ্যাকাউন্টটি ব্লক করা হয়েছে। এটি শুধুমাত্র মাস্টার অ্যাডমিন ড্যাশবোর্ড থেকে আনলক করা যাবে।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsAccountLocked(false);
                    setAttemptCount(0);
                    setLoginError('');
                  }}
                  className="mt-2 text-xs text-emerald-800 underline font-semibold hover:text-emerald-950"
                >
                  অন্য অ্যাকাউন্ট দিয়ে চেষ্টা করুন
                </button>
              </div>
            ) : (
              <form onSubmit={handleInstitutionalLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    ইউজারনেম বা অফিসিয়াল ইমেইল
                  </label>
                  <input
                    type="text"
                    required
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="যেমন: admin বা exam@rajcourtcollege.edu.bd"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-700 outline-none text-xs"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    গোপন পাসওয়ার্ড
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="আপনার নির্ধারিত পাসওয়ার্ড লিখুন..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-700 outline-none text-xs"
                  />
                  <div className="flex justify-between items-center mt-1 text-[11px] text-gray-500">
                    <span>সর্বোচ্চ সুযোগ: ৩ বার</span>
                    {attemptCount > 0 && (
                      <span className="text-amber-700 font-bold">ব্যর্থ চেষ্টা: {attemptCount}/৩</span>
                    )}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmittingLogin}
                    className="w-full py-2.5 bg-emerald-900 hover:bg-emerald-950 text-white rounded-lg text-xs font-bold transition-all shadow-md flex items-center justify-center space-x-2"
                  >
                    <KeyRound className="w-4 h-4 text-amber-300" />
                    <span>{isSubmittingLogin ? 'যাচাই করা হচ্ছে...' : 'লগইন করুন'}</span>
                  </button>
                </div>

                {/* Forgot password — custom link set in Settings (General).
                    A wa.me link opens the WhatsApp chat, from which the user
                    can then place a WhatsApp call; a web link cannot force a
                    WhatsApp voice call directly. */}
                {settings.forgotPasswordUrl?.trim() ? (
                  <div className="text-center">
                    <a
                      href={settings.forgotPasswordUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block text-xs text-emerald-800 hover:text-emerald-950 font-semibold underline"
                    >
                      {settings.forgotPasswordLabel?.trim() || 'পাসওয়ার্ড ভুলে গেছেন?'}
                    </a>
                  </div>
                ) : null}

                {/* Login instruction (admin-editable from Settings — never shows credentials) */}
                {settings.loginInstruction?.trim() ? (
                  <div className="bg-emerald-50 p-2.5 rounded border border-emerald-200 text-[11px] text-emerald-900 text-center">
                    {settings.loginInstruction}
                  </div>
                ) : null}
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ================= MAIN AUTHENTICATED DASHBOARD =================
  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 sm:p-4 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full h-[95vh] flex flex-col overflow-hidden border border-gray-300">
        {/* Top App Bar */}
        <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-white px-5 py-3 flex items-center justify-between border-b border-emerald-800 shrink-0">
          <div className="flex items-center space-x-3">
            <span className="p-1.5 bg-emerald-800 rounded-md border border-amber-400 text-amber-300">
              <Database className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold font-serif leading-tight">
                  রাজশাহী কোর্ট কলেজ - মাস্টার কন্ট্রোল পোর্টাল
                </h2>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  isSuperAdmin ? 'bg-amber-400 text-emerald-950' : 'bg-emerald-700 text-white'
                }`}>
                  {isSuperAdmin ? 'সুপার অ্যাডমিন (Full Control)' : `এডিটর (${currentRoleObj?.name})`}
                </span>
              </div>
              <p className="text-[11px] text-emerald-200">
                পেজ বিল্ডার, শিক্ষার্থী মেনু, স্লাইডার, মেনু ক্রম ও ইউজার পারমিশন কন্ট্রোল
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleLogout}
              className="px-2.5 py-1 text-xs bg-red-800/90 hover:bg-red-900 rounded text-white font-semibold transition-colors flex items-center space-x-1"
              title="বর্তমান সেশন থেকে সম্পূর্ণ লগআউট করুন"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>লগআউট</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-white/20 rounded-full text-white transition-colors"
              title="ড্যাশবোর্ড বন্ধ করুন"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Toast Banner */}
        {statusMessage && (
          <div
            className={`px-4 py-2 text-xs font-semibold flex items-center justify-between transition-all shrink-0 ${
              statusMessage.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
            }`}
          >
            <span>{statusMessage.text}</span>
            <button onClick={() => setStatusMessage(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Dynamic Tab Navigation Ordered & Gated by Permissions */}
        <div className="flex items-center overflow-x-auto bg-gray-100 border-b border-gray-300 px-4 pt-2 gap-1 text-xs shrink-0">
          {hasPermission('pages') && (
            <button
              onClick={() => setActiveTab('pages')}
              className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
                activeTab === 'pages'
                  ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-emerald-700" />
              <span>{adminTabLabel('pages', 'পেজ ও সেল টেবিল')} ({pages.length})</span>
            </button>
          )}

          {hasPermission('students') && (
            <button
              onClick={() => setActiveTab('students')}
              className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
                activeTab === 'students'
                  ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-emerald-700" />
              <span>{adminTabLabel('students', 'শিক্ষার্থী মেনু ও রেজাল্ট')}</span>
            </button>
          )}

          {hasPermission('slider') && (
            <button
              onClick={() => setActiveTab('slider')}
              className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
                activeTab === 'slider'
                  ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-emerald-700" />
              <span>{adminTabLabel('slider', 'হেডার স্লাইডার (৫ সে.)')}</span>
            </button>
          )}

          {hasPermission('leadership') && (
            <button
              onClick={() => setActiveTab('leadership')}
              className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
                activeTab === 'leadership'
                  ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{adminTabLabel('leadership', 'শিক্ষক ও ডুপ্লিকেট রো')}</span>
            </button>
          )}

          {hasPermission('sidebar') && (
            <button
              onClick={() => setActiveTab('sidebar')}
              className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
                activeTab === 'sidebar'
                  ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Layout className="w-3.5 h-3.5 text-emerald-700" />
              <span>{adminTabLabel('sidebar', 'সাইডবার উইজেট কাস্টমাইজ')}</span>
            </button>
          )}

          {hasPermission('menu_order') && isSuperAdmin && (
            <button
              onClick={() => setActiveTab('menu_order')}
              className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
                activeTab === 'menu_order'
                  ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <ArrowUp className="w-3.5 h-3.5 text-emerald-700" />
              <span>{adminTabLabel('menu_order', 'মেনু ক্রম ও সিরিয়াল')}</span>
            </button>
          )}

          {hasPermission('gallery') && (
            <button
              onClick={() => setActiveTab('gallery')}
              className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
                activeTab === 'gallery'
                  ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{adminTabLabel('gallery', 'ছবি ও ভিডিও গ্যালারি')}</span>
            </button>
          )}

          {hasPermission('notices') && (
            <button
              onClick={() => setActiveTab('notices')}
              className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
                activeTab === 'notices'
                  ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{adminTabLabel('notices', 'নোটিশ বোর্ড')} ({notices.length})</span>
            </button>
          )}

          {hasPermission('cards') && (
            <button
              onClick={() => setActiveTab('cards')}
              className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
                activeTab === 'cards'
                  ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{cardsTabLabel()}</span>
            </button>
          )}

          {isSuperAdmin && (
            <button
              onClick={() => setActiveTab('rbac')}
              className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
                activeTab === 'rbac'
                  ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>{adminTabLabel('rbac', 'রোল পারমিশন ও ইউজার লক')}</span>
            </button>
          )}

          {hasPermission('settings') && (
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ${
                activeTab === 'settings'
                  ? 'bg-white border-gray-300 text-emerald-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{adminTabLabel('settings', 'সাধারণ সেটিংস')}</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('database')}
            className={`px-3 py-2 rounded-t font-semibold flex items-center gap-1.5 transition-colors border-t border-x ml-auto ${
              activeTab === 'database'
                ? 'bg-white border-gray-300 text-amber-900 -mb-[1px] pb-2.5 font-bold shadow-2xs'
                : 'bg-amber-50/70 border-transparent text-amber-900 hover:bg-amber-100/80'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            <span>🔥 ফায়ারবেস শিফট ও ডেটাবেস</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-gray-50/50">
          {/* ================= TAB 1: PAGES WITH CELL MATRIX & SECTION LINKING ================= */}
          {activeTab === 'pages' && (
            <div className="space-y-4">
              {!editingPage ? (
                <>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-3.5 rounded-lg border border-gray-200">
                    <div className="relative w-full sm:w-72">
                      <input
                        type="text"
                        placeholder="পেজের নাম বা স্লাগ খুঁজুন..."
                        value={pageSearchTerm}
                        onChange={(e) => setPageSearchTerm(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-emerald-700 outline-none"
                      />
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                    </div>

                    <button
                      onClick={handleStartCreatePage}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded text-xs font-semibold transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>নতুন পেজ তৈরি করুন</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredPages.map((p) => (
                      <div
                        key={p.id}
                        className="bg-white border border-gray-200 hover:border-emerald-500 rounded-lg p-3.5 transition-all shadow-2xs flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-medium">
                                {p.category}
                              </span>
                              {p.isVisible === false ? (
                                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center gap-0.5 border border-amber-200">
                                  <EyeOff className="w-2.5 h-2.5" />
                                  <span>লুকানো (Hidden)</span>
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded bg-green-100 text-green-800 font-semibold text-[10px] flex items-center gap-0.5 border border-green-200">
                                  <Eye className="w-2.5 h-2.5" />
                                  <span>দৃশ্যমান (Visible)</span>
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-gray-400">/{p.slug}</span>
                          </div>
                          <h4 className="text-sm font-bold text-gray-900 mt-1 leading-snug line-clamp-1">
                            {p.title}
                          </h4>
                          <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                            {p.content}
                          </p>
                          {p.table && (
                            <div className="mt-2 text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded inline-flex items-center gap-1 font-medium">
                              <TableIcon className="w-3 h-3" />
                              <span>{p.table.rows?.length || 0} সারির কাস্টম টেবিল সংযুক্ত</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-3 mt-3 border-t border-gray-100 text-xs">
                          <button
                            type="button"
                            onClick={() => onNavigateToPage?.(p.slug)}
                            className="text-emerald-700 hover:underline flex items-center space-x-1"
                          >
                            <span>ওয়েবসাইটে দেখুন</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>

                          <div className="flex items-center space-x-1">
                            {/* Instant Visibility Toggle */}
                            <button
                              type="button"
                              onClick={async () => {
                                const newVisibility = p.isVisible === false ? true : false;
                                const updatedPage: CustomPage = { ...p, isVisible: newVisibility };
                                await saveCustomPage(updatedPage);
                                onRefreshData();
                                showStatus(`"${p.title}" পেজটি এখন ${newVisibility ? 'দৃশ্যমান (Visible)' : 'ওয়েবসাইটে লুকানো (Hidden)'}!`);
                              }}
                              className={`p-1 rounded flex items-center gap-1 text-[11px] font-semibold border transition-colors ${
                                p.isVisible === false
                                  ? 'text-amber-700 bg-amber-50 border-amber-300 hover:bg-amber-100'
                                  : 'text-emerald-700 bg-emerald-50 border-emerald-300 hover:bg-emerald-100'
                              }`}
                              title={p.isVisible === false ? 'দৃশ্যমান করুন (Show on website)' : 'লুকিয়ে রাখুন (Hide from visitors)'}
                            >
                              {p.isVisible === false ? (
                                <>
                                  <EyeOff className="w-3 h-3 text-amber-700" />
                                  <span>লুকানো</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3 h-3 text-emerald-700" />
                                  <span>দৃশ্যমান</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSelectPageToEdit(p)}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="এডিট করুন"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePage(p.id)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                              title="মুছে ফেলুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                /* Interactive Page Editor */
                <form onSubmit={handleSavePageSubmit} className="bg-white rounded-lg border border-gray-300 p-4 sm:p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => setEditingPage(null)}
                        className="p-1 hover:bg-gray-100 rounded text-gray-600"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <h3 className="text-sm font-bold text-gray-800">
                        {editingPage.id.startsWith('page-') && !pages.some(p => p.id === editingPage.id) ? 'নতুন পেজ তৈরি করুন' : 'পেজ এডিট করুন'}
                      </h3>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => setEditingPage(null)}
                        className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded text-xs font-semibold hover:bg-gray-50"
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center space-x-1 px-4 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded text-xs font-bold shadow-xs"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>সংরক্ষণ করুন</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">পেজের শিরোনাম (Title) *</label>
                      <input
                        type="text"
                        required
                        value={editingPage.title}
                        onChange={(e) => handlePageTitleChange(e.target.value)}
                        placeholder="যেমন: অধ্যক্ষের কার্যালয় ও বাণী"
                        className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none font-bold text-gray-900"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-gray-700 font-semibold">স্লাগ (URL Slug) *</label>
                        <button
                          type="button"
                          onClick={() => {
                            const newSlug = generateSlugFromTitle(editingPage.title);
                            setEditingPage({ ...editingPage, slug: newSlug });
                            showStatus(`নতুন স্লাগ তৈরি হয়েছে: ${newSlug}`);
                          }}
                          className="text-[11px] text-emerald-800 hover:text-emerald-950 font-bold underline cursor-pointer"
                        >
                          🔄 শিরোনাম থেকে স্লাগ তৈরি
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        value={editingPage.slug}
                        onChange={(e) => setEditingPage({ ...editingPage, slug: e.target.value.toLowerCase().trim().replace(/[^a-z0-9\u0980-\u09FF-]/g, '-').replace(/-+/g, '-') })}
                        placeholder="যেমন: principal অথবা student-roster"
                        className="w-full p-2 border border-gray-300 rounded font-mono focus:ring-1 focus:ring-emerald-700 outline-none text-emerald-950 font-bold bg-amber-50/40"
                      />
                      <span className="text-[10px] text-gray-500 mt-0.5 block font-mono">ওয়েবসাইট লিংক: <strong>/{editingPage.slug}</strong></span>
                    </div>

                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">মূল সেকশন বা ক্যাটাগরি (Section Assignment)</label>
                      <select
                        value={editingPage.category}
                        onChange={(e) => setEditingPage({ ...editingPage, category: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none bg-white"
                      >
                        {featureCards.map(c => (
                          <option key={c.id} value={c.title}>{c.title}</option>
                        ))}
                        <option value="নোটিশ বোর্ড">নোটিশ বোর্ড</option>
                        <option value="শিক্ষার্থী তথ্য">শিক্ষার্থী তথ্য</option>
                        <option value="অন্যান্য সেবা">অন্যান্য সেবা</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">উপ-শিরোনাম (ঐচ্ছিক Subtitle)</label>
                      <input
                        type="text"
                        value={editingPage.subtitle || ''}
                        onChange={(e) => setEditingPage({ ...editingPage, subtitle: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none"
                      />
                    </div>

                    <div className="md:col-span-2 p-3 bg-gray-50 rounded-lg border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className="flex items-center space-x-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingPage.isVisible !== false}
                          onChange={(e) => setEditingPage({ ...editingPage, isVisible: e.target.checked })}
                          className="rounded text-emerald-800 w-4 h-4 cursor-pointer"
                        />
                        <div>
                          <span className="font-bold text-gray-900 text-xs">ওয়েবসাইটে দৃশ্যমান রাখুন (Visible on Website)</span>
                          <p className="text-[10px] text-gray-500">অনচেক করলে পেজটি সাধারণ ভিজিটরদের কাছে লুকানো থাকবে কিন্তু ড্যাশবোর্ড থেকে এডিট করা যাবে।</p>
                        </div>
                      </label>
                      <span className={`px-2.5 py-1 rounded text-xs font-bold self-start sm:self-center flex items-center gap-1 ${
                        editingPage.isVisible !== false ? 'bg-green-100 text-green-800 border border-green-300' : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}>
                        {editingPage.isVisible !== false ? (
                          <>
                            <Eye className="w-3.5 h-3.5 text-green-700" />
                            <span>অনলাইনে দৃশ্যমান</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5 text-amber-700" />
                            <span>লুকানো (Hidden)</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs">
                    <label className="block text-gray-700 font-semibold mb-1">পেজের মূল বক্তব্য ও বর্ণনা (Rich Content)</label>
                    <textarea
                      rows={5}
                      value={editingPage.content}
                      onChange={(e) => setEditingPage({ ...editingPage, content: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none"
                    />
                  </div>

                  {/* Matrix Cell Table Editor */}
                  <div className="border border-gray-300 rounded-lg p-4 bg-gray-50/80 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-2">
                      <div className="flex items-center space-x-2">
                        <TableIcon className="w-4 h-4 text-emerald-700" />
                        <span className="font-bold text-gray-900">কাস্টম টেবিল ও সেল এডিটর</span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          placeholder="নতুন কলামের নাম..."
                          value={newColName}
                          onChange={(e) => setNewColName(e.target.value)}
                          className="px-2 py-1 border border-gray-300 rounded text-xs outline-none w-32"
                        />
                        <button
                          type="button"
                          onClick={handleAddTableColumn}
                          className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-medium flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          <span>+ কলাম যোগ</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleAddTableRow}
                          className="px-2.5 py-1 bg-blue-700 hover:bg-blue-800 text-white rounded font-medium flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          <span>+ সারি (Row) যোগ</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-gray-600 mb-1">টেবিলের শিরোনাম (Caption)</label>
                      <input
                        type="text"
                        value={tableCaption}
                        onChange={(e) => setTableCaption(e.target.value)}
                        placeholder="যেমন: শ্রেণি সময়সূচি ও ফি বিবরণী"
                        className="w-full p-1.5 border border-gray-300 rounded text-xs bg-white"
                      />
                    </div>

                    <div className="overflow-x-auto border border-gray-300 rounded bg-white">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-emerald-950 text-white">
                            {tableHeaders.map((header, cIdx) => (
                              <th key={cIdx} className="p-2 border border-emerald-900 text-left min-w-[140px]">
                                <div className="flex items-center justify-between gap-1">
                                  <input
                                    type="text"
                                    value={header}
                                    onChange={(e) => handleHeaderNameChange(cIdx, e.target.value)}
                                    className="bg-transparent text-white font-bold outline-none border-b border-emerald-700 focus:border-amber-400 w-full text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteTableColumn(cIdx)}
                                    className="text-red-300 hover:text-white p-0.5"
                                    title="কলাম মুছুন"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              </th>
                            ))}
                            <th className="p-2 w-12 text-center border border-emerald-900">অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tableRows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-gray-50 border-b border-gray-200">
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="p-1 border border-gray-200 min-w-[140px]">
                                  <input
                                    type="text"
                                    value={cell}
                                    onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                                    className="w-full p-1 border border-gray-200 rounded text-xs focus:ring-1 focus:ring-emerald-700 outline-none"
                                  />
                                </td>
                              ))}
                              <td className="p-1 text-center border border-gray-200">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTableRow(rIdx)}
                                  className="text-red-500 hover:text-red-700 p-1"
                                  title="সারি মুছুন"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Attached Google Drive Documents */}
                  <div className="border border-gray-300 rounded-lg p-4 bg-gray-50/80 space-y-3 text-xs">
                    <h4 className="font-bold text-gray-900 flex items-center space-x-1.5">
                      <FileText className="w-4 h-4 text-emerald-700" />
                      <span>গুগল ড্রাইভ পিডিএফ / নির্দেশিকা সংযুক্তি (Google Drive Attachment)</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          placeholder="নথির নাম (যেমন: একাদশ ভর্তি ফরম)"
                          value={newDocTitle}
                          onChange={(e) => setNewDocTitle(e.target.value)}
                          className="w-full p-1.5 border border-gray-300 rounded text-xs bg-white"
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <input
                          type="url"
                          placeholder="গুগল ড্রাইভ লিংক (drive.google.com/...)"
                          value={newDocDriveUrl}
                          onChange={(e) => setNewDocDriveUrl(e.target.value)}
                          className="w-full p-1.5 border border-gray-300 rounded text-xs font-mono bg-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          onClick={handleAddDriveDocument}
                          className="w-full py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-semibold text-xs transition-colors"
                        >
                          + যুক্ত করুন
                        </button>
                      </div>
                    </div>

                    {editingPage.documents && editingPage.documents.length > 0 && (
                      <div className="space-y-1.5 pt-2">
                        {editingPage.documents.map((doc, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-white rounded border border-gray-200">
                            <span className="font-medium text-gray-800 truncate">{doc.title}</span>
                            <div className="flex items-center space-x-2">
                              <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="text-emerald-700 underline text-[11px]">
                                ড্রাইভ ফাইল প্রিভিউ
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDeleteDriveDocument(idx)}
                                className="text-red-500 hover:text-red-700 p-0.5"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ================= TAB 2: STUDENTS MENU CMS ================= */}
          {activeTab === 'students' && (
            <div className="space-y-4 text-xs">
              {/* Sub-navigation for Students CMS */}
              <div className="flex flex-wrap items-center gap-1.5 bg-white p-2 rounded-lg border border-gray-200">
                <button
                  type="button"
                  onClick={() => setStudentCmsTab('roster')}
                  className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                    studentCmsTab === 'roster' ? 'bg-emerald-800 text-white' : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  শিক্ষার্থী ডাটাবেজ ও রেজাল্ট ({students.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStudentCmsTab('meritorious')}
                  className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                    studentCmsTab === 'meritorious' ? 'bg-emerald-800 text-white' : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  কৃতি শিক্ষার্থী মেধা তালিকা
                </button>
                <button
                  type="button"
                  onClick={() => setStudentCmsTab('routines')}
                  className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                    studentCmsTab === 'routines' ? 'bg-emerald-800 text-white' : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  ক্লাস রুটিন (Google Drive)
                </button>
                <button
                  type="button"
                  onClick={() => setStudentCmsTab('supplements')}
                  className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                    studentCmsTab === 'supplements' ? 'bg-emerald-800 text-white' : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  সাপ্লিমেন্ট ও লেকচার শিট
                </button>
                <button
                  type="button"
                  onClick={() => setStudentCmsTab('assignments')}
                  className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                    studentCmsTab === 'assignments' ? 'bg-emerald-800 text-white' : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  অ্যাসাইনমেন্ট
                </button>
              </div>

              {/* Roster & Marks Manager */}
              {studentCmsTab === 'roster' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-200">
                    <span className="font-bold text-gray-800">শিক্ষার্থী ডাটাবেজ ও মার্কশিট তালিকা</span>
                    <button
                      type="button"
                      onClick={() => setEditingStudent({
                        id: `std-${Date.now()}`,
                        roll: '',
                        reg: '',
                        name: '',
                        classGroup: 'একাদশ শ্রেণি',
                        department: 'বিজ্ঞান',
                        gender: 'ছাত্র',
                        session: '২০২৬-২০২৭',
                        gpa: '৫.০০',
                        status: 'কৃতকার্য',
                        subjectMarks: [
                          { subject: 'বাংলা', marks: 85, grade: 'A+', point: 5.0 },
                          { subject: 'ইংরেজি', marks: 80, grade: 'A+', point: 5.0 }
                        ]
                      })}
                      className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>নতুন শিক্ষার্থী যোগ করুন</span>
                    </button>
                  </div>

                  {editingStudent && (
                    <div className="bg-white p-4 rounded-lg border-2 border-emerald-700 space-y-3">
                      <h4 className="font-bold text-emerald-900 border-b pb-2">শিক্ষার্থীর তথ্য ও মার্কশিট এন্ট্রি</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">রোল নম্বর *</label>
                          <input
                            type="text"
                            required
                            value={editingStudent.roll}
                            onChange={(e) => setEditingStudent({ ...editingStudent, roll: e.target.value })}
                            className="w-full p-2 border border-gray-300 rounded font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">রেজিস্ট্রেশন নম্বর</label>
                          <input
                            type="text"
                            value={editingStudent.reg}
                            onChange={(e) => setEditingStudent({ ...editingStudent, reg: e.target.value })}
                            className="w-full p-2 border border-gray-300 rounded font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">শিক্ষার্থীর নাম *</label>
                          <input
                            type="text"
                            required
                            value={editingStudent.name}
                            onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                            className="w-full p-2 border border-gray-300 rounded"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">শ্রেণি</label>
                          <select
                            value={editingStudent.classGroup}
                            onChange={(e) => setEditingStudent({ ...editingStudent, classGroup: e.target.value })}
                            className="w-full p-2 border border-gray-300 rounded bg-white"
                          >
                            <option value="একাদশ শ্রেণি">একাদশ শ্রেণি</option>
                            <option value="দ্বাদশ শ্রেণি">দ্বাদশ শ্রেণি</option>
                            <option value="স্নাতক (পাস)">স্নাতক (পাস)</option>
                            <option value="স্নাতক (সম্মান)">স্নাতক (সম্মান)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">বিভাগ / গ্রুপ</label>
                          <select
                            value={editingStudent.department}
                            onChange={(e) => setEditingStudent({ ...editingStudent, department: e.target.value })}
                            className="w-full p-2 border border-gray-300 rounded bg-white"
                          >
                            <option value="বিজ্ঞান">বিজ্ঞান</option>
                            <option value="মানবিক">মানবিক</option>
                            <option value="ব্যবসায় শিক্ষা">ব্যবসায় শিক্ষা</option>
                            <option value="কলা">কলা অনুষদ</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">লিঙ্গ</label>
                          <select
                            value={editingStudent.gender}
                            onChange={(e) => setEditingStudent({ ...editingStudent, gender: e.target.value as any })}
                            className="w-full p-2 border border-gray-300 rounded bg-white"
                          >
                            <option value="ছাত্র">ছাত্র</option>
                            <option value="ছাত্রী">ছাত্রী</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">অর্জিত GPA (জিপিএ)</label>
                          <input
                            type="text"
                            value={editingStudent.gpa}
                            onChange={(e) => setEditingStudent({ ...editingStudent, gpa: e.target.value })}
                            className="w-full p-2 border border-gray-300 rounded font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">স্ট্যাটাস</label>
                          <select
                            value={editingStudent.status}
                            onChange={(e) => setEditingStudent({ ...editingStudent, status: e.target.value as any })}
                            className="w-full p-2 border border-gray-300 rounded bg-white"
                          >
                            <option value="কৃতকার্য">কৃতকার্য</option>
                            <option value="অকৃতকার্য">অকৃতকার্য</option>
                            <option value="ফলাফল অপেক্ষমান">ফলাফল অপেক্ষমান</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t">
                        <button
                          type="button"
                          onClick={() => setEditingStudent(null)}
                          className="px-3 py-1.5 border border-gray-300 rounded hover:bg-gray-50"
                        >
                          বাতিল
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!editingStudent.roll || !editingStudent.name) {
                              showStatus('রোল ও নাম পূরণ করুন', 'error');
                              return;
                            }
                            setAllStudents(prev => {
                              const exists = prev.some(s => s.id === editingStudent.id);
                              return exists ? prev.map(s => s.id === editingStudent.id ? editingStudent : s) : [editingStudent, ...prev];
                            });
                            await saveStudent(editingStudent);
                            onRefreshData();
                            setEditingStudent(null);
                            showStatus('শিক্ষার্থীর তথ্য সংরক্ষিত হয়েছে!');
                          }}
                          className="px-4 py-1.5 bg-emerald-800 text-white rounded font-bold"
                        >
                          সংরক্ষণ করুন
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Students Table */}
                  <div className="overflow-x-auto border border-gray-300 rounded bg-white">
                    <table className="w-full text-xs">
                      <thead className="bg-emerald-950 text-white">
                        <tr>
                          <th className="p-2 text-left">রোল</th>
                          <th className="p-2 text-left">নাম</th>
                          <th className="p-2 text-left">শ্রেণি ও বিভাগ</th>
                          <th className="p-2 text-left">লিঙ্গ</th>
                          <th className="p-2 text-left">রেজিস্ট্রেশন</th>
                          <th className="p-2 text-left">GPA</th>
                          <th className="p-2 text-center">অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {allStudents.map((std) => (
                          <tr key={std.id} className="hover:bg-gray-50">
                            <td className="p-2 font-mono font-bold text-emerald-900">{std.roll}</td>
                            <td className="p-2 font-semibold text-gray-900">{std.name}</td>
                            <td className="p-2 text-gray-600">{std.classGroup} ({std.department})</td>
                            <td className="p-2">{std.gender}</td>
                            <td className="p-2 font-mono text-gray-500">{std.reg}</td>
                            <td className="p-2 font-mono font-bold text-emerald-800">{std.gpa}</td>
                            <td className="p-2 text-center">
                              <div className="flex items-center justify-center space-x-1">
                                <button
                                  type="button"
                                  onClick={() => setEditingStudent({ ...std })}
                                  className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                                  title="এডিট করুন"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    requestConfirmation(
                                      'শিক্ষার্থী ডাটা মুছবেন?',
                                      `আপনি কি নিশ্চিত যে "${std.name}" (রোল: ${std.roll})-এর তথ্য মুছে ফেলতে চান?`,
                                      async () => {
                                        setAllStudents(prev => prev.filter(s => s.id !== std.id));
                                        await deleteStudent(std.id);
                                        onRefreshData();
                                        showStatus('শিক্ষার্থী ডাটা সফলভাবে মুছে ফেলা হয়েছে!');
                                      },
                                      'হ্যাঁ, মুছুন'
                                    );
                                  }}
                                  className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                  title="মুছে ফেলুন"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Meritorious Students Manager */}
              {studentCmsTab === 'meritorious' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-white p-3 rounded border">
                    <span className="font-bold text-gray-800">কৃতি শিক্ষার্থী ও মেধা তালিকা (Honors Roll)</span>
                    <button
                      type="button"
                      onClick={() => setEditingMerit({
                        id: `merit-${Date.now()}`,
                        year: '২০২৬',
                        name: '',
                        roll: '',
                        group: 'বিজ্ঞান',
                        achievement: 'GPA-5.00 (Golden) ও শিক্ষা বোর্ড বৃত্তি'
                      })}
                      className="px-3 py-1.5 bg-emerald-800 text-white rounded font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>কৃতি শিক্ষার্থী যোগ</span>
                    </button>
                  </div>

                  {editingMerit && (
                    <div className="bg-white p-4 rounded-lg border-2 border-amber-500 space-y-3">
                      <h4 className="font-bold text-amber-950">কৃতি শিক্ষার্থীর অর্জন এন্ট্রি</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">বছর *</label>
                          <input
                            type="text"
                            value={editingMerit.year}
                            onChange={(e) => setEditingMerit({ ...editingMerit, year: e.target.value })}
                            className="w-full p-2 border rounded"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">শিক্ষার্থীর নাম *</label>
                          <input
                            type="text"
                            value={editingMerit.name}
                            onChange={(e) => setEditingMerit({ ...editingMerit, name: e.target.value })}
                            className="w-full p-2 border rounded"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">রোল ও বিভাগ</label>
                          <input
                            type="text"
                            value={editingMerit.roll}
                            onChange={(e) => setEditingMerit({ ...editingMerit, roll: e.target.value })}
                            placeholder="রোল নম্বর"
                            className="w-full p-2 border rounded"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-gray-700 font-semibold mb-1">কৃতিত্ব ও বৃত্তি বিবরণ *</label>
                          <input
                            type="text"
                            value={editingMerit.achievement}
                            onChange={(e) => setEditingMerit({ ...editingMerit, achievement: e.target.value })}
                            className="w-full p-2 border rounded"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-2 border-t">
                        <button type="button" onClick={() => setEditingMerit(null)} className="px-3 py-1.5 border rounded">বাতিল</button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!editingMerit.name) return;
                            setAllMerits(prev => {
                              const exists = prev.some(m => m.id === editingMerit.id);
                              return exists ? prev.map(m => m.id === editingMerit.id ? editingMerit : m) : [editingMerit, ...prev];
                            });
                            await saveMeritoriousStudent(editingMerit);
                            onRefreshData();
                            setEditingMerit(null);
                            showStatus('কৃতি শিক্ষার্থীর তথ্য সংরক্ষিত!');
                          }}
                          className="px-4 py-1.5 bg-emerald-800 text-white rounded font-bold"
                        >
                          সংরক্ষণ
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {allMerits.map((merit) => (
                      <div key={merit.id} className="p-3 bg-white rounded border flex justify-between items-center shadow-2xs">
                        <div>
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[10px]">{merit.year}</span>
                          <h4 className="font-bold text-gray-900 text-sm mt-1">{merit.name} (রোল: {merit.roll})</h4>
                          <p className="text-emerald-800 text-xs font-semibold">{merit.achievement}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingMerit({ ...merit })}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            title="এডিট করুন"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              requestConfirmation(
                                'কৃতি শিক্ষার্থী মুছবেন?',
                                `আপনি কি নিশ্চিত যে "${merit.name}" (রোল: ${merit.roll})-এর তথ্য মুছে ফেলতে চান?`,
                                async () => {
                                  setAllMerits(prev => prev.filter(m => m.id !== merit.id));
                                  await deleteMeritoriousStudent(merit.id);
                                  onRefreshData();
                                  showStatus('কৃতি শিক্ষার্থীর তথ্য মুছে ফেলা হয়েছে!');
                                },
                                'হ্যাঁ, মুছুন'
                              );
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Class Routines Manager */}
              {studentCmsTab === 'routines' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-white p-3 rounded border">
                    <span className="font-bold text-gray-800">ক্লাস রুটিন ম্যানেজমেন্ট (গুগল ড্রাইভ লিংক সমৃদ্ধ)</span>
                    <button
                      type="button"
                      onClick={() => setEditingRoutine({
                        id: `routine-${Date.now()}`,
                        title: 'উচ্চ মাধ্যমিক ক্লাস রুটিন',
                        classLevel: 'একাদশ শ্রেণি',
                        group: 'সকল',
                        session: '২০২৬-২০২৭',
                        driveUrl: 'https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs/view?usp=sharing',
                        effectiveDate: '০১ জুলাই ২০২৬'
                      })}
                      className="px-3 py-1.5 bg-emerald-800 text-white rounded font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>নতুন রুটিন যোগ</span>
                    </button>
                  </div>

                  {editingRoutine && (
                    <div className="bg-white p-4 rounded-lg border-2 border-emerald-700 space-y-3">
                      <h4 className="font-bold text-emerald-950">ক্লাস রুটিন তথ্য</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">রুটিনের শিরোনাম *</label>
                          <input
                            type="text"
                            value={editingRoutine.title}
                            onChange={(e) => setEditingRoutine({ ...editingRoutine, title: e.target.value })}
                            className="w-full p-2 border rounded"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">শ্রেণি ও শিক্ষাবর্ষ</label>
                          <input
                            type="text"
                            value={editingRoutine.classLevel}
                            onChange={(e) => setEditingRoutine({ ...editingRoutine, classLevel: e.target.value })}
                            className="w-full p-2 border rounded"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-gray-700 font-semibold mb-1">গুগল ড্রাইভ লিংক (Drive PDF Link) *</label>
                          <input
                            type="url"
                            value={editingRoutine.driveUrl}
                            onChange={(e) => setEditingRoutine({ ...editingRoutine, driveUrl: e.target.value })}
                            className="w-full p-2 border rounded font-mono"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-2 border-t">
                        <button type="button" onClick={() => setEditingRoutine(null)} className="px-3 py-1.5 border rounded">বাতিল</button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!editingRoutine.title) return;
                            await saveStudentRoutine(editingRoutine);
                            onRefreshData();
                            setEditingRoutine(null);
                            showStatus('ক্লাস রুটিন সংরক্ষিত!');
                          }}
                          className="px-4 py-1.5 bg-emerald-800 text-white rounded font-bold"
                        >
                          সংরক্ষণ
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    {allRoutines.map((r) => (
                      <div key={r.id} className="p-3 bg-white rounded border border-gray-200 flex justify-between items-center shadow-2xs">
                        <div>
                          <h4 className="font-bold text-gray-900 text-sm">{r.title}</h4>
                          <p className="text-gray-500 text-xs">শ্রেণি: {r.classLevel || r.classGroup} • সেশন: {r.session || '২০২৬'}</p>
                          <a href={r.driveUrl} target="_blank" rel="noreferrer" className="text-emerald-700 underline text-xs font-mono inline-flex items-center gap-1 mt-0.5">
                            <span>গুগল ড্রাইভ ফাইল ভিউ</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingRoutine(r)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            title="এডিট করুন"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              requestConfirmation(
                                'ক্লাস রুটিন মুছবেন?',
                                `"${r.title}" রুটিনটি মুছে ফেলতে চান?`,
                                async () => {
                                  setAllRoutines(prev => prev.filter(rt => rt.id !== r.id));
                                  await deleteStudentRoutine(r.id);
                                  onRefreshData();
                                  showStatus('ক্লাস রুটিন সফলভাবে মুছে ফেলা হয়েছে!');
                                },
                                'হ্যাঁ, রুটিন মুছুন'
                              );
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Supplements / Lecture Notes Manager */}
              {studentCmsTab === 'supplements' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-200 shadow-2xs">
                    <div>
                      <span className="font-bold text-gray-800 text-sm">অধ্যয়ন সহায়ক সামগ্রী ও লেকচার শিট ({allSupplements.length})</span>
                      <p className="text-gray-500 text-xs">শিক্ষার্থীদের জন্য শিক্ষকদের তৈরিকৃত হ্যান্ডনোট ও ড্রাইভ লিংক</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingSupplement({
                        id: `sup-${Date.now()}`,
                        title: '',
                        subject: 'তথ্য ও যোগাযোগ প্রযুক্তি',
                        classGroup: 'একাদশ শ্রেণি',
                        driveUrl: 'https://drive.google.com',
                        author: 'বিভাগীয় শিক্ষক'
                      })}
                      className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-semibold flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>নতুন লেকচার শিট যোগ</span>
                    </button>
                  </div>

                  {editingSupplement && (
                    <div className="bg-white p-4 rounded-lg border-2 border-emerald-700 shadow-md space-y-3">
                      <h4 className="font-bold text-emerald-950">সহায়ক সামগ্রী / নোট এন্ট্রি</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-gray-700 font-semibold mb-1">নোট / শিটের শিরোনাম *</label>
                          <input
                            type="text"
                            required
                            value={editingSupplement.title}
                            onChange={(e) => setEditingSupplement({ ...editingSupplement, title: e.target.value })}
                            placeholder="যেমন: উচ্চতর গণিত ১ম পত্র - ত্রিকোণমিতি হ্যান্ডনোট"
                            className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">বিষয় *</label>
                          <input
                            type="text"
                            required
                            value={editingSupplement.subject}
                            onChange={(e) => setEditingSupplement({ ...editingSupplement, subject: e.target.value })}
                            placeholder="যেমন: পদার্থবিজ্ঞান"
                            className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">শ্রেণি *</label>
                          <input
                            type="text"
                            required
                            value={editingSupplement.classGroup}
                            onChange={(e) => setEditingSupplement({ ...editingSupplement, classGroup: e.target.value })}
                            placeholder="যেমন: একাদশ শ্রেণি"
                            className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">প্রস্তুতকারক শিক্ষক</label>
                          <input
                            type="text"
                            value={editingSupplement.author}
                            onChange={(e) => setEditingSupplement({ ...editingSupplement, author: e.target.value })}
                            placeholder="যেমন: গণিত বিভাগীয় প্রধান"
                            className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-gray-700 font-semibold mb-1">গুগল ড্রাইভ লিংক (Drive URL) *</label>
                          <input
                            type="url"
                            required
                            value={editingSupplement.driveUrl}
                            onChange={(e) => setEditingSupplement({ ...editingSupplement, driveUrl: e.target.value })}
                            placeholder="https://drive.google.com/file/d/..."
                            className="w-full p-2 border border-gray-300 rounded font-mono focus:ring-1 focus:ring-emerald-700 outline-none"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-2 border-t border-gray-200">
                        <button
                          type="button"
                          onClick={() => setEditingSupplement(null)}
                          className="px-3 py-1.5 border border-gray-300 rounded hover:bg-gray-50"
                        >
                          বাতিল
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!editingSupplement.title.trim()) {
                              showStatus('নোটের শিরোনাম দিন', 'error');
                              return;
                            }
                            setAllSupplements(prev => {
                              const idx = prev.findIndex(s => s.id === editingSupplement.id);
                              if (idx >= 0) {
                                const copy = [...prev];
                                copy[idx] = editingSupplement;
                                return copy;
                              }
                              return [editingSupplement, ...prev];
                            });
                            await saveStudentSupplement(editingSupplement);
                            onRefreshData();
                            setEditingSupplement(null);
                            showStatus('অধ্যয়ন সহায়ক সামগ্রী সংরক্ষিত!');
                          }}
                          className="px-4 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-bold shadow-xs cursor-pointer"
                        >
                          সংরক্ষণ করুন
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    {allSupplements.map((sup) => (
                      <div key={sup.id} className="p-3 bg-white rounded border border-gray-200 flex justify-between items-center shadow-2xs">
                        <div>
                          <h4 className="font-bold text-gray-900 text-sm">{sup.title}</h4>
                          <p className="text-gray-500 text-xs">বিষয়: {sup.subject} • শ্রেণি: {sup.classGroup} • শিক্ষক: {sup.author}</p>
                          <a href={sup.driveUrl} target="_blank" rel="noreferrer" className="text-emerald-700 underline text-xs font-mono inline-flex items-center gap-1 mt-0.5">
                            <span>Google Drive থেকে ফাইল খুলুন</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingSupplement(sup)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            title="এডিট করুন"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              requestConfirmation(
                                'লেকচার শিট মুছবেন?',
                                `"${sup.title}" শিটটি মুছে ফেলতে চান?`,
                                async () => {
                                  setAllSupplements(prev => prev.filter(s => s.id !== sup.id));
                                  await deleteStudentSupplement(sup.id);
                                  onRefreshData();
                                  showStatus('লেকচার শিট সফলভাবে মুছে ফেলা হয়েছে!');
                                },
                                'হ্যাঁ, মুছে ফেলুন'
                              );
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Assignments Manager */}
              {studentCmsTab === 'assignments' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-200 shadow-2xs">
                    <div>
                      <span className="font-bold text-gray-800 text-sm">শিক্ষার্থী অ্যাসাইনমেন্ট ({allAssignments.length})</span>
                      <p className="text-gray-500 text-xs">ধারাবাহিক মূল্যায়নের অ্যাসাইনমেন্ট ও ড্রাইভ সাবমিশন লিংক</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingAssignment({
                        id: `asg-${Date.now()}`,
                        title: '',
                        subject: 'তথ্য ও যোগাযোগ প্রযুক্তি',
                        classGroup: 'একাদশ শ্রেণি',
                        deadline: '২০২৬-১২-৩১',
                        driveUrl: 'https://drive.google.com',
                        status: 'চলমান (Active)'
                      })}
                      className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-semibold flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>নতুন অ্যাসাইনমেন্ট যোগ</span>
                    </button>
                  </div>

                  {editingAssignment && (
                    <div className="bg-white p-4 rounded-lg border-2 border-emerald-700 shadow-md space-y-3">
                      <h4 className="font-bold text-emerald-950">অ্যাসাইনমেন্টের তথ্য এন্ট্রি</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-gray-700 font-semibold mb-1">অ্যাসাইনমেন্টের শিরোনাম *</label>
                          <input
                            type="text"
                            required
                            value={editingAssignment.title}
                            onChange={(e) => setEditingAssignment({ ...editingAssignment, title: e.target.value })}
                            placeholder="যেমন: অ্যাসাইনমেন্ট ০১ - ডেটাবেস ডিজাইন ও সাধারণ ধারণা"
                            className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">বিষয় *</label>
                          <input
                            type="text"
                            required
                            value={editingAssignment.subject}
                            onChange={(e) => setEditingAssignment({ ...editingAssignment, subject: e.target.value })}
                            placeholder="যেমন: আইসিটি (২৭৫)"
                            className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">শ্রেণি *</label>
                          <input
                            type="text"
                            required
                            value={editingAssignment.classGroup}
                            onChange={(e) => setEditingAssignment({ ...editingAssignment, classGroup: e.target.value })}
                            placeholder="যেমন: একাদশ শ্রেণি"
                            className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">জমাদানের শেষ তারিখ *</label>
                          <input
                            type="date"
                            required
                            value={editingAssignment.deadline}
                            onChange={(e) => setEditingAssignment({ ...editingAssignment, deadline: e.target.value })}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">স্ট্যাটাস</label>
                          <select
                            value={editingAssignment.status}
                            onChange={(e) => setEditingAssignment({ ...editingAssignment, status: e.target.value })}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-700 outline-none bg-white"
                          >
                            <option value="চলমান (Active)">চলমান (Active)</option>
                            <option value="আসন্ন (Upcoming)">আসন্ন (Upcoming)</option>
                            <option value="সম্পন্ন (Closed)">সম্পন্ন (Closed)</option>
                          </select>
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-gray-700 font-semibold mb-1">গুগল ড্রাইভ লিংক (Drive Submission/Question PDF)</label>
                          <input
                            type="url"
                            value={editingAssignment.driveUrl}
                            onChange={(e) => setEditingAssignment({ ...editingAssignment, driveUrl: e.target.value })}
                            placeholder="https://drive.google.com/..."
                            className="w-full p-2 border border-gray-300 rounded font-mono focus:ring-1 focus:ring-emerald-700 outline-none"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-2 border-t border-gray-200">
                        <button
                          type="button"
                          onClick={() => setEditingAssignment(null)}
                          className="px-3 py-1.5 border border-gray-300 rounded hover:bg-gray-50"
                        >
                          বাতিল
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!editingAssignment.title.trim()) {
                              showStatus('অ্যাসাইনমেন্টের শিরোনাম দিন', 'error');
                              return;
                            }
                            setAllAssignments(prev => {
                              const idx = prev.findIndex(a => a.id === editingAssignment.id);
                              if (idx >= 0) {
                                const copy = [...prev];
                                copy[idx] = editingAssignment;
                                return copy;
                              }
                              return [editingAssignment, ...prev];
                            });
                            await saveStudentAssignment(editingAssignment);
                            onRefreshData();
                            setEditingAssignment(null);
                            showStatus('অ্যাসাইনমেন্ট সংরক্ষিত হয়েছে!');
                          }}
                          className="px-4 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-bold shadow-xs cursor-pointer"
                        >
                          সংরক্ষণ করুন
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    {allAssignments.map((asg) => (
                      <div key={asg.id} className="p-3 bg-white rounded border border-gray-200 flex justify-between items-center shadow-2xs">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-gray-900 text-sm">{asg.title}</h4>
                            <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-amber-100 text-amber-900">
                              {asg.status}
                            </span>
                          </div>
                          <p className="text-gray-500 text-xs">বিষয়: {asg.subject} • শ্রেণি: {asg.classGroup} • শেষ সময়: {asg.deadline}</p>
                          {asg.driveUrl && (
                            <a href={asg.driveUrl} target="_blank" rel="noreferrer" className="text-emerald-700 underline text-xs font-mono inline-flex items-center gap-1 mt-0.5">
                              <span>ড্রাইভ ড্রপবক্স / প্রশ্নপত্র</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingAssignment(asg)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            title="এডিট করুন"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              requestConfirmation(
                                'অ্যাসাইনমেন্ট মুছবেন?',
                                `"${asg.title}" অ্যাসাইনমেন্টটি মুছে ফেলতে চান?`,
                                async () => {
                                  setAllAssignments(prev => prev.filter(a => a.id !== asg.id));
                                  await deleteStudentAssignment(asg.id);
                                  onRefreshData();
                                  showStatus('অ্যাসাইনমেন্ট সফলভাবে মুছে ফেলা হয়েছে!');
                                },
                                'হ্যাঁ, মুছে ফেলুন'
                              );
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: SLIDER CMS (5 SECONDS) ================= */}
          {activeTab === 'slider' && (
            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-200">
                <div>
                  <h3 className="font-bold text-gray-800 text-sm">হেডার স্লাইডার ব্যানার</h3>
                  <p className="text-gray-500 text-xs">প্রতি ৫ সেকেন্ড পর পর ফ্রন্টএন্ডে স্বয়ংক্রিয়ভাবে পরিবর্তিত হবে।</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingSlider({
                    id: `slide-${Date.now()}`,
                    title: 'নতুন স্লাইডার শিরোনাম',
                    subtitle: 'স্লাইডারের বিবরণ',
                    bgImage: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80',
                    order: sliders.length + 1
                  })}
                  className="px-3 py-1.5 bg-emerald-800 text-white rounded font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>নতুন স্লাইড যোগ</span>
                </button>
              </div>

              {editingSlider && (
                <div className="bg-white p-4 rounded-lg border-2 border-emerald-700 space-y-3">
                  <h4 className="font-bold text-emerald-950">স্লাইডারের তথ্য সম্পাদনা</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">স্লাইডারের শিরোনাম *</label>
                      <input
                        type="text"
                        value={editingSlider.title}
                        onChange={(e) => setEditingSlider({ ...editingSlider, title: e.target.value })}
                        className="w-full p-2 border rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">উপ-শিরোনাম বা স্লোগান</label>
                      <input
                        type="text"
                        value={editingSlider.subtitle}
                        onChange={(e) => setEditingSlider({ ...editingSlider, subtitle: e.target.value })}
                        className="w-full p-2 border rounded"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-gray-700 font-semibold mb-1">ছবির URL (Background Image)</label>
                      <input
                        type="url"
                        value={editingSlider.bgImage}
                        onChange={(e) => setEditingSlider({ ...editingSlider, bgImage: e.target.value })}
                        className="w-full p-2 border rounded font-mono"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2 border-t">
                    <button type="button" onClick={() => setEditingSlider(null)} className="px-3 py-1.5 border rounded">বাতিল</button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!editingSlider.title) return;
                        setAllSliders(prev => {
                          const exists = prev.some(s => s.id === editingSlider.id);
                          return exists ? prev.map(s => s.id === editingSlider.id ? editingSlider : s) : [editingSlider, ...prev];
                        });
                        await saveSlider(editingSlider);
                        onRefreshData();
                        setEditingSlider(null);
                        showStatus('স্লাইডার সংরক্ষিত!');
                      }}
                      className="px-4 py-1.5 bg-emerald-800 text-white rounded font-bold"
                    >
                      সংরক্ষণ
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {allSliders.map((sl) => (
                  <div key={sl.id} className="bg-white border rounded overflow-hidden shadow-2xs flex flex-col justify-between">
                    <div className="h-32 relative">
                      <img src={sl.bgImage} alt={sl.title} className="w-full h-full object-cover" />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/60 text-white font-mono text-[10px]">ক্রম: {sl.order}</span>
                    </div>
                    <div className="p-3">
                      <h4 className="font-bold text-gray-900 text-xs">{sl.title}</h4>
                      <p className="text-gray-500 text-[11px] truncate mt-0.5">{sl.subtitle}</p>
                    </div>
                    <div className="p-2 border-t bg-gray-50 flex justify-end space-x-1">
                      <button
                        type="button"
                        onClick={() => setEditingSlider({ ...sl })}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="এডিট করুন"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          requestConfirmation(
                            'স্লাইডার ব্যানার মুছবেন?',
                            `আপনি কি নিশ্চিত যে "${sl.title}" ব্যানারটি মুছে ফেলতে চান?`,
                            async () => {
                              setAllSliders(prev => prev.filter(s => s.id !== sl.id));
                              await deleteSlider(sl.id);
                              onRefreshData();
                              showStatus('স্লাইডার সফলভাবে মুছে ফেলা হয়েছে!');
                            },
                            'হ্যাঁ, মুছুন'
                          );
                        }}
                        className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 4: TEACHERS & DUPLICATE ROW ================= */}
          {activeTab === 'leadership' && (
            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center bg-white p-3 rounded-lg border">
                <div>
                  <h3 className="font-bold text-gray-800 text-sm">শিক্ষক, কর্মকর্তা ও পরিচালনা পর্ষদ</h3>
                  <p className="text-gray-500 text-xs">১-ক্লিকে "ডুপ্লিকেট রো" করে দ্রুত নতুন শিক্ষক প্রোফাইল তৈরি করুন।</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingPerson({
                    id: `gov-${Date.now()}`,
                    role: 'faculty',
                    personType: 'teacher',
                    nameBn: 'নতুন শিক্ষকের নাম',
                    nameEn: 'Teacher Name',
                    designation: 'প্রভাষক',
                    photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80',
                    phone: '০১৭১৭-০০০০০০',
                    order: governingPersons.length + 1
                  })}
                  className="px-3 py-1.5 bg-emerald-800 text-white rounded font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>নতুন শিক্ষক যোগ</span>
                </button>
              </div>

              {editingPerson && (
                <div className="bg-white p-4 rounded-lg border-2 border-emerald-700 space-y-3">
                  <h4 className="font-bold text-emerald-950">শিক্ষক ও কর্মকর্তা প্রোফাইল এন্ট্রি</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">নাম (বাংলায়) *</label>
                      <input
                        type="text"
                        value={editingPerson.nameBn}
                        onChange={(e) => setEditingPerson({ ...editingPerson, nameBn: e.target.value })}
                        className="w-full p-2 border rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">পদবি (Designation) *</label>
                      <input
                        type="text"
                        value={editingPerson.designation}
                        onChange={(e) => setEditingPerson({ ...editingPerson, designation: e.target.value })}
                        className="w-full p-2 border rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">মোবাইল নম্বর</label>
                      <input
                        type="text"
                        value={editingPerson.phone || ''}
                        onChange={(e) => setEditingPerson({ ...editingPerson, phone: e.target.value })}
                        className="w-full p-2 border rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">ছবির URL</label>
                      <input
                        type="url"
                        value={editingPerson.photoUrl}
                        onChange={(e) => setEditingPerson({ ...editingPerson, photoUrl: e.target.value })}
                        className="w-full p-2 border rounded font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">ধরন (শিক্ষক / কর্মচারী / নেতৃত্ব)</label>
                      <select
                        value={editingPerson.personType || 'teacher'}
                        onChange={(e) => setEditingPerson({ ...editingPerson, personType: e.target.value as GoverningPerson['personType'] })}
                        className="w-full p-2 border rounded bg-white"
                      >
                        <option value="teacher">শিক্ষক</option>
                        <option value="staff">কর্মচারী</option>
                        <option value="leadership">নেতৃত্ব (সভাপতি / অধ্যক্ষ)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">পদ / রোল</label>
                      <select
                        value={editingPerson.role}
                        onChange={(e) => setEditingPerson({ ...editingPerson, role: e.target.value as GoverningPerson['role'] })}
                        className="w-full p-2 border rounded bg-white"
                      >
                        <option value="faculty">শিক্ষক (Faculty)</option>
                        <option value="staff">কর্মচারী (Staff)</option>
                        <option value="principal">অধ্যক্ষ</option>
                        <option value="president">সভাপতি</option>
                        <option value="it_consultant">আইটি কনসালট্যান্ট</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2 border-t">
                    <button type="button" onClick={() => setEditingPerson(null)} className="px-3 py-1.5 border rounded">বাতিল</button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!editingPerson.nameBn) return;
                        setAllTeachers(prev => {
                          const exists = prev.some(t => t.id === editingPerson.id);
                          return exists ? prev.map(t => t.id === editingPerson.id ? editingPerson : t) : [editingPerson, ...prev];
                        });
                        await saveGoverningPerson(editingPerson);
                        onRefreshData();
                        setEditingPerson(null);
                        showStatus('শিক্ষক প্রোফাইল সংরক্ষিত!');
                      }}
                      className="px-4 py-1.5 bg-emerald-800 text-white rounded font-bold"
                    >
                      সংরক্ষণ
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {allTeachers.map((p) => (
                  <div key={p.id} className="bg-white border rounded p-3 flex flex-col justify-between shadow-2xs">
                    <div className="flex items-center space-x-3">
                      <img src={p.photoUrl} alt={p.nameBn} className="w-12 h-14 object-cover rounded border" />
                      <div>
                        <h4 className="font-bold text-gray-900 text-xs">{p.nameBn}</h4>
                        <p className="text-emerald-800 text-[11px] font-medium">{p.designation}</p>
                        <p className="text-gray-500 text-[10px]">
                          {p.personType === 'staff' ? 'কর্মচারী' : p.personType === 'leadership' ? 'নেতৃত্ব' : 'শিক্ষক'}
                        </p>
                        {p.phone && <p className="text-gray-500 text-[10px]">{p.phone}</p>}
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t pt-2 mt-3 text-xs">
                      <button
                        type="button"
                        onClick={() => handleDuplicateTeacher(p)}
                        className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded text-[11px] font-semibold flex items-center gap-1"
                        title="এক ক্লিকে ডুপ্লিকেট করুন"
                      >
                        <Copy className="w-3 h-3" />
                        <span>ডুপ্লিকেট / কপি</span>
                      </button>
                      <div className="flex space-x-1">
                        <button
                          type="button"
                          onClick={() => setEditingPerson({ ...p })}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                          title="এডিট করুন"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            requestConfirmation(
                              'শিক্ষক/কর্মকর্তা মুছবেন?',
                              `আপনি কি নিশ্চিত যে "${p.nameBn}" এর তথ্য মুছে ফেলতে চান?`,
                              async () => {
                                setAllTeachers(prev => prev.filter(t => t.id !== p.id));
                                await deleteGoverningPersonById(p.id);
                                onRefreshData();
                                showStatus('শিক্ষক/কর্মকর্তার তথ্য সফলভাবে মুছে ফেলা হয়েছে!');
                              },
                              'হ্যাঁ, মুছুন'
                            );
                          }}
                          className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 5: SIDEBAR WIDGETS CUSTOMIZATION ================= */}
          {activeTab === 'sidebar' && (
            <div className="space-y-4 text-xs">
              <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">ডান সাইডবার উইজেট কাস্টমাইজেশন</h3>
                    <p className="text-gray-500 text-xs">সাইডবারে কোন কোন কার্ড প্রদর্শিত হবে এবং হটলাইন/ব্যানার তথ্য নিয়ন্ত্রণ করুন।</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveSidebarWidgets}
                    className="px-4 py-1.5 bg-emerald-800 text-white rounded font-bold flex items-center gap-1 shadow-xs"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>সাইডবার সেটিংস সংরক্ষণ</span>
                  </button>
                </div>

                {/* Visibility Toggles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 p-3 rounded">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentWidgets.showNationalFlag}
                      onChange={(e) => setCurrentWidgets({ ...currentWidgets, showNationalFlag: e.target.checked })}
                      className="rounded text-emerald-800"
                    />
                    <span className="font-semibold text-gray-800">জাতীয় পতাকা কার্ড</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentWidgets.showPresident}
                      onChange={(e) => setCurrentWidgets({ ...currentWidgets, showPresident: e.target.checked })}
                      className="rounded text-emerald-800"
                    />
                    <span className="font-semibold text-gray-800">সভাপতি বাণী কার্ড</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentWidgets.showPrincipal}
                      onChange={(e) => setCurrentWidgets({ ...currentWidgets, showPrincipal: e.target.checked })}
                      className="rounded text-emerald-800"
                    />
                    <span className="font-semibold text-gray-800">অধ্যক্ষ বাণী কার্ড</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentWidgets.showItConsultant}
                      onChange={(e) => setCurrentWidgets({ ...currentWidgets, showItConsultant: e.target.checked })}
                      className="rounded text-emerald-800"
                    />
                    <span className="font-semibold text-gray-800">আইটি কনসালট্যান্ট</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentWidgets.showCalendar}
                      onChange={(e) => setCurrentWidgets({ ...currentWidgets, showCalendar: e.target.checked })}
                      className="rounded text-emerald-800"
                    />
                    <span className="font-semibold text-gray-800">ক্যালেন্ডার</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentWidgets.showLinks}
                      onChange={(e) => setCurrentWidgets({ ...currentWidgets, showLinks: e.target.checked })}
                      className="rounded text-emerald-800"
                    />
                    <span className="font-semibold text-gray-800">গুরুত্বপূর্ণ লিংক</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentWidgets.showHotlines}
                      onChange={(e) => setCurrentWidgets({ ...currentWidgets, showHotlines: e.target.checked })}
                      className="rounded text-emerald-800"
                    />
                    <span className="font-semibold text-gray-800">জরুরি হটলাইনসমূহ</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentWidgets.showBanners}
                      onChange={(e) => setCurrentWidgets({ ...currentWidgets, showBanners: e.target.checked })}
                      className="rounded text-emerald-800"
                    />
                    <span className="font-semibold text-gray-800">সচেতনতামূলক ব্যানার</span>
                  </label>
                </div>

                {/* Custom Sidebar Widgets CMS Section */}
                <div className="space-y-3 pt-3 border-t">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                        <Layout className="w-4 h-4 text-emerald-700" />
                        <span>কাস্টম সাইডবার উইজেটসমূহ (Custom Sidebar Widgets)</span>
                      </h4>
                      <p className="text-gray-500 text-[11px]">
                        সাইডবারে নতুন যেকোনো নোটিশ বক্স, টেক্সট, ফটো ব্যানার, বা লিংক উইজেট যোগ ও কাস্টমাইজ করুন।
                      </p>
                    </div>

                    {!isAddingCustomWidget && !editingCustomWidget && (
                      <button
                        type="button"
                        onClick={handleStartAddCustomWidget}
                        className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto cursor-pointer shadow-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>নতুন উইজেট যোগ করুন</span>
                      </button>
                    )}
                  </div>

                  {/* Add / Edit Custom Widget Form */}
                  {(isAddingCustomWidget || editingCustomWidget) && editingCustomWidget && (
                    <div className="p-4 bg-emerald-50/40 border-2 border-emerald-300 rounded-lg space-y-3">
                      <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
                        <span className="font-bold text-emerald-900 text-xs">
                          {isAddingCustomWidget ? 'নতুন কাস্টম উইজেট তৈরি' : 'কাস্টম উইজেট এডিট করুন'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCustomWidget(null);
                            setIsAddingCustomWidget(false);
                          }}
                          className="text-gray-500 hover:text-gray-800 p-0.5 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">উইজেটের শিরোনাম *</label>
                          <input
                            type="text"
                            required
                            value={editingCustomWidget.title}
                            onChange={(e) => setEditingCustomWidget({ ...editingCustomWidget, title: e.target.value })}
                            placeholder="যেমন: ডিজিটাল লাইব্রেরি কর্নার"
                            className="w-full p-2 border border-gray-300 rounded bg-white font-medium"
                          />
                        </div>

                        <div>
                          <label className="block text-gray-700 font-semibold mb-1">উইজেটের ধরন (Widget Type)</label>
                          <select
                            value={editingCustomWidget.type}
                            onChange={(e) => setEditingCustomWidget({ ...editingCustomWidget, type: e.target.value as CustomSidebarWidget['type'] })}
                            className="w-full p-2 border border-gray-300 rounded bg-white font-medium"
                          >
                            <option value="custom_text">কাস্টম টেক্সট ও বিবরণ (Text)</option>
                            <option value="notice_box">হাইলাইট নোটিশ বক্স (Notice Box)</option>
                            <option value="image">ছবি ব্যানার ও লিংক (Image Banner)</option>
                            <option value="link_list">লিংক তালিকা (Link List)</option>
                            <option value="custom_html">কাস্টম এইচটিএমএল (HTML)</option>
                          </select>
                        </div>

                        {/* Content for text, notice, html */}
                        {(editingCustomWidget.type === 'custom_text' || editingCustomWidget.type === 'notice_box' || editingCustomWidget.type === 'custom_html') && (
                          <div className="sm:col-span-2">
                            <label className="block text-gray-700 font-semibold mb-1">
                              {editingCustomWidget.type === 'notice_box' ? 'নোটিশের মূল বক্তব্য' : 'কনটেন্ট বা বিবরণ'}
                            </label>
                            <textarea
                              rows={3}
                              value={editingCustomWidget.content || ''}
                              onChange={(e) => setEditingCustomWidget({ ...editingCustomWidget, content: e.target.value })}
                              placeholder="উইজেটের টেক্সট এখানে লিখুন..."
                              className="w-full p-2 border border-gray-300 rounded bg-white text-xs"
                            />
                          </div>
                        )}

                        {/* Image fields */}
                        {editingCustomWidget.type === 'image' && (
                          <>
                            <div className="sm:col-span-2">
                              <label className="block text-gray-700 font-semibold mb-1">ছবির URL (Direct Image Link)</label>
                              <input
                                type="url"
                                value={editingCustomWidget.imageUrl || ''}
                                onChange={(e) => setEditingCustomWidget({ ...editingCustomWidget, imageUrl: e.target.value })}
                                placeholder="https://example.com/banner.jpg"
                                className="w-full p-2 border border-gray-300 rounded bg-white font-mono text-[11px]"
                              />
                              {editingCustomWidget.imageUrl && (
                                <div className="mt-2 p-2 bg-white rounded border border-gray-200 inline-block">
                                  <span className="text-[10px] text-gray-400 block mb-1">লাইভ প্রিভিউ:</span>
                                  <img 
                                    src={editingCustomWidget.imageUrl} 
                                    alt="Preview" 
                                    className="max-h-24 w-auto rounded object-cover border"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=400';
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-gray-700 font-semibold mb-1">ক্যাপশন বা সংক্ষিপ্ত টেক্সট (ঐচ্ছিক)</label>
                              <input
                                type="text"
                                value={editingCustomWidget.content || ''}
                                onChange={(e) => setEditingCustomWidget({ ...editingCustomWidget, content: e.target.value })}
                                placeholder="ছবির নিচে প্রদর্শনের জন্য..."
                                className="w-full p-2 border border-gray-300 rounded bg-white"
                              />
                            </div>
                          </>
                        )}

                        {/* Link URL for notice_box or image or custom_text */}
                        {(editingCustomWidget.type === 'image' || editingCustomWidget.type === 'notice_box' || editingCustomWidget.type === 'custom_text') && (
                          <div className="sm:col-span-2">
                            <label className="block text-gray-700 font-semibold mb-1">ক্লিকযোগ্য লিংক URL (ঐচ্ছিক)</label>
                            <input
                              type="text"
                              value={editingCustomWidget.linkUrl || ''}
                              onChange={(e) => setEditingCustomWidget({ ...editingCustomWidget, linkUrl: e.target.value })}
                              placeholder="যেমন: /page/e-library অথবা https://..."
                              className="w-full p-2 border border-gray-300 rounded bg-white font-mono text-[11px]"
                            />
                          </div>
                        )}

                        {/* Link list manager */}
                        {editingCustomWidget.type === 'link_list' && (
                          <div className="sm:col-span-2 space-y-2">
                            <label className="block text-gray-700 font-semibold">লিংকসমূহের তালিকা (Links List)</label>
                            <div className="space-y-1.5">
                              {(editingCustomWidget.links || []).map((link, lIdx) => (
                                <div key={lIdx} className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={link.label}
                                    onChange={(e) => {
                                      const updatedLinks = [...(editingCustomWidget.links || [])];
                                      updatedLinks[lIdx].label = e.target.value;
                                      setEditingCustomWidget({ ...editingCustomWidget, links: updatedLinks });
                                    }}
                                    placeholder="লিংকের শিরোনাম"
                                    className="p-1.5 border rounded flex-1 bg-white text-xs"
                                  />
                                  <input
                                    type="text"
                                    value={link.url}
                                    onChange={(e) => {
                                      const updatedLinks = [...(editingCustomWidget.links || [])];
                                      updatedLinks[lIdx].url = e.target.value;
                                      setEditingCustomWidget({ ...editingCustomWidget, links: updatedLinks });
                                    }}
                                    placeholder="https://... অথবা /page/..."
                                    className="p-1.5 border rounded flex-1 bg-white font-mono text-[11px]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updatedLinks = (editingCustomWidget.links || []).filter((_, idx) => idx !== lIdx);
                                      setEditingCustomWidget({ ...editingCustomWidget, links: updatedLinks });
                                    }}
                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                              <button
                                type="button"
                                onClick={() => {
                                  const currentLinks = editingCustomWidget.links || [];
                                  setEditingCustomWidget({
                                    ...editingCustomWidget,
                                    links: [...currentLinks, { label: 'নতুন লিংক', url: '#' }]
                                  });
                                }}
                                className="px-2.5 py-1 bg-white border border-gray-300 rounded hover:bg-gray-50 text-[11px] font-semibold text-emerald-800 flex items-center gap-1 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>আরও লিংক যোগ করুন</span>
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center space-x-2 pt-2">
                          <input
                            type="checkbox"
                            id="customWidgetEnabled"
                            checked={editingCustomWidget.enabled !== false}
                            onChange={(e) => setEditingCustomWidget({ ...editingCustomWidget, enabled: e.target.checked })}
                            className="rounded text-emerald-800"
                          />
                          <label htmlFor="customWidgetEnabled" className="font-semibold text-gray-800 cursor-pointer">
                            উইজেটটি সাইডবারে সক্রিয় রাখুন (Enabled)
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-emerald-200">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCustomWidget(null);
                            setIsAddingCustomWidget(false);
                          }}
                          className="px-3 py-1.5 border border-gray-300 rounded text-gray-700 font-semibold hover:bg-gray-100 cursor-pointer"
                        >
                          বাতিল
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveCustomWidget}
                          className="px-4 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-bold shadow-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>উইজেট সংরক্ষণ করুন</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* List of Custom Widgets */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {(currentWidgets.customWidgets || []).length === 0 ? (
                      <div className="col-span-full p-4 bg-gray-50 border border-dashed rounded text-center text-gray-400">
                        এখনো কোনো কাস্টম উইজেট যোগ করা হয়নি। উপরের &lsquo;নতুন উইজেট যোগ করুন&rsquo; বাটনে ক্লিক করে উইজেট তৈরি করুন।
                      </div>
                    ) : (
                      (currentWidgets.customWidgets || []).map((widget) => (
                        <div
                          key={widget.id}
                          className={`p-3 rounded-lg border transition-all flex flex-col justify-between ${
                            widget.enabled !== false ? 'bg-white border-gray-200 shadow-2xs' : 'bg-gray-50/70 border-gray-200 opacity-60'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between text-[11px] mb-1">
                              <span className="font-bold text-gray-900 text-xs flex items-center gap-1.5">
                                <Layout className="w-3.5 h-3.5 text-emerald-700" />
                                <span>{widget.title}</span>
                              </span>
                              <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200">
                                {widget.type === 'custom_text' ? 'টেক্সট' : widget.type === 'image' ? 'ছবি' : widget.type === 'notice_box' ? 'নোটিশ বক্স' : widget.type === 'link_list' ? 'লিংক লিস্ট' : 'HTML'}
                              </span>
                            </div>

                            {widget.content && (
                              <p className="text-gray-500 text-[11px] line-clamp-2 mt-1">
                                {widget.content}
                              </p>
                            )}

                            {widget.imageUrl && (
                              <img src={widget.imageUrl} alt={widget.title} className="h-14 w-auto rounded border mt-1.5 object-cover" />
                            )}
                          </div>

                          <div className="flex items-center justify-between border-t border-gray-100 pt-2 mt-2">
                            <button
                              type="button"
                              onClick={() => handleToggleCustomWidget(widget.id)}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                                widget.enabled !== false
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-200 text-gray-600'
                              }`}
                            >
                              {widget.enabled !== false ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />}
                              <span>{widget.enabled !== false ? 'সক্রিয়' : 'নিষ্ক্রিয়'}</span>
                            </button>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCustomWidget({ ...widget });
                                  setIsAddingCustomWidget(false);
                                }}
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                                title="এডিট করুন"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCustomWidget(widget.id)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                title="মুছে ফেলুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Awareness Banners Editor Section */}
                <div className="space-y-3 pt-3 border-t">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-gray-800 text-sm">সচেতনতামূলক ব্যানারসমূহ (Awareness Banners)</h4>
                      <p className="text-gray-500 text-[11px]">করোনা, একাদশ ভর্তি ও ডেঙ্গু সচেতনতা ব্যানারের লিংক ও লেখা পরিবর্তন করুন।</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {currentWidgets.banners.map((banner, bIdx) => (
                      <div key={banner.id} className="p-3 border rounded-lg bg-gray-50 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-gray-900 text-xs">{banner.title}</span>
                          <label className="flex items-center gap-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={banner.enabled}
                              onChange={(e) => {
                                const updatedBanners = [...currentWidgets.banners];
                                updatedBanners[bIdx].enabled = e.target.checked;
                                setCurrentWidgets({ ...currentWidgets, banners: updatedBanners });
                              }}
                              className="rounded text-emerald-800"
                            />
                            <span className="text-[10px] text-gray-600">অন</span>
                          </label>
                        </div>
                        <div>
                          <label className="text-[10px] text-gray-500 block">উপ-শিরোনাম:</label>
                          <input
                            type="text"
                            value={banner.subtitle}
                            onChange={(e) => {
                              const updatedBanners = [...currentWidgets.banners];
                              updatedBanners[bIdx].subtitle = e.target.value;
                              setCurrentWidgets({ ...currentWidgets, banners: updatedBanners });
                            }}
                            className="w-full p-1.5 border rounded bg-white text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-gray-500 block">ওয়েব লিংক:</label>
                          <input
                            type="text"
                            value={banner.link}
                            onChange={(e) => {
                              const updatedBanners = [...currentWidgets.banners];
                              updatedBanners[bIdx].link = e.target.value;
                              setCurrentWidgets({ ...currentWidgets, banners: updatedBanners });
                            }}
                            className="w-full p-1.5 border rounded bg-white font-mono text-[11px]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Custom Hotlines Editor (add / edit / delete — save with "সাইডবার সেটিংস সংরক্ষণ") */}
                <div className="space-y-2 pt-3 border-t">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h4 className="font-bold text-gray-800 text-sm">জরুরি হটলাইন নম্বরসমূহ (Emergency Hotlines)</h4>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...(currentWidgets.customHotlines || []), { id: `hotline-${Date.now()}`, title: '', code: '', color: 'bg-emerald-600' }];
                        setCurrentWidgets({ ...currentWidgets, customHotlines: updated });
                      }}
                      className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded text-[11px] font-bold flex items-center gap-1.5 self-start cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>নতুন হটলাইন যোগ করুন</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    নম্বর, শিরোনাম ও রং এখানেই এডিট করুন। তালিকা থেকে সব মুছে ফেললে ওয়েবসাইটে কোনো হটলাইন দেখাবে না। পরিবর্তন কার্যকর করতে "সাইডবার সেটিংস সংরক্ষণ" বাটনে ক্লিক করুন।
                  </p>
                  {(currentWidgets.customHotlines || []).length === 0 ? (
                    <p className="text-gray-400 text-center py-3 text-xs border border-dashed rounded bg-gray-50">
                      কোনো হটলাইন যোগ করা হয়নি। উপরের বাটনে ক্লিক করে নতুন হটলাইন যোগ করুন।
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {(currentWidgets.customHotlines || []).map((hotline, idx) => (
                        <div key={hotline.id || idx} className="p-2.5 border rounded bg-white grid grid-cols-1 sm:grid-cols-[110px_1fr_130px_auto] gap-2 items-center">
                          <div>
                            <label className="text-[10px] text-gray-500 block">নম্বর (কোড)</label>
                            <input
                              type="text"
                              value={hotline.code}
                              onChange={(e) => {
                                const updated = [...(currentWidgets.customHotlines || [])];
                                updated[idx] = { ...updated[idx], code: e.target.value };
                                setCurrentWidgets({ ...currentWidgets, customHotlines: updated });
                              }}
                              placeholder="যেমন: ৯৯৯"
                              className="w-full p-1.5 border rounded bg-white font-mono text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-gray-500 block">শিরোনাম</label>
                            <input
                              type="text"
                              value={hotline.title}
                              onChange={(e) => {
                                const updated = [...(currentWidgets.customHotlines || [])];
                                updated[idx] = { ...updated[idx], title: e.target.value };
                                setCurrentWidgets({ ...currentWidgets, customHotlines: updated });
                              }}
                              placeholder="যেমন: জরুরি সেবা (পুলিশ/অ্যাম্বুলেন্স)"
                              className="w-full p-1.5 border rounded bg-white text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-gray-500 block">রং</label>
                            <div className="flex items-center gap-1.5">
                              <span className={`w-6 h-6 rounded shrink-0 ${hotline.color || 'bg-emerald-600'}`} />
                              <select
                                value={hotline.color || 'bg-emerald-600'}
                                onChange={(e) => {
                                  const updated = [...(currentWidgets.customHotlines || [])];
                                  updated[idx] = { ...updated[idx], color: e.target.value };
                                  setCurrentWidgets({ ...currentWidgets, customHotlines: updated });
                                }}
                                className="flex-1 p-1.5 border rounded bg-white text-xs"
                              >
                                {['bg-red-600', 'bg-green-700', 'bg-emerald-600', 'bg-teal-700', 'bg-blue-600', 'bg-purple-700', 'bg-pink-600', 'bg-amber-600', 'bg-orange-600', 'bg-slate-700'].map((c) => (
                                  <option key={c} value={c}>{c.replace('bg-', '').replace('-', ' ')}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              requestConfirmation(
                                'হটলাইন মুছে ফেলবেন?',
                                `আপনি কি নিশ্চিত যে "${hotline.title || hotline.code || 'এই হটলাইনটি'}" তালিকা থেকে মুছে ফেলতে চান?`,
                                () => {
                                  const updated = (currentWidgets.customHotlines || []).filter((_, i) => i !== idx);
                                  setCurrentWidgets({ ...currentWidgets, customHotlines: updated });
                                  showStatus('হটলাইন মুছে ফেলা হয়েছে! পরিবর্তন কার্যকর করতে "সাইডবার সেটিংস সংরক্ষণ" বাটনে ক্লিক করুন।');
                                },
                                'হ্যাঁ, মুছে ফেলুন'
                              );
                            }}
                            className="p-1.5 border border-red-200 rounded bg-red-50 text-red-600 hover:bg-red-100 justify-self-start sm:justify-self-center cursor-pointer"
                            title="হটলাইন মুছে ফেলুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Calendar & Holidays Editor — red-marked days on the sidebar calendar */}
                <div className="space-y-2 pt-3 border-t">
                  <h4 className="font-bold text-gray-800 text-sm">ক্যালেন্ডার ও ছুটির দিন (Calendar Holidays)</h4>
                  <p className="text-[11px] text-gray-500">
                    শুক্রবার ও শনিবার সাপ্তাহিক ছুটি হিসেবে ক্যালেন্ডারে এমনিতেই লাল থাকে। এখানে যেকোনো ছুটির দিন বা প্রতিষ্ঠান বন্ধের দিন যোগ করুন — সেটিও ক্যালেন্ডারে লাল হবে, আর দিনটিতে ক্লিক/হোভার করলে ছুটির উপলক্ষ দেখা যাবে।
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-[150px_1fr_auto] gap-2 items-end bg-white p-2.5 border rounded">
                    <div>
                      <label className="text-[10px] text-gray-500 block">ছুটির তারিখ</label>
                      <input
                        type="date"
                        value={newHolidayDate}
                        onChange={(e) => setNewHolidayDate(e.target.value)}
                        className="w-full p-1.5 border rounded bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-500 block">ছুটির উপলক্ষ</label>
                      <input
                        type="text"
                        value={newHolidayOccasion}
                        onChange={(e) => setNewHolidayOccasion(e.target.value)}
                        placeholder="যেমন: বিজয় দিবস"
                        className="w-full p-1.5 border rounded bg-white text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!newHolidayDate) {
                          showStatus('ছুটির তারিখ দিন', 'error');
                          return;
                        }
                        if (!newHolidayOccasion.trim()) {
                          showStatus('ছুটির উপলক্ষ লিখুন', 'error');
                          return;
                        }
                        const existing = currentWidgets.holidays || [];
                        if (existing.some(h => h.date === newHolidayDate)) {
                          showStatus('এই তারিখে ইতিমধ্যে একটি ছুটি যোগ করা আছে', 'error');
                          return;
                        }
                        const updated = [...existing, { date: newHolidayDate, occasion: newHolidayOccasion.trim() }]
                          .sort((a, b) => a.date.localeCompare(b.date));
                        setCurrentWidgets({ ...currentWidgets, holidays: updated });
                        setNewHolidayDate('');
                        setNewHolidayOccasion('');
                        showStatus('ছুটির দিন যোগ করা হয়েছে! পরিবর্তন কার্যকর করতে "সাইডবার সেটিংস সংরক্ষণ" বাটনে ক্লিক করুন।');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>ছুটি যোগ করুন</span>
                    </button>
                  </div>
                  {(currentWidgets.holidays || []).length === 0 ? (
                    <p className="text-gray-400 text-center py-3 text-xs border border-dashed rounded bg-gray-50">
                      কোনো ছুটির দিন যোগ করা হয়নি।
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {(currentWidgets.holidays || []).map((holiday, idx) => (
                        <div key={`${holiday.date}-${idx}`} className="p-2 border rounded bg-white flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-red-600 text-white font-mono font-bold text-[10px]">
                              {holiday.date}
                            </span>
                            <span className="font-medium text-gray-800 text-xs">{holiday.occasion}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              requestConfirmation(
                                'ছুটির দিন মুছে ফেলবেন?',
                                `আপনি কি নিশ্চিত যে "${holiday.occasion}" (${holiday.date}) তালিকা থেকে মুছে ফেলতে চান?`,
                                () => {
                                  const updated = (currentWidgets.holidays || []).filter((_, i) => i !== idx);
                                  setCurrentWidgets({ ...currentWidgets, holidays: updated });
                                  showStatus('ছুটির দিন মুছে ফেলা হয়েছে! পরিবর্তন কার্যকর করতে "সাইডবার সেটিংস সংরক্ষণ" বাটনে ক্লিক করুন।');
                                },
                                'হ্যাঁ, মুছে ফেলুন'
                              );
                            }}
                            className="p-1.5 border border-red-200 rounded bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                            title="ছুটির দিন মুছে ফেলুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 6: MENU ORDERING & SERIAL CONTROL ================= */}
          {activeTab === 'menu_order' && isSuperAdmin && (
            <div className="space-y-5 text-xs">
              {/* Frontend Menu Serial Control */}
              <div className="bg-white p-4 rounded-lg border space-y-3">
                <div className="border-b pb-2">
                  <h3 className="font-bold text-gray-900 text-sm">ওয়েবসাইটের মূল মেনু ক্রম ও সিরিয়াল নিয়ন্ত্রণ</h3>
                  <p className="text-gray-500 text-xs">সুপার অ্যাডমিন হিসেবে আপনি ফ্রন্টএন্ড নেভিগেশন বারের কোন মেনু আগে থাকবে বা পরে থাকবে তা নির্ধারণ করতে পারবেন।</p>
                </div>

                <div className="space-y-1.5">
                  {currentNavItems.map((item, idx) => (
                    <div key={item.id} className="p-2.5 bg-gray-50 rounded border border-gray-200">
                      {editingNavId === item.id ? (
                        <div className="space-y-2">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] text-gray-500 block">মেনুর নাম (বাংলা)</label>
                              <input
                                type="text"
                                value={navEditBn}
                                onChange={(e) => setNavEditBn(e.target.value)}
                                className="w-full p-1.5 border rounded bg-white text-xs font-bold"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-gray-500 block">মেনুর নাম (English)</label>
                              <input
                                type="text"
                                value={navEditEn}
                                onChange={(e) => setNavEditEn(e.target.value)}
                                className="w-full p-1.5 border rounded bg-white text-xs"
                              />
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveNavRename(item.id)}
                              className="px-3 py-1.5 bg-emerald-800 text-white rounded text-[11px] font-bold hover:bg-emerald-900 cursor-pointer"
                            >
                              সংরক্ষণ করুন
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNavId(null)}
                              className="px-3 py-1.5 bg-white border rounded text-[11px] font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
                            >
                              বাতিল
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className="w-6 h-6 rounded-full bg-emerald-900 text-white font-mono font-bold flex items-center justify-center text-xs">
                              {item.order}
                            </span>
                            <div>
                              <span className="font-bold text-gray-900 text-xs">{item.labelBn}</span>
                              <span className="text-gray-500 text-[11px] ml-1">({item.labelEn})</span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingNavId(item.id);
                                setNavEditBn(item.labelBn);
                                setNavEditEn(item.labelEn || '');
                              }}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="মেনুর নাম পরিবর্তন করুন"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleNavItem(item.id)}
                              className={`px-2 py-1 rounded text-[10px] font-semibold ${
                                item.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                              }`}
                            >
                              {item.enabled ? 'সক্রিয়' : 'লুকানো'}
                            </button>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveNavItem(idx, 'up')}
                              className="p-1 border rounded bg-white hover:bg-gray-100 disabled:opacity-40"
                              title="উপরে নিন (Move Up)"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === currentNavItems.length - 1}
                              onClick={() => handleMoveNavItem(idx, 'down')}
                              className="p-1 border rounded bg-white hover:bg-gray-100 disabled:opacity-40"
                              title="নিচে নিন (Move Down)"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Admin Tabs Serial Control */}
              <div className="bg-white p-4 rounded-lg border space-y-3">
                <div className="border-b pb-2">
                  <h3 className="font-bold text-gray-900 text-sm">অ্যাডমিন ড্যাশবোর্ডের মেনু/ট্যাব ক্রম নিয়ন্ত্রণ</h3>
                  <p className="text-gray-500 text-xs">ড্যাশবোর্ডের ভেতরে কোন মেনুটি কত নম্বরে আগে বা পরে প্রদর্শিত হবে তা সাজান।</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {currentAdminTabs.map((tab, idx) => (
                    <div key={tab.id} className="p-2 bg-gray-50 rounded border">
                      {editingTabId === tab.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={tabEditLabel}
                            onChange={(e) => setTabEditLabel(e.target.value)}
                            className="w-full p-1.5 border rounded bg-white text-xs font-bold"
                            placeholder="ট্যাবের নাম"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveTabRename(tab.id)}
                              className="px-3 py-1 bg-emerald-800 text-white rounded text-[11px] font-bold hover:bg-emerald-900 cursor-pointer"
                            >
                              সংরক্ষণ করুন
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingTabId(null)}
                              className="px-3 py-1 bg-white border rounded text-[11px] font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
                            >
                              বাতিল
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-800 text-xs">{idx + 1}. {tab.label}</span>
                          <div className="flex space-x-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTabId(tab.id);
                                setTabEditLabel(tab.label);
                              }}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="ট্যাবের নাম পরিবর্তন করুন"
                            >
                              <Edit className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveAdminTab(idx, 'up')}
                              className="p-1 border rounded bg-white disabled:opacity-30"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === currentAdminTabs.length - 1}
                              onClick={() => handleMoveAdminTab(idx, 'down')}
                              className="p-1 border rounded bg-white disabled:opacity-30"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 7: GALLERY CMS ================= */}
          {activeTab === 'gallery' && (
            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center bg-white p-3 rounded-lg border">
                <span className="font-bold text-gray-800 text-sm">ছবি ও ভিডিও গ্যালারি ({allPhotos.length})</span>
                <button
                  type="button"
                  onClick={() => setEditingPhoto({
                    id: `photo-${Date.now()}`,
                    title: '',
                    category: 'ক্যাম্পাস',
                    imageUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80',
                    date: new Date().toISOString().slice(0, 10)
                  })}
                  className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>নতুন ছবি যোগ</span>
                </button>
              </div>

              {editingPhoto && (
                <div className="bg-white p-4 rounded-lg border-2 border-emerald-700 space-y-3">
                  <h4 className="font-bold text-emerald-950 text-sm">গ্যালারির ছবি সম্পাদনা</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">ছবির শিরোনাম / ক্যাপশন *</label>
                      <input
                        type="text"
                        value={editingPhoto.title}
                        onChange={(e) => setEditingPhoto({ ...editingPhoto, title: e.target.value })}
                        placeholder="যেমন: বার্ষিক ক্রীড়া প্রতিযোগিতা"
                        className="w-full p-2 border rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">ক্যাটাগরি</label>
                      <select
                        value={editingPhoto.category}
                        onChange={(e) => setEditingPhoto({ ...editingPhoto, category: e.target.value })}
                        className="w-full p-2 border rounded"
                      >
                        <option value="ক্যাম্পাস">ক্যাম্পাস</option>
                        <option value="অনুষ্ঠান">অনুষ্ঠান</option>
                        <option value="ক্রীড়া ও সংস্কৃতি">ক্রীড়া ও সংস্কৃতি</option>
                        <option value="ল্যাব ও ক্লাসরুম">ল্যাব ও ক্লাসরুম</option>
                        <option value="ঐতিহাসিক">ঐতিহাসিক</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-gray-700 font-semibold mb-1">ছবির URL (Direct Image URL) *</label>
                      <input
                        type="url"
                        value={editingPhoto.imageUrl}
                        onChange={(e) => setEditingPhoto({ ...editingPhoto, imageUrl: e.target.value })}
                        placeholder="https://..."
                        className="w-full p-2 border rounded font-mono"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2 border-t">
                    <button type="button" onClick={() => setEditingPhoto(null)} className="px-3 py-1.5 border rounded cursor-pointer">বাতিল</button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!editingPhoto.title || !editingPhoto.imageUrl) {
                          showStatus('ছবির শিরোনাম ও URL পূরণ করুন', 'error');
                          return;
                        }
                        setAllPhotos(prev => {
                          const exists = prev.some(p => p.id === editingPhoto.id);
                          return exists ? prev.map(p => p.id === editingPhoto.id ? editingPhoto : p) : [editingPhoto, ...prev];
                        });
                        await saveGalleryPhoto(editingPhoto);
                        onRefreshData();
                        setEditingPhoto(null);
                        showStatus('গ্যালারির ছবি সংরক্ষিত হয়েছে!');
                      }}
                      className="px-4 py-1.5 bg-emerald-800 text-white rounded font-bold cursor-pointer"
                    >
                      সংরক্ষণ
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {allPhotos.map((p) => (
                  <div key={p.id} className="bg-white border rounded overflow-hidden shadow-2xs flex flex-col justify-between">
                    <img src={p.imageUrl} alt={p.title} className="w-full h-28 object-cover" />
                    <div className="p-2">
                      <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-100 text-emerald-800 font-bold">{p.category}</span>
                      <h5 className="font-bold text-gray-900 text-xs mt-1 truncate">{p.title}</h5>
                    </div>
                    <div className="p-1.5 bg-gray-50 border-t flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingPhoto({ ...p })}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="এডিট করুন"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          requestConfirmation(
                            'ছবি মুছবেন?',
                            `আপনি কি নিশ্চিত যে "${p.title}" ছবিটি গ্যালারি থেকে মুছে ফেলতে চান?`,
                            async () => {
                              setAllPhotos(prev => prev.filter(item => item.id !== p.id));
                              await deleteGalleryPhoto(p.id);
                              onRefreshData();
                              showStatus('ছবি সফলভাবে মুছে ফেলা হয়েছে!');
                            },
                            'হ্যাঁ, মুছুন'
                          );
                        }}
                        className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 8: NOTICES CMS ================= */}
          {activeTab === 'notices' && (
            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center bg-white p-3 rounded-lg border">
                <span className="font-bold text-gray-800 text-sm">নোটিশ বোর্ড ও জরুরি সংবাদ স্ক্রলার</span>
                <button
                  type="button"
                  onClick={() => setEditingNotice({
                    id: `notice-${Date.now()}`,
                    title: 'নতুন নোটিশ শিরোনাম লিখুন...',
                    category: 'সাধারণ',
                    publishDate: new Date().toISOString().slice(0, 10),
                    description: 'বিস্তারিত নোটিশ বিবরণ...',
                    isPinned: true
                  })}
                  className="px-3 py-1.5 bg-emerald-800 text-white rounded font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>নতুন নোটিশ যোগ</span>
                </button>
              </div>

              {editingNotice && (
                <div className="bg-white p-4 rounded-lg border-2 border-emerald-700 space-y-3">
                  <h4 className="font-bold text-emerald-950">নোটিশ সম্পাদনা</h4>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">নোটিশের শিরোনাম *</label>
                    <input
                      type="text"
                      value={editingNotice.title}
                      onChange={(e) => setEditingNotice({ ...editingNotice, title: e.target.value })}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">ক্যাটাগরি</label>
                      <input
                        type="text"
                        value={editingNotice.category}
                        onChange={(e) => setEditingNotice({ ...editingNotice, category: e.target.value })}
                        className="w-full p-2 border rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">প্রকাশের তারিখ</label>
                      <input
                        type="text"
                        value={editingNotice.publishDate}
                        onChange={(e) => setEditingNotice({ ...editingNotice, publishDate: e.target.value })}
                        className="w-full p-2 border rounded"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">বিস্তারিত বিবরণ</label>
                    <textarea
                      rows={3}
                      value={editingNotice.description || ''}
                      onChange={(e) => setEditingNotice({ ...editingNotice, description: e.target.value })}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2 border-t">
                    <button type="button" onClick={() => setEditingNotice(null)} className="px-3 py-1.5 border rounded">বাতিল</button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!editingNotice.title) return;
                        setAllNotices(prev => {
                          const exists = prev.some(item => item.id === editingNotice.id);
                          return exists ? prev.map(item => item.id === editingNotice.id ? editingNotice : item) : [editingNotice, ...prev];
                        });
                        await saveNotice(editingNotice);
                        onRefreshData();
                        setEditingNotice(null);
                        showStatus('নোটিশ সংরক্ষিত!');
                      }}
                      className="px-4 py-1.5 bg-emerald-800 text-white rounded font-bold"
                    >
                      সংরক্ষণ
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {allNotices.map((n) => (
                  <div key={n.id} className="p-3 bg-white rounded border flex justify-between items-center shadow-2xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 font-semibold">{n.category}</span>
                        <span className="text-gray-400 text-[10px]">{n.publishDate}</span>
                      </div>
                      <h4 className="font-bold text-gray-900 text-xs mt-1">{n.title}</h4>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        type="button"
                        onClick={() => setEditingNotice({ ...n })}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="এডিট করুন"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          requestConfirmation(
                            'নোটিশ মুছবেন?',
                            `আপনি কি নিশ্চিত যে "${n.title}" নোটিশটি মুছে ফেলতে চান?`,
                            async () => {
                              setAllNotices(prev => prev.filter(item => item.id !== n.id));
                              await deleteNoticeById(n.id);
                              onRefreshData();
                              showStatus('নোটিশ সফলভাবে মুছে ফেলা হয়েছে!');
                            },
                            'হ্যাঁ, মুছুন'
                          );
                        }}
                        className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 9: FEATURE CARDS (count is dynamic) ================= */}
          {activeTab === 'cards' && (
            <div className="space-y-4 text-xs">
              <div className="bg-white p-4 rounded-lg border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">হোম পেজের {toBnDigits(allFeatureCards.length)}টি সেবা সেকশন কার্ড ও সাব-আইটেম স্লাগ</h3>
                  <p className="text-gray-500 text-xs">এখান থেকে যেকোনো সেকশন কার্ডের নাম, ইউআরএল স্লাগ এবং এর ভেতরের সাব-আইটেমগুলো কাস্টমাইজ করুন।</p>
                </div>
              </div>

              {/* Editing Card Form / Modal */}
              {editingCard && (
                <div className="bg-white p-4 rounded-xl border-2 border-emerald-700 shadow-md space-y-4">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h4 className="font-bold text-emerald-950 text-sm flex items-center gap-2">
                      <Globe className="w-4 h-4 text-emerald-700" />
                      <span>সেবা কার্ড সম্পাদনা: {editingCard.title}</span>
                    </h4>
                    <span className="font-mono text-[11px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                      ID: {editingCard.id}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">কার্ডের শিরোনাম (Title) *</label>
                      <input
                        type="text"
                        value={editingCard.title}
                        onChange={(e) => setEditingCard({ ...editingCard, title: e.target.value })}
                        className="w-full p-2 border rounded font-semibold text-gray-900"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">স্লাগ / URL Slug *</label>
                      <input
                        type="text"
                        value={editingCard.slug}
                        onChange={(e) => setEditingCard({ ...editingCard, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                        className="w-full p-2 border rounded font-mono text-emerald-900"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">ক্যাটাগরি</label>
                      <input
                        type="text"
                        value={editingCard.category || 'general'}
                        onChange={(e) => setEditingCard({ ...editingCard, category: e.target.value })}
                        className="w-full p-2 border rounded"
                      />
                    </div>
                  </div>

                  {/* Sub-Items List Editor */}
                  <div className="space-y-2 pt-2 border-t">
                    <div className="flex items-center justify-between">
                      <h5 className="font-bold text-gray-800 text-xs">কার্ডের ভেতরের সাব-আইটেম ও লিঙ্কসমূহ ({editingCard.items.length})</h5>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = [
                            ...editingCard.items,
                            { label: 'নতুন সেবা আইটেম', url: `#item-${Date.now()}` }
                          ];
                          setEditingCard({ ...editingCard, items: updated });
                        }}
                        className="px-2.5 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold rounded flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>সাব-আইটেম যোগ</span>
                      </button>
                    </div>

                    <div className="space-y-2 max-h-60 overflow-y-auto p-1 bg-gray-50 rounded border">
                      {editingCard.items.map((item, itIdx) => (
                        <div key={itIdx} className="bg-white p-2 rounded border border-gray-200 flex items-center gap-2">
                          <span className="text-gray-400 font-mono text-[10px] w-5 text-center">{itIdx + 1}.</span>
                          <input
                            type="text"
                            value={item.label}
                            onChange={(e) => {
                              const val = e.target.value;
                              const updated = editingCard.items.map((it, i) => i === itIdx ? { ...it, label: val } : it);
                              setEditingCard({ ...editingCard, items: updated });
                            }}
                            placeholder="আইটেম নাম"
                            className="flex-1 p-1 border rounded text-xs"
                          />
                          <input
                            type="text"
                            value={item.url || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              const updated = editingCard.items.map((it, i) => i === itIdx ? { ...it, url: val } : it);
                              setEditingCard({ ...editingCard, items: updated });
                            }}
                            placeholder="URL / #slug"
                            className="w-40 sm:w-56 p-1 border rounded font-mono text-[11px] text-emerald-900"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = editingCard.items.filter((_, i) => i !== itIdx);
                              setEditingCard({ ...editingCard, items: updated });
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t">
                    <button
                      type="button"
                      onClick={() => setEditingCard(null)}
                      className="px-3.5 py-1.5 border border-gray-300 rounded font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
                    >
                      বাতিল
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!editingCard.title.trim()) {
                          showStatus('কার্ডের শিরোনাম পূরণ করুন', 'error');
                          return;
                        }
                        setAllFeatureCards(prev => prev.map(c => c.id === editingCard.id ? editingCard : c));
                        await saveFeatureCard(editingCard);
                        onRefreshData();
                        setEditingCard(null);
                        showStatus(`"${editingCard.title}" সফলভাবে আপডেট করা হয়েছে!`);
                      }}
                      className="px-4 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-bold cursor-pointer"
                    >
                      সংরক্ষণ করুন
                    </button>
                  </div>
                </div>
              )}

              {/* Cards Grid (count is dynamic) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {allFeatureCards.map((card) => (
                  <div key={card.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between border-b pb-2 mb-2.5">
                        <h4 className="font-bold text-emerald-950 text-sm flex items-center gap-1.5">
                          <Globe className="w-4 h-4 text-emerald-700" />
                          <span>{card.title}</span>
                        </h4>
                        <button
                          type="button"
                          onClick={() => setEditingCard({ ...card, items: card.items ? [...card.items] : [] })}
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded font-bold text-xs flex items-center gap-1 border border-emerald-200 cursor-pointer transition-colors"
                        >
                          <Edit className="w-3 h-3" />
                          <span>এডিট ও স্লাগ পরিবর্তন</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mb-2 text-[11px] text-gray-500 font-mono">
                        <span className="bg-gray-100 px-1.5 py-0.5 rounded">স্লাগ: /{card.slug}</span>
                        <span>•</span>
                        <span>{card.items?.length || 0}টি সাব-আইটেম</span>
                      </div>

                      <div className="space-y-1">
                        {card.items?.map((it, idx) => (
                          <div key={idx} className="flex justify-between items-center text-gray-700 py-0.5 text-[11px]">
                            <span className="truncate max-w-[200px]">• {it.label}</span>
                            <span className="text-[10px] text-gray-400 font-mono truncate max-w-[150px]">{it.url || '#'}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 10: RBAC & ACCOUNT LOCKOUT RECOVERY ================= */}
          {activeTab === 'rbac' && isSuperAdmin && (
            <div className="space-y-4 text-xs">
              <div className="bg-white p-4 rounded-lg border space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">রোল পারমিশন ও ইউজার লক ম্যানেজমেন্ট (RBAC)</h3>
                    <p className="text-gray-500 text-xs">যাকে যে পারমিশন দেওয়া হবে, সে কেবল সেই মেনু দেখতে পাবে। ৩ বার ভুল পাসওয়ার্ডে লকড অ্যাকাউন্ট এখান থেকে আনলক করুন।</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingRole({
                      id: `role-${Date.now()}`,
                      username: 'newuser',
                      email: 'user@rajcourtcollege.edu.bd',
                      name: 'নতুন কর্মকর্তার নাম',
                      password: 'user123',
                      role: 'editor',
                      permissions: ['notices', 'pages'],
                      isLocked: false,
                      failedAttempts: 0
                    })}
                    className="px-3 py-1.5 bg-emerald-800 text-white rounded font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>নতুন ইউজার রোল যোগ</span>
                  </button>
                </div>

                {editingRole && (
                  <div className="bg-white p-4 rounded-lg border-2 border-emerald-700 space-y-3">
                    <h4 className="font-bold text-emerald-950">ইউজার প্রোফাইল ও পারমিশন অ্যাসাইন</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-gray-700 font-semibold mb-1">ইউজারনেম *</label>
                        <input
                          type="text"
                          value={editingRole.username || ''}
                          onChange={(e) => setEditingRole({ ...editingRole, username: e.target.value })}
                          className="w-full p-2 border rounded font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-semibold mb-1">ইমেইল *</label>
                        <input
                          type="email"
                          value={editingRole.email}
                          onChange={(e) => setEditingRole({ ...editingRole, email: e.target.value })}
                          className="w-full p-2 border rounded font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-semibold mb-1">পাসওয়ার্ড *</label>
                        <input
                          type="text"
                          value={editingRole.password || ''}
                          onChange={(e) => setEditingRole({ ...editingRole, password: e.target.value })}
                          className="w-full p-2 border rounded font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-semibold mb-1">কর্মকর্তার নাম *</label>
                        <input
                          type="text"
                          value={editingRole.name}
                          onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                          className="w-full p-2 border rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-semibold mb-1">রোল ধরণ</label>
                        <select
                          value={editingRole.role}
                          onChange={(e) => setEditingRole({ ...editingRole, role: e.target.value as any })}
                          className="w-full p-2 border rounded bg-white"
                        >
                          <option value="editor">এডিটর (নির্দিষ্ট পারমিশন)</option>
                          <option value="super_admin">সুপার অ্যাডমিন (Full Control)</option>
                        </select>
                      </div>
                    </div>

                    {/* Permissions Checkbox Grid */}
                    <div className="space-y-2 border-t pt-3">
                      <label className="font-bold text-gray-800">অনুমোদিত মেনু ও ট্যাবসমূহ:</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          { key: 'pages', label: 'পেজ ও সেল টেবিল' },
                          { key: 'students', label: 'শিক্ষার্থী মেনু' },
                          { key: 'slider', label: 'হেডার স্লাইডার' },
                          { key: 'leadership', label: 'শিক্ষক ও স্টাফ' },
                          { key: 'gallery', label: 'গ্যালারি' },
                          { key: 'notices', label: 'নোটিশ বোর্ড' },
                          { key: 'cards', label: `${toBnDigits(allFeatureCards.length)} সেবা কার্ড` },
                          { key: 'sidebar', label: 'সাইডবার উইজেট' },
                          { key: 'menu_order', label: 'মেনু ক্রম' },
                          { key: 'settings', label: 'সাধারণ সেটিংস' },
                          { key: 'rbac', label: 'রোল পারমিশন (RBAC)' }
                        ].map((perm) => (
                          <label key={perm.key} className="flex items-center space-x-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editingRole.permissions.includes(perm.key as UserPermission)}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                const updated = checked
                                  ? [...editingRole.permissions, perm.key as UserPermission]
                                  : editingRole.permissions.filter(p => p !== perm.key);
                                setEditingRole({ ...editingRole, permissions: updated });
                              }}
                              className="rounded text-emerald-800"
                            />
                            <span>{perm.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t">
                      <button type="button" onClick={() => setEditingRole(null)} className="px-3 py-1.5 border rounded">বাতিল</button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!editingRole.email || !editingRole.name) return;
                          setAllRoles(prev => {
                            const exists = prev.some(r => r.id === editingRole.id);
                            return exists ? prev.map(r => r.id === editingRole.id ? editingRole : r) : [editingRole, ...prev];
                          });
                          await saveUserRole(editingRole);
                          onRefreshData();
                          setEditingRole(null);
                          showStatus('ইউজার রোল সংরক্ষিত!');
                        }}
                        className="px-4 py-1.5 bg-emerald-800 text-white rounded font-bold"
                      >
                        সংরক্ষণ
                      </button>
                    </div>
                  </div>
                )}

                {/* Users List with 1-click Unlock */}
                <div className="space-y-2">
                  {allRoles.map((u) => (
                    <div
                      key={u.id}
                      className={`p-3.5 rounded-lg border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                        u.isLocked ? 'bg-rose-50 border-rose-300' : 'bg-white border-gray-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-gray-900 text-xs sm:text-sm">{u.name}</h4>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            u.role === 'super_admin' ? 'bg-amber-400 text-emerald-950' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {u.role === 'super_admin' ? 'সুপার অ্যাডমিন' : 'এডিটর'}
                          </span>
                          {u.email?.toLowerCase() === 'dev@mail.com' && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-900 text-amber-300">
                              ★ MASTER
                            </span>
                          )}
                          {u.isLocked ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white animate-pulse">
                              🔒 লকড (৩ বার ভুল পাসওয়ার্ড)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-800">
                              সক্রিয়
                            </span>
                          )}
                        </div>
                        <p className="text-gray-500 text-xs mt-1">
                          ইউজারনেম: <span className="font-mono font-bold text-emerald-900">{u.username || 'admin'}</span> • 
                          ইমেইল: <span className="font-mono text-gray-700">{u.email}</span> • 
                          পাসওয়ার্ড: <span className="font-mono text-gray-600 font-bold">{u.password || '••••••'}</span>
                        </p>
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          অনুমোদিত পারমিশন: {u.role === 'super_admin' ? 'সবকিছু (Full Access)' : u.permissions?.join(', ')}
                        </p>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0">
                        {u.isLocked && (
                          <button
                            type="button"
                            onClick={() => handleUnlockUserAccount(u)}
                            className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded text-xs flex items-center gap-1 shadow-xs"
                          >
                            <Unlock className="w-3.5 h-3.5 text-amber-300" />
                            <span>🔓 অ্যাকাউন্ট আনলক করুন</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingRole({ ...u })}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                          title="এডিট করুন"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        {u.role !== 'super_admin' && (
                          <button
                            type="button"
                            onClick={() => {
                              requestConfirmation(
                                'ইউজার অ্যাকাউন্ট মুছবেন?',
                                `আপনি কি নিশ্চিত যে "${u.name}" (${u.email}) এর অ্যাকাউন্টটি মুছে ফেলতে চান?`,
                                async () => {
                                  setAllRoles(prev => prev.filter(item => item.id !== u.id));
                                  await deleteUserRole(u.id);
                                  onRefreshData();
                                  showStatus('ইউজার অ্যাকাউন্ট সফলভাবে মুছে ফেলা হয়েছে!');
                                },
                                'হ্যাঁ, মুছুন'
                              );
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 11: SETTINGS ================= */}
          {activeTab === 'settings' && (
            <div className="bg-white p-5 rounded-lg border space-y-6 text-xs">
              <div className="border-b pb-3 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">ওয়েবসাইটের প্রাতিষ্ঠানিক সেটিংস, লোগো ও কাস্টম ফিল্ড</h3>
                  <p className="text-gray-500 text-xs">লোগো লিংক, সাধারণ তথ্য এবং হেডারে বা ফুটারে প্রদর্শনের জন্য নতুন ফিল্ড তৈরি করুন।</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await saveSiteSettings(formDataSettings);
                    onRefreshData();
                    showStatus('ওয়েবসাইট সেটিংস সফলভাবে সংরক্ষিত হয়েছে!');
                  }}
                  className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>সকল সেটিংস সংরক্ষণ</span>
                </button>
              </div>

              {/* 1. Logo & Monogram Links Section */}
              <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200/70 space-y-3">
                <h4 className="font-bold text-emerald-950 text-xs flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-emerald-700" />
                  <span>কলেজের লোগো ও মেনু ইমেজ লিংক (URL ভিত্তিক)</span>
                </h4>
                <p className="text-[11px] text-gray-600">
                  সরাসরি কোনো ভারী ফাইল আপলোডের প্রয়োজন নেই; আপনার কাঙ্ক্ষিত লোগো বা মেনু ব্যানারের সরাসরি ওয়েব ইমেজ লিংক নিচে প্রদান করুন।
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* College Logo */}
                  <div className="space-y-1.5">
                    <label className="block text-gray-800 font-semibold">কলেজ মূল লোগো URL</label>
                    <input
                      type="url"
                      value={formDataSettings.logoUrl || ''}
                      onChange={(e) => setFormDataSettings({ ...formDataSettings, logoUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full p-2 border border-gray-300 rounded font-mono text-[11px]"
                    />
                    {formDataSettings.logoUrl && (
                      <div className="flex items-center gap-2 mt-1">
                        <img src={formDataSettings.logoUrl} alt="Logo Preview" className="w-8 h-8 rounded border object-contain bg-white" />
                        <span className="text-[10px] text-emerald-700 font-medium">লোগো প্রিভিউ</span>
                      </div>
                    )}
                  </div>

                  {/* Menu Banner Logo */}
                  <div className="space-y-1.5">
                    <label className="block text-gray-800 font-semibold">টপ মেনু / ব্যানার লোগো URL</label>
                    <input
                      type="url"
                      value={formDataSettings.menuLogoUrl || ''}
                      onChange={(e) => setFormDataSettings({ ...formDataSettings, menuLogoUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full p-2 border border-gray-300 rounded font-mono text-[11px]"
                    />
                    {formDataSettings.menuLogoUrl && (
                      <div className="flex items-center gap-2 mt-1">
                        <img src={formDataSettings.menuLogoUrl} alt="Menu Preview" className="w-8 h-8 rounded border object-contain bg-white" />
                        <span className="text-[10px] text-emerald-700 font-medium">মেনু প্রিভিউ</span>
                      </div>
                    )}
                  </div>

                  {/* Crest / Monogram */}
                  <div className="space-y-1.5">
                    <label className="block text-gray-800 font-semibold">কলেজ মনোগ্রাম / ক্রেস্ট URL</label>
                    <input
                      type="url"
                      value={formDataSettings.crestUrl || ''}
                      onChange={(e) => setFormDataSettings({ ...formDataSettings, crestUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full p-2 border border-gray-300 rounded font-mono text-[11px]"
                    />
                    {formDataSettings.crestUrl && (
                      <div className="flex items-center gap-2 mt-1">
                        <img src={formDataSettings.crestUrl} alt="Crest Preview" className="w-8 h-8 rounded border object-contain bg-white" />
                        <span className="text-[10px] text-emerald-700 font-medium">ক্রেস্ট প্রিভিউ</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Institutional Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">কলেজের নাম (বাংলায়)</label>
                  <input
                    type="text"
                    value={formDataSettings.collegeNameBn}
                    onChange={(e) => setFormDataSettings({ ...formDataSettings, collegeNameBn: e.target.value })}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">কলেজের নাম (English)</label>
                  <input
                    type="text"
                    value={formDataSettings.collegeNameEn}
                    onChange={(e) => setFormDataSettings({ ...formDataSettings, collegeNameEn: e.target.value })}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">EIIN কোড</label>
                  <input
                    type="text"
                    value={formDataSettings.eiin}
                    onChange={(e) => setFormDataSettings({ ...formDataSettings, eiin: e.target.value })}
                    className="w-full p-2 border rounded font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">কলেজ কোড</label>
                  <input
                    type="text"
                    value={formDataSettings.collegeCode}
                    onChange={(e) => setFormDataSettings({ ...formDataSettings, collegeCode: e.target.value })}
                    className="w-full p-2 border rounded font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">অফিসিয়াল ফোন / মোবাইল নম্বর</label>
                  <input
                    type="text"
                    value={formDataSettings.phone}
                    onChange={(e) => setFormDataSettings({ ...formDataSettings, phone: e.target.value })}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">অফিসিয়াল ইমেইল</label>
                  <input
                    type="email"
                    value={formDataSettings.email}
                    onChange={(e) => setFormDataSettings({ ...formDataSettings, email: e.target.value })}
                    className="w-full p-2 border rounded font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-gray-700 font-semibold mb-1">কলেজের পূর্ণাঙ্গ ঠিকানা (বাংলায়)</label>
                  <input
                    type="text"
                    value={formDataSettings.locationBn}
                    onChange={(e) => setFormDataSettings({ ...formDataSettings, locationBn: e.target.value })}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-gray-700 font-semibold mb-1">স্ক্রলিং নোটিশ বার টেক্সট (Marquee Text)</label>
                  <textarea
                    rows={2}
                    value={formDataSettings.marqueeText}
                    onChange={(e) => setFormDataSettings({ ...formDataSettings, marqueeText: e.target.value })}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-gray-700 font-semibold mb-1">ফুটার ক্রেডিট ও কপিরাইট টেক্সট (Footer Copyright)</label>
                  <input
                    type="text"
                    value={formDataSettings.copyrightBn || ''}
                    onChange={(e) => setFormDataSettings({ ...formDataSettings, copyrightBn: e.target.value })}
                    placeholder="All rights reserved © 2026, Rajshahi Court College."
                    className="w-full p-2 border rounded font-semibold text-emerald-950"
                  />
                </div>
              </div>

              {/* 2b. Login Panel Instruction (editable here, shown on the login panel) */}
              <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200/70 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-emerald-950 text-xs sm:text-sm">লগইন প্যানেলের নির্দেশনা</h4>
                    <p className="text-[11px] text-gray-600">
                      লগইন প্যানেলের নিচে এই লেখাটি দেখাবে। এখানে কোনো ইউজারনেম বা পাসওয়ার্ড লিখবেন না। ফাঁকা রাখলে লগইন প্যানেলে কিছু দেখাবে না।
                    </p>
                  </div>
                  {formDataSettings.loginInstruction?.trim() ? (
                    <button
                      type="button"
                      onClick={() => setFormDataSettings({ ...formDataSettings, loginInstruction: '' })}
                      className="px-3 py-1.5 bg-white border border-red-300 text-red-700 rounded text-[11px] font-bold hover:bg-red-50 shrink-0 cursor-pointer"
                    >
                      নির্দেশনা মুছে ফেলুন
                    </button>
                  ) : null}
                </div>
                <textarea
                  rows={3}
                  value={formDataSettings.loginInstruction || ''}
                  onChange={(e) => setFormDataSettings({ ...formDataSettings, loginInstruction: e.target.value })}
                  placeholder="যেমন: কলেজের অনুমোদিত অ্যাডমিনগণ শুধুমাত্র এই প্যানেলে লগইন করতে পারবেন। লগইন সমস্যা হলে কলেজ অফিসে যোগাযোগ করুন।"
                  className="w-full p-2 border border-gray-300 rounded text-xs bg-white"
                />
                <p className="text-[11px] text-gray-500">
                  সংরক্ষণ করতে উপরের "সকল সেটিংস সংরক্ষণ" বাটনে ক্লিক করুন।
                </p>
              </div>

              {/* 2c. Forgot Password Button (login panel link) */}
              <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200/70 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-emerald-950 text-xs sm:text-sm">পাসওয়ার্ড ভুলে গেছেন বাটন</h4>
                    <p className="text-[11px] text-gray-600">
                      লগইন প্যানেলে "পাসওয়ার্ড ভুলে গেছেন?" বাটনে ক্লিক করলে এই লিংকটি নতুন ট্যাবে খুলবে। WhatsApp লিংক (wa.me/...) দিলে WhatsApp চ্যাট খুলবে, সেখান থেকে কল করা যাবে — ওয়েব লিংক দিয়ে সরাসরি WhatsApp কল শুরু করা যায় না। লিংক ফাঁকা রাখলে বাটনটি দেখাবে না।
                    </p>
                  </div>
                  {formDataSettings.forgotPasswordUrl?.trim() ? (
                    <button
                      type="button"
                      onClick={() => setFormDataSettings({ ...formDataSettings, forgotPasswordUrl: '' })}
                      className="px-3 py-1.5 bg-white border border-red-300 text-red-700 rounded text-[11px] font-bold hover:bg-red-50 shrink-0 cursor-pointer"
                    >
                      লিংক মুছে ফেলুন
                    </button>
                  ) : null}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">লিংক (URL)</label>
                    <input
                      type="url"
                      value={formDataSettings.forgotPasswordUrl || ''}
                      onChange={(e) => setFormDataSettings({ ...formDataSettings, forgotPasswordUrl: e.target.value })}
                      placeholder="https://wa.me/8801640092412"
                      className="w-full p-2 border border-gray-300 rounded font-mono text-[11px] bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">বাটনের লেখা</label>
                    <input
                      type="text"
                      value={formDataSettings.forgotPasswordLabel || ''}
                      onChange={(e) => setFormDataSettings({ ...formDataSettings, forgotPasswordLabel: e.target.value })}
                      placeholder="পাসওয়ার্ড ভুলে গেছেন?"
                      className="w-full p-2 border border-gray-300 rounded text-xs bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* 2d. Website Theme Colour */}
              <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200/70 space-y-3">
                <div>
                  <h4 className="font-bold text-emerald-950 text-xs sm:text-sm">ওয়েবসাইট থিম কালার</h4>
                  <p className="text-[11px] text-gray-600">
                    একটি রেডি থিম বেছে নিন, অথবা নিজের রং ঠিক করুন। থিম বদলালে ওয়েবসাইটের হেডার, হিরো ব্যানার, মূল বাটন, নোটিশ বোর্ড ও ফুটারের রং বদলে যাবে।
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {THEME_PRESETS.map((preset) => {
                    const selected = (formDataSettings.themeId || 'emerald') === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setFormDataSettings({
                          ...formDataSettings,
                          themeId: preset.id,
                          primaryColor: preset.primary,
                          accentColor: preset.accent,
                        })}
                        className={`p-2.5 rounded-lg border-2 text-left bg-white transition-all cursor-pointer ${
                          selected ? 'border-emerald-700 ring-2 ring-emerald-500/40' : 'border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        <span className="flex gap-1 mb-1.5">
                          <span className="w-6 h-6 rounded" style={{ backgroundColor: preset.primary }} />
                          <span className="w-6 h-6 rounded" style={{ backgroundColor: preset.dark }} />
                          <span className="w-6 h-6 rounded" style={{ backgroundColor: preset.accent }} />
                        </span>
                        <span className="block text-[11px] font-bold text-gray-900 leading-tight">{preset.nameBn}</span>
                        <span className="block text-[10px] text-gray-500">{preset.nameEn}</span>
                        {selected && <span className="block text-[10px] font-bold text-emerald-700 mt-0.5">✓ নির্বাচিত</span>}
                      </button>
                    );
                  })}
                  <button
                    key="custom"
                    type="button"
                    onClick={() => setFormDataSettings({ ...formDataSettings, themeId: 'custom' })}
                    className={`p-2.5 rounded-lg border-2 text-left bg-white transition-all cursor-pointer ${
                      formDataSettings.themeId === 'custom' ? 'border-emerald-700 ring-2 ring-emerald-500/40' : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <span className="flex gap-1 mb-1.5">
                      <span className="w-6 h-6 rounded border border-dashed border-gray-400 flex items-center justify-center text-[10px] font-bold text-gray-500">+</span>
                      <span className="w-6 h-6 rounded bg-gradient-to-br from-red-500 via-amber-400 to-blue-600" />
                    </span>
                    <span className="block text-[11px] font-bold text-gray-900 leading-tight">কাস্টম রং</span>
                    <span className="block text-[10px] text-gray-500">নিজের রং বেছে নিন</span>
                    {formDataSettings.themeId === 'custom' && <span className="block text-[10px] font-bold text-emerald-700 mt-0.5">✓ নির্বাচিত</span>}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">মূল রং (Primary)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={/^#[0-9a-fA-F]{6}$/.test(formDataSettings.primaryColor || '') ? (formDataSettings.primaryColor as string) : '#047857'}
                        onChange={(e) => setFormDataSettings({ ...formDataSettings, themeId: 'custom', primaryColor: e.target.value })}
                        className="w-10 h-9 p-0.5 border rounded bg-white cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        value={formDataSettings.primaryColor || ''}
                        onChange={(e) => setFormDataSettings({ ...formDataSettings, themeId: 'custom', primaryColor: e.target.value })}
                        placeholder="#047857"
                        className="flex-1 p-2 border border-gray-300 rounded font-mono text-[11px] bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">অ্যাকসেন্ট রং (Accent)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={/^#[0-9a-fA-F]{6}$/.test(formDataSettings.accentColor || '') ? (formDataSettings.accentColor as string) : '#f59e0b'}
                        onChange={(e) => setFormDataSettings({ ...formDataSettings, themeId: 'custom', accentColor: e.target.value })}
                        className="w-10 h-9 p-0.5 border rounded bg-white cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        value={formDataSettings.accentColor || ''}
                        onChange={(e) => setFormDataSettings({ ...formDataSettings, themeId: 'custom', accentColor: e.target.value })}
                        placeholder="#f59e0b"
                        className="flex-1 p-2 border border-gray-300 rounded font-mono text-[11px] bg-white"
                      />
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-gray-500">
                  সংরক্ষণ করতে উপরের "সকল সেটিংস সংরক্ষণ" বাটনে ক্লিক করুন। কাস্টম রং বদলালে থিম স্বয়ংক্রিয়ভাবে "কাস্টম রং" হয়ে যাবে।
                </p>
              </div>

              {/* 3. DYNAMIC CUSTOM FIELDS BUILDER */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200 pb-2">
                  <div>
                    <h4 className="font-bold text-gray-900 text-xs sm:text-sm">
                      কাস্টম ফিল্ড ম্যানেজমেন্ট (নতুন ফিল্ড তৈরি ও রিনেম)
                    </h4>
                    <p className="text-[11px] text-gray-500">
                      প্রয়োজনে আরও নতুন ফিল্ড যোগ করুন এবং নির্ধারণ করুন এটি হেডারে, ফুটারে নাকি উভয় স্থানে প্রদর্শিত হবে।
                    </p>
                  </div>
                </div>

                {/* Add New Custom Field Form */}
                <div className="bg-white p-3 rounded-lg border border-gray-200 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">ফিল্ডের শিরোনাম *</label>
                    <input
                      type="text"
                      value={newFieldTitle}
                      onChange={(e) => setNewFieldTitle(e.target.value)}
                      placeholder="যেমন: ভর্তি হটলাইন"
                      className="w-full p-1.5 border rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">ফিল্ডের মান (তথ্য) *</label>
                    <input
                      type="text"
                      value={newFieldValue}
                      onChange={(e) => setNewFieldValue(e.target.value)}
                      placeholder="যেমন: ০১৭১৭-০১৬১৯৯"
                      className="w-full p-1.5 border rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">প্রদর্শন অবস্থান</label>
                    <select
                      value={newFieldLocation}
                      onChange={(e) => setNewFieldLocation(e.target.value as any)}
                      className="w-full p-1.5 border rounded text-xs bg-white"
                    >
                      <option value="both">উভয় স্থানে (হেডার ও ফুটার)</option>
                      <option value="header">শুধুমাত্র হেডারে</option>
                      <option value="footer">শুধুমাত্র ফুটারে</option>
                      <option value="none">কোথাও নয় (লুকানো)</option>
                    </select>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!newFieldTitle.trim() || !newFieldValue.trim()) {
                          showStatus('ফিল্ডের শিরোনাম ও মান পূরণ করুন', 'error');
                          return;
                        }
                        const newField: CustomSettingField = {
                          id: `cf-${Date.now()}`,
                          title: newFieldTitle.trim(),
                          value: newFieldValue.trim(),
                          displayLocation: newFieldLocation
                        };
                        const updatedFields = [...(formDataSettings.customFields || []), newField];
                        setFormDataSettings({ ...formDataSettings, customFields: updatedFields });
                        setNewFieldTitle('');
                        setNewFieldValue('');
                        showStatus(`"${newField.title}" ফিল্ডটি যোগ করা হয়েছে!`);
                      }}
                      className="w-full py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>ফিল্ড যোগ করুন</span>
                    </button>
                  </div>
                </div>

                {/* List of Existing Custom Fields */}
                <div className="space-y-2">
                  {(formDataSettings.customFields || []).length === 0 ? (
                    <p className="text-gray-400 text-center py-2">কোনো কাস্টম ফিল্ড তৈরি করা হয়নি।</p>
                  ) : (
                    (formDataSettings.customFields || []).map((field, fIdx) => (
                      <div key={field.id || fIdx} className="bg-white p-2.5 rounded-lg border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                          <div>
                            <input
                              type="text"
                              value={field.title}
                              onChange={(e) => {
                                const val = e.target.value;
                                const updated = (formDataSettings.customFields || []).map((f, i) => i === fIdx ? { ...f, title: val } : f);
                                setFormDataSettings({ ...formDataSettings, customFields: updated });
                              }}
                              className="w-full p-1 border rounded text-xs font-semibold text-gray-800"
                              placeholder="ফিল্ড নাম"
                            />
                          </div>
                          <div>
                            <input
                              type="text"
                              value={field.value}
                              onChange={(e) => {
                                const val = e.target.value;
                                const updated = (formDataSettings.customFields || []).map((f, i) => i === fIdx ? { ...f, value: val } : f);
                                setFormDataSettings({ ...formDataSettings, customFields: updated });
                              }}
                              className="w-full p-1 border rounded text-xs font-mono text-emerald-900"
                              placeholder="মান"
                            />
                          </div>
                          <div>
                            <select
                              value={field.displayLocation}
                              onChange={(e) => {
                                const loc = e.target.value as any;
                                const updated = (formDataSettings.customFields || []).map((f, i) => i === fIdx ? { ...f, displayLocation: loc } : f);
                                setFormDataSettings({ ...formDataSettings, customFields: updated });
                              }}
                              className="w-full p-1 border rounded text-xs bg-white text-gray-700"
                            >
                              <option value="both">হেডার ও ফুটার</option>
                              <option value="header">শুধুমাত্র হেডার</option>
                              <option value="footer">শুধুমাত্র ফুটার</option>
                              <option value="none">লুকানো</option>
                            </select>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const updated = (formDataSettings.customFields || []).filter((_, i) => i !== fIdx);
                            setFormDataSettings({ ...formDataSettings, customFields: updated });
                            showStatus(`ফিল্ডটি সরানো হয়েছে`);
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer self-end sm:self-auto"
                          title="ফিল্ডটি মুছুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 12: FIREBASE DATABASE SHIFT & PROJECT MANAGER ================= */}
          {activeTab === 'database' && (
            <div className="space-y-6 text-xs">
              {/* Header Banner */}
              <div className="bg-linear-to-r from-amber-700 via-orange-700 to-amber-900 text-white p-5 rounded-xl shadow-md">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Flame className="w-5 h-5 text-amber-300" />
                      <h3 className="text-base font-bold">ফায়ারবেস ক্লাউড ডেটাবেস সংযোগ ও শিফট প্যানেল</h3>
                    </div>
                    <p className="text-amber-100 text-xs leading-relaxed max-w-2xl">
                      আপনার নতুন ফায়ারবেস প্রজেক্ট <strong>&ldquo;Education Institute Website&rdquo;</strong>-এ সম্পূর্ণ ডেটাবেস স্থানান্তর, রিয়েলটাইম সিঙ্ক এবং সকল প্রাতিষ্ঠানিক তথ্য ক্লাউডে নিয়ন্ত্রণ করার কেন্দ্রীয় ব্যবস্থা।
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportFullDatabaseJson}
                      className="px-3.5 py-2 bg-white/15 hover:bg-white/25 text-white rounded-lg font-semibold flex items-center gap-1.5 transition-all text-xs border border-white/20"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>JSON ব্যাকআপ ডাউনলোড</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Status Overview Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
                  <span className="text-gray-500 font-medium block mb-1">সক্রিয় ফায়ারবেস প্রজেক্ট আইডি</span>
                  <div className="flex items-center gap-2 font-mono font-bold text-gray-900 text-sm">
                    <span className="bg-gray-100 px-2 py-0.5 rounded text-amber-900 border border-gray-200">
                      {activeFbConfig.projectId || 'optical-cargo-p07pf'}
                    </span>
                  </div>
                  <span className="text-[11px] text-gray-500 mt-1 block">
                    {isCustomProjectActive() ? '✅ আপনার কাস্টম প্রজেক্ট সক্রিয়' : '⚡ AI Studio ডিফল্ট ক্লাউড সক্রিয়'}
                  </span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
                  <span className="text-gray-500 font-medium block mb-1">ডেটাবেস ইঞ্জিন ও স্ট্যাটাস</span>
                  <div className="flex items-center gap-2 font-bold text-emerald-700 text-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                    <span>Cloud Firestore লাইভ সংযুক্ত</span>
                  </div>
                  <span className="text-[11px] text-gray-500 mt-1 block">
                    {activeFbConfig.firestoreDatabaseId ? `Database ID: ${activeFbConfig.firestoreDatabaseId}` : 'Database: (default)'}
                  </span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs flex flex-col justify-between">
                  <div>
                    <span className="text-gray-500 font-medium block mb-1">ডেটা সিঙ্ক ও কালেকশন</span>
                    <div className="font-bold text-gray-800 text-sm">
                      ১৮টি কালেকশন (সম্পূর্ণ তথ্য)
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        requestConfirmation(
                          'ডেটাবেস সিড করবেন?',
                          'বর্তমান ফায়ারবেস ডেটাবেসে সকল প্রাথমিক তথ্য (নোটিশ, ১৬টি পেজ, শিক্ষার্থী তালিকা, রুটিন, সহায়ক সামগ্রী ইত্যাদি) সিড করতে চান?',
                          async () => {
                            const res = await seedAllToFirestore();
                            onRefreshData();
                            showStatus(res.message);
                          },
                          'হ্যাঁ, ডেটা সিড করুন'
                        );
                      }}
                      className="text-xs px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded border border-emerald-300 flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>ডেটা সিড করুন</span>
                    </button>
                    {isCustomProjectActive() && (
                      <button
                        type="button"
                        onClick={handleResetToDefaultProject}
                        className="text-xs px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-700 font-bold rounded border border-red-200 transition-colors"
                      >
                        ডিফল্টে ফিরুন
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Live 18-Collection Firestore Inspector & Data Structure Table */}
              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                      <Database className="w-4 h-4 text-emerald-700" />
                      <span>ফায়ারস্টোর ক্লাউড ডেটাবেস ইনস্পেক্টর ও লাইভ কালেকশন ডিরেক্টরি (১৮টি কালেকশন)</span>
                    </h4>
                    <p className="text-gray-500 text-xs mt-0.5">
                      আপনার ডেটাবেসে কোন কোন কালেকশন রয়েছে, কতটি ডকুমেন্ট জমা হয়েছে এবং কি কি ফিল্ড ক্লাউডে সংরক্ষিত হচ্ছে তা সরাসরি দেখুন।
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`https://console.firebase.google.com/project/${activeFbConfig.projectId || 'education-institute-webs-8719f'}/firestore/databases/-default-/data`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                      title="ফায়ারবেস ক্লাউড কনসোলে সরাসরি ডেটাবেস ওপেন করুন"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>ফায়ারবেস কনসোল ওপেন</span>
                    </a>

                    <button
                      type="button"
                      disabled={isPushingAll}
                      onClick={async () => {
                        setIsPushingAll(true);
                        try {
                          const res = await seedAllToFirestore();
                          onRefreshData();
                          setDbStats(getDatabaseSchemaStats());
                          showStatus(res.message);
                        } catch (e) {
                          showStatus('ডেটা পুশ করতে সমস্যা হয়েছে', 'error');
                        } finally {
                          setIsPushingAll(false);
                        }
                      }}
                      className="px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {isPushingAll ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Flame className="w-3.5 h-3.5 text-amber-300" />}
                      <span>{isPushingAll ? 'ডেটাবেসে পুশ হচ্ছে...' : '🚀 ক্লাউড ডেটাবেসে সকল তথ্য পুশ / সিঙ্ক করুন'}</span>
                    </button>
                  </div>
                </div>

                {/* Explanation Card */}
                <div className="bg-amber-50/80 border border-amber-200 p-3 rounded-lg flex items-start gap-2.5 text-amber-950">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div className="text-[11px] leading-relaxed">
                    <strong>কেন আপনার ফায়ারবেস কনসোল প্রথমাবস্থায় ফাঁকা ছিল?</strong><br />
                    ফায়ারবেসে নতুন প্রজেক্ট তৈরি করার পর Firestore ডেটাবেসে স্বয়ংক্রিয়ভাবে কোনো কালেকশন বা ডকুমেন্ট থাকে না (০ স্ট্যাটিস্টিক দেখায়)। ওপরের <strong>&lsquo;🚀 ক্লাউড ডেটাবেসে সকল তথ্য পুশ / সিঙ্ক করুন&rsquo;</strong> বাটনে এক ক্লিক করলেই নিচের ১৮টি কালেকশনের সমস্ত তথ্য আপনার ফায়ারস্টোর ক্লাউডে রাইট হবে এবং সাথে সাথে কনসোলে স্ট্যাটিস্টিক দৃশ্যমান হবে।
                  </div>
                </div>

                {/* Collections Table */}
                <div className="overflow-x-auto border border-gray-200 rounded-lg">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-100 text-gray-700 font-bold border-b border-gray-200">
                      <tr>
                        <th className="p-2.5 w-10 text-center">#</th>
                        <th className="p-2.5">ফায়ারস্টোর পাথ / কালেকশন</th>
                        <th className="p-2.5">বিবরণ ও বিষয়বস্তু</th>
                        <th className="p-2.5 text-center">লাইভ ডকুমেন্টস</th>
                        <th className="p-2.5">সংরক্ষিত ফিল্ডসমূহ (Schema)</th>
                        <th className="p-2.5 text-center">স্ট্যাটাস</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-medium">
                      {dbStats.map((stat, idx) => (
                        <tr key={stat.collectionName} className="hover:bg-emerald-50/40 transition-colors">
                          <td className="p-2.5 text-center text-gray-400 font-mono text-[11px]">{idx + 1}</td>
                          <td className="p-2.5 font-mono text-emerald-950 font-bold text-[11px]">
                            <span className="bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                              /{stat.docPath}
                            </span>
                          </td>
                          <td className="p-2.5">
                            <span className="font-bold text-gray-900 block">{stat.banglaTitle}</span>
                            <span className="text-[11px] text-gray-500">{stat.description}</span>
                          </td>
                          <td className="p-2.5 text-center">
                            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-900 font-mono font-bold text-[11px]">
                              {stat.docCount} Docs
                            </span>
                          </td>
                          <td className="p-2.5 text-[11px] text-gray-600 font-mono">
                            {stat.sampleFields}
                          </td>
                          <td className="p-2.5 text-center">
                            <span className="px-2 py-0.5 rounded text-[10px] bg-green-50 text-green-700 font-bold border border-green-200 inline-flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-green-600" />
                              <span>প্রস্তুত</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Project Migration Form */}
              <div className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200 shadow-2xs space-y-5">
                <div className="border-b pb-3">
                  <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-600" />
                    <span>&lsquo;Education Institute Website&rsquo; প্রজেক্টে ডেটাবেস শিফট করুন</span>
                  </h4>
                  <p className="text-gray-600 text-xs mt-1 leading-relaxed">
                    Firebase Console-এ আপনার খোলা <strong>&ldquo;Education Institute Website&rdquo;</strong> প্রজেক্টের ক্রেডেনশিয়াল নিচে প্রদান করুন। &lsquo;প্রজেক্ট সংরক্ষণ ও ডেটাবেস শিফট করুন&rsquo; বাটনে ক্লিক করলেই রাজশাহীর কোর্ট কলেজের সমস্ত ডেটা সাথে সাথে আপনার প্রজেক্টের Firestore-এ কপি হয়ে যাবে এবং সাইটটি স্থায়ীভাবে ওই ডেটাবেসের সাথে সংযুক্ত থাকবে।
                  </p>
                </div>

                {/* Quick Auto-Parser Box */}
                <div className="bg-amber-50/70 border border-amber-200/80 p-3.5 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-amber-950 flex items-center gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-amber-700" />
                      <span>দ্রুত অটো-ডিটেক্ট (Firebase Console কোড পেস্ট করুন)</span>
                    </label>
                    <span className="text-[11px] text-amber-800 font-medium">ঐচ্ছিক কিন্তু সবচেয়ে সহজ</span>
                  </div>
                  <textarea
                    rows={2}
                    value={fbConfigInput}
                    onChange={(e) => handleAutoParseFirebaseSnippet(e.target.value)}
                    placeholder="Firebase Console -> Project Settings -> General -> Your apps -> SDK configuration থেকে কোড পেস্ট করুন..."
                    className="w-full p-2 bg-white border border-amber-300 rounded font-mono text-[11px] text-gray-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  <div className="text-[11px] text-amber-900 flex items-center gap-2">
                    <span>💡 টিপস: আপনি পুরো JS অবজেক্ট বা শুধু টেক্সট পেস্ট করলে ফিল্ডগুলো স্বয়ংক্রিয়ভাবে পূরণ হয়ে যাবে।</span>
                  </div>
                </div>

                {/* Individual Config Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Project ID <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={fbProjectId}
                      onChange={(e) => setFbProjectId(e.target.value)}
                      placeholder="education-institute-website"
                      className="w-full p-2 border border-gray-300 rounded font-mono text-gray-900 bg-gray-50 focus:bg-white focus:outline-none focus:border-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      API Key (apiKey) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={fbApiKey}
                      onChange={(e) => setFbApiKey(e.target.value)}
                      placeholder="AIzaSy..."
                      className="w-full p-2 border border-gray-300 rounded font-mono text-gray-900 bg-gray-50 focus:bg-white focus:outline-none focus:border-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Auth Domain (authDomain)</label>
                    <input
                      type="text"
                      value={fbAuthDomain}
                      onChange={(e) => setFbAuthDomain(e.target.value)}
                      placeholder="education-institute-website.firebaseapp.com"
                      className="w-full p-2 border border-gray-300 rounded font-mono text-gray-900 bg-gray-50 focus:bg-white focus:outline-none focus:border-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Storage Bucket (storageBucket)</label>
                    <input
                      type="text"
                      value={fbStorageBucket}
                      onChange={(e) => setFbStorageBucket(e.target.value)}
                      placeholder="education-institute-website.firebasestorage.app"
                      className="w-full p-2 border border-gray-300 rounded font-mono text-gray-900 bg-gray-50 focus:bg-white focus:outline-none focus:border-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Messaging Sender ID</label>
                    <input
                      type="text"
                      value={fbSenderId}
                      onChange={(e) => setFbSenderId(e.target.value)}
                      placeholder="123456789012"
                      className="w-full p-2 border border-gray-300 rounded font-mono text-gray-900 bg-gray-50 focus:bg-white focus:outline-none focus:border-amber-600"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">App ID (appId)</label>
                    <input
                      type="text"
                      value={fbAppId}
                      onChange={(e) => setFbAppId(e.target.value)}
                      placeholder="1:123456789012:web:abcdef..."
                      className="w-full p-2 border border-gray-300 rounded font-mono text-gray-900 bg-gray-50 focus:bg-white focus:outline-none focus:border-amber-600"
                    />
                  </div>
                </div>

                {/* Action Submit */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t">
                  <div className="text-[11px] text-gray-500">
                    * মাইগ্রেশন সম্পন্ন হলে পেজটি নতুন ডেটাবেসের সাথে রিলোড হবে।
                  </div>
                  <button
                    type="button"
                    disabled={isMigrating}
                    onClick={handleMigrateToCustomProject}
                    className="w-full sm:w-auto px-5 py-2.5 bg-linear-to-r from-emerald-700 to-emerald-900 hover:from-emerald-800 hover:to-emerald-950 text-white font-bold rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {isMigrating ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>স্থানান্তর ও সিড হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <Flame className="w-4 h-4 text-amber-300" />
                        <span>প্রজেক্ট সংরক্ষণ ও ডেটাবেস শিফট করুন</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Firestore Security Rules Guidelines Card */}
              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-700" />
                      <span>ফায়ারস্টোর সিকিউরিটি রুলস (Firestore Security Rules)</span>
                    </h4>
                    <p className="text-gray-600 text-xs mt-0.5">
                      আপনার &lsquo;Education Institute Website&rsquo; প্রজেক্টে ডেটা রিড ও রাইট কাজ করার জন্য এই রুলসটি Firebase Console-এ পেস্ট করতে হবে।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const rules = `rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    match /{document=**} {\n      allow read, write: if true;\n    }\n  }\n}`;
                      navigator.clipboard.writeText(rules);
                      setRulesCopied(true);
                      showStatus('রুলস কোড ক্লিপবোর্ডে কপি করা হয়েছে!');
                      setTimeout(() => setRulesCopied(false), 3000);
                    }}
                    className="px-3.5 py-1.5 bg-gray-900 hover:bg-black text-white font-bold rounded-lg flex items-center gap-1.5 transition-colors self-start sm:self-auto"
                  >
                    {rulesCopied ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{rulesCopied ? 'কপি হয়েছে!' : 'রুলস কোড কপি করুন'}</span>
                  </button>
                </div>

                {/* Code Preview Block */}
                <div className="bg-gray-950 text-gray-200 p-3.5 rounded-lg font-mono text-[11px] overflow-x-auto leading-relaxed border border-gray-800">
                  <pre>
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Rajshahi Court College Portal - Full Read & Write
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`}
                  </pre>
                </div>

                {/* 3 Step Instruction */}
                <div className="bg-blue-50/70 border border-blue-200 p-3.5 rounded-lg space-y-2">
                  <h5 className="font-bold text-blue-950 text-xs">কিভাবে আপনার Firebase Console-এ রুলস সেট করবেন:</h5>
                  <ol className="list-decimal list-inside space-y-1 text-[11px] text-blue-900 leading-relaxed font-medium">
                    <li><a href="https://console.firebase.google.com" target="_blank" rel="noreferrer" className="underline font-bold text-blue-700">console.firebase.google.com</a>-এ যান এবং আপনার <strong>&ldquo;Education Institute Website&rdquo;</strong> প্রজেক্ট ওপেন করুন।</li>
                    <li>বাম পাশের মেনু থেকে <strong>Build &gt; Firestore Database</strong>-এ ক্লিক করুন (না থাকলে Create Database চাপুন)।</li>
                    <li>ওপরের <strong>Rules</strong> ট্যাবে ক্লিক করুন।</li>
                    <li>বিদ্যমান কোড মুছে দিয়ে উপরের কপি করা রুলস কোডটি পেস্ট করুন এবং <strong>Publish</strong> বাটনে ক্লিক করুন!</li>
                  </ol>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* In-App Confirmation Modal (Bypasses browser iframe window.confirm blocks) */}
      {confirmDialog && confirmDialog.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0 text-red-600">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-bold text-gray-900">{confirmDialog.title}</h3>
                  <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">{confirmDialog.description}</p>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-5 py-3 border-t border-gray-100 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer transition-colors"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={confirmDialog.onConfirm}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                {confirmDialog.confirmText || 'হ্যাঁ, নিশ্চিত করুন'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
