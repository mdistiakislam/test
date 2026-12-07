import React, { useState, useEffect, useRef } from 'react';
import { 
  fetchSiteSettings, 
  fetchNotices, 
  fetchGoverningPersons, 
  fetchFeatureCards, 
  fetchVideos, 
  fetchImportantLinks,
  fetchCustomPages,
  fetchSliders,
  fetchStudents,
  fetchGalleryPhotos,
  fetchUserRoles,
  fetchNavMenuItems,
  fetchAdminTabs,
  fetchSidebarWidgets,
  fetchMeritoriousStudents,
  fetchStudentRoutines,
  fetchStudentSupplements,
  fetchStudentAssignments
} from './firebase/services';
import { testConnection } from './firebase/config';
import { 
  SiteSettings, 
  NoticeItem, 
  GoverningPerson, 
  FeatureCard, 
  VideoItem, 
  ImportantLink, 
  FeatureCardItem,
  CustomPage,
  SliderItem,
  StudentRecord,
  GalleryPhoto,
  UserRole,
  NavMenuItem,
  AdminTabItem,
  SidebarWidgetSettings,
  MeritoriousStudent,
  StudentRoutine,
  StudentSupplement,
  StudentAssignment
} from './types';
import { 
  defaultSiteSettings, 
  defaultNotices, 
  defaultGoverningPersons, 
  defaultFeatureCards, 
  defaultVideos, 
  defaultImportantLinks,
  defaultSliders,
  defaultStudents,
  defaultGalleryPhotos,
  defaultUserRoles,
  defaultNavMenuItems,
  defaultAdminTabs,
  defaultSidebarWidgets,
  defaultMeritoriousStudents,
  defaultStudentRoutines,
  defaultStudentSupplements,
  defaultStudentAssignments,
  resolveTheme
} from './data/defaultCollegeData';
import { defaultPages } from './data/defaultPagesData';

import { Header } from './components/Header';
import { MarqueeNews } from './components/MarqueeNews';
import { NoticeBoard } from './components/NoticeBoard';
import { FeatureGrid } from './components/FeatureGrid';
import { RecentVideos } from './components/RecentVideos';
import { LocationMap } from './components/LocationMap';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { DynamicPageView } from './components/DynamicPageView';
import { NotFoundPage } from './components/NotFoundPage';
import { StudentPortal } from './components/StudentPortal';
import { GalleryPortal } from './components/GalleryPortal';
import { ContactPageView } from './components/ContactPageView';
import { FacultyStaffSliders } from './components/FacultyStaffSliders';
import { 
  NoticeModal, 
  AllNoticesModal, 
  LeadershipModal, 
  FeatureItemModal, 
  NationalFlagModal 
} from './components/Modals';
import { AdminDashboard } from './admin/AdminDashboard';
import { Lock, EyeOff } from 'lucide-react';

export default function App() {
  // Main Data States
  const [settings, setSettings] = useState<SiteSettings>(defaultSiteSettings);
  const [notices, setNotices] = useState<NoticeItem[]>(defaultNotices);
  const [governingPersons, setGoverningPersons] = useState<GoverningPerson[]>(defaultGoverningPersons);
  const [featureCards, setFeatureCards] = useState<FeatureCard[]>(defaultFeatureCards);
  const [videos, setVideos] = useState<VideoItem[]>(defaultVideos);
  const [importantLinks, setImportantLinks] = useState<ImportantLink[]>(defaultImportantLinks);
  const [pages, setPages] = useState<CustomPage[]>(defaultPages);
  const [sliders, setSliders] = useState<SliderItem[]>(defaultSliders);
  const [students, setStudents] = useState<StudentRecord[]>(defaultStudents);
  const [meritoriousStudents, setMeritoriousStudents] = useState<MeritoriousStudent[]>(defaultMeritoriousStudents);
  const [routines, setRoutines] = useState<StudentRoutine[]>(defaultStudentRoutines);
  const [supplements, setSupplements] = useState<StudentSupplement[]>(defaultStudentSupplements);
  const [assignments, setAssignments] = useState<StudentAssignment[]>(defaultStudentAssignments);
  const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhoto[]>(defaultGalleryPhotos);
  const [userRoles, setUserRoles] = useState<UserRole[]>(defaultUserRoles);
  const [navMenuItems, setNavMenuItems] = useState<NavMenuItem[]>(defaultNavMenuItems);
  const [adminTabs, setAdminTabs] = useState<AdminTabItem[]>(defaultAdminTabs);
  const [sidebarWidgets, setSidebarWidgets] = useState<SidebarWidgetSettings>(defaultSidebarWidgets);
  const [loading, setLoading] = useState(true);

  // Authentication status state (determines whether "পেজ এডিট করুন" button is shown)
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('rcc_admin_authed') === 'true';
  });

  // View Mode: 'home' | 'page' | 'students' | 'gallery' | 'not-found'
  const [viewMode, setViewMode] = useState<'home' | 'page' | 'students' | 'gallery' | 'not-found'>('home');
  const [currentPageSlug, setCurrentPageSlug] = useState<string | null>(null);
  // Slug shown by the in-app 404 view for an unknown clean URL.
  const [notFoundSlug, setNotFoundSlug] = useState<string | null>(null);

  // Transient synthesized page: a card item with no matching real page
  // opens a generated page WITHOUT adding it to the pages list, so the
  // admin Pages tab count never grows from frontend clicks. It becomes a
  // real page only if the admin saves it from the editor (saveCustomPage),
  // after which the effect below clears the transient copy.
  const [transientPage, setTransientPage] = useState<CustomPage | null>(null);
  const [editPageSlugInAdmin, setEditPageSlugInAdmin] = useState<string | null>(null);

  // Modals States
  // Hidden-page notice shown to visitors when they try to open a page the
  // admin hid (isVisible === false). Admin preview bypasses the block.
  const [hiddenPageNotice, setHiddenPageNotice] = useState<string | null>(null);
  const [adminPreviewSlug, setAdminPreviewSlug] = useState<string | null>(null);
  const adminPreviewSlugRef = useRef<string | null>(null);

  // ---------- Clean-URL routing (History API) ----------
  // The site is statically hosted at https://mdistiakislam.github.io/test/
  // (Vite base '/test/'), so every page has a clean URL like
  // /test/faculty-list and /test/ for home. window.history.pushState
  // changes the address bar without reloading. A direct load of a deep
  // link would 404 on GitHub Pages, so public/404.html saves the path and
  // redirects to /test/, where the inline script in index.html restores
  // it before this app reads the pathname.
  // BASE_PATH is '/test' on GitHub Pages and '' when served from root
  // (local dev), derived from the current pathname.
  const BASE_PATH = (typeof window !== 'undefined' &&
    (window.location.pathname === '/test' || window.location.pathname.startsWith('/test/')))
    ? '/test' : '';

  const slugFromPathname = (pathname: string): string => {
    let p = pathname;
    if (BASE_PATH && p.startsWith(BASE_PATH)) p = p.slice(BASE_PATH.length);
    try { p = decodeURIComponent(p); } catch { /* keep raw */ }
    return p.replace(/^\/+|\/+$/g, '');
  };

  const urlForSlug = (slug: string | null): string =>
    slug ? `${BASE_PATH}/${slug}` : `${BASE_PATH}/`;

  // Change the address bar without reloading. pushState never fires a
  // popstate event, so programmatic navigation cannot loop.
  const setUrl = (slug: string | null, replace = false) => {
    const target = urlForSlug(slug);
    if (window.location.pathname === target) return;
    if (replace) window.history.replaceState(null, '', target);
    else window.history.pushState(null, '', target);
  };

  const goHome = (replace = false) => {
    setViewMode('home');
    setCurrentPageSlug(null);
    setAdminPreviewSlug(null);
    adminPreviewSlugRef.current = null;
    setNotFoundSlug(null);
    setUrl(null, replace);
  };

  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);
  const [isAllNoticesOpen, setIsAllNoticesOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<GoverningPerson | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<{ cardTitle: string; item: FeatureCardItem } | null>(null);
  const [isNationalFlagOpen, setIsNationalFlagOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Synchronize login state from localStorage
  const refreshAuthStatus = () => {
    setIsAdminLoggedIn(localStorage.getItem('rcc_admin_authed') === 'true');
  };

  // Load all collection data
  const loadAllData = async () => {
    try {
      const [
        fetchedSettings, 
        fetchedNotices, 
        fetchedPersons, 
        fetchedCards, 
        fetchedVideos, 
        fetchedLinks,
        fetchedPages,
        fetchedSliders,
        fetchedStudents,
        fetchedPhotos,
        fetchedRoles,
        fetchedNav,
        fetchedTabs,
        fetchedWidgets,
        fetchedMerits,
        fetchedRoutines,
        fetchedSups,
        fetchedAsgs
      ] = await Promise.all([
        fetchSiteSettings(),
        fetchNotices(),
        fetchGoverningPersons(),
        fetchFeatureCards(),
        fetchVideos(),
        fetchImportantLinks(),
        fetchCustomPages(),
        fetchSliders(),
        fetchStudents(),
        fetchGalleryPhotos(),
        fetchUserRoles(),
        fetchNavMenuItems(),
        fetchAdminTabs(),
        fetchSidebarWidgets(),
        fetchMeritoriousStudents(),
        fetchStudentRoutines(),
        fetchStudentSupplements(),
        fetchStudentAssignments()
      ]);

      setSettings(fetchedSettings);
      setNotices(fetchedNotices);
      setGoverningPersons(fetchedPersons);
      setFeatureCards(fetchedCards);
      setVideos(fetchedVideos);
      setImportantLinks(fetchedLinks);
      setPages(fetchedPages);
      setSliders(fetchedSliders);
      setStudents(fetchedStudents);
      setGalleryPhotos(fetchedPhotos);
      setUserRoles(fetchedRoles);
      setNavMenuItems(fetchedNav);
      setAdminTabs(fetchedTabs);
      setSidebarWidgets(fetchedWidgets);
      setMeritoriousStudents(fetchedMerits);
      setRoutines(fetchedRoutines);
      setSupplements(fetchedSups);
      setAssignments(fetchedAsgs);
    } catch (err) {
      console.warn('Error loading remote data, using local/fallback defaults', err);
    } finally {
      setLoading(false);
      refreshAuthStatus();
    }
  };

  useEffect(() => {
    // Validate Firestore connection on boot per Firebase guidelines
    testConnection();
    loadAllData();
  }, []);

  // Helper to find a full custom page from a slug or item. Real pages
  // win; the transient synthesized page is only a fallback.
  const findPageBySlug = (slug: string): CustomPage | null => {
    const cleanSlug = slug.replace(/^#/, '');
    const found = pages.find(p => p.slug === cleanSlug || p.id === cleanSlug);
    if (found) return found;

    // Fallback search by title
    const foundByTitle = pages.find(p => p.title.toLowerCase().includes(cleanSlug.toLowerCase()));
    if (foundByTitle) return foundByTitle;

    if (transientPage && (transientPage.slug === cleanSlug || transientPage.id === cleanSlug)) return transientPage;
    if (transientPage && transientPage.title.toLowerCase().includes(cleanSlug.toLowerCase())) return transientPage;

    return null;
  };

  // Once a transient page has been saved as a real page (it then exists
  // in the pages list), drop the transient copy.
  useEffect(() => {
    if (transientPage && pages.some(p => p.slug === transientPage.slug || p.id === transientPage.id)) {
      setTransientPage(null);
    }
  }, [pages, transientPage]);

  // A page is hidden when it exists and isVisible === false. Hidden pages
  // must not open for visitors from any menu, card or link.
  const isHiddenPage = (slug: string): CustomPage | null => {
    const page = findPageBySlug(slug.replace(/^#/, ''));
    return page && page.isVisible === false ? page : null;
  };

  const showHiddenNotice = (page: CustomPage) => {
    setHiddenPageNotice(`"${page.title}" পেজটি বর্তমানে লুকানো আছে। অ্যাডমিন প্যানেল থেকে পেজটি দৃশ্যমান করলে আবার দেখা যাবে।`);
  };

  // Look up a feature-card item by slug (the source of synthesized pages).
  const findFeatureItem = (slug: string): { cardTitle: string; item: FeatureCardItem } | null => {
    for (const card of featureCards) {
      const item = card.items.find(i => (i.url || '').replace(/^#/, '') === slug);
      if (item) return { cardTitle: card.title, item };
    }
    return null;
  };

  // Build the generated page for a card item with no matching real page
  // (same content as the old handleFeatureItemClick synthesis).
  const buildSynthesizedPage = (rawSlug: string, cardTitle: string, label: string): CustomPage => ({
    id: `page-${rawSlug || Date.now()}`,
    slug: rawSlug || `service-${Date.now()}`,
    title: label,
    subtitle: `${cardTitle} সংক্রান্ত বিস্তারিত তথ্যাবলী ও সেবা`,
    category: cardTitle,
    featuredImage: settings.heroImageUrl,
    content: `রাজশাহী কোর্ট কলেজের "${cardTitle}" সেবার আওতাভুক্ত "${label}" বিভাগের পূর্ণাঙ্গ বিবরণী।\n\nশিক্ষার্থীদের পাঠদান, ভর্তি, পরীক্ষা ও একাডেমিক তথ্যাদি নিশ্চিত করার লক্ষ্যে এই বিভাগটি পরিচালিত হয়। যে কোনো প্রয়োজনে কলেজ অফিসে সরাসরি যোগাযোগ করার পরামর্শ দেওয়া হলো।`,
    table: {
      caption: `${label} তথ্য বিবরণী ও সময়সূচি`,
      headers: ['বিবরণ', 'সময় / স্থান', 'দায়িত্বপ্রাপ্ত কর্মকর্তা'],
      rows: [
        ['সেবা প্রদান', 'সকাল ১০:০০ - বিকাল ৩:০০', 'সংশ্লিষ্ট শাখা প্রধান'],
        ['আবেদন প্রক্রিয়া', 'অনলাইন ও অফলাইন উভয় মাধ্যমে', 'অফিস সহকারী'],
        ['সেবা নিষ্পত্তির সময়', '১ থেকে ৩ কার্যদিবস', 'প্রশাসনিক কর্মকর্তা']
      ]
    },
    documents: [
      {
        title: `${label} সংক্রান্ত প্রয়োজনীয় ফরম ও নির্দেশিকা (PDF)`,
        fileUrl: 'https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs/view?usp=sharing',
        size: '580 KB',
        date: '২০২৬-১১-০১'
      }
    ],
    updatedAt: new Date().toISOString()
  });

  // Open a slug: hidden-page check, then a real page, else a synthesized
  // page from a feature-card item, else the in-app 404 view.
  // updateUrl 'push' is for clicks; 'none' when the address bar already
  // shows the slug (popstate / initial load). A blocked hidden page never
  // touches the address bar and never changes the current view.
  const openSlugCore = (slug: string, opts: { preview?: boolean; updateUrl: 'push' | 'none' }): 'opened' | 'blocked' | 'not-found' => {
    const cleanSlug = slug.replace(/^#/, '');
    // One-shot admin preview bypass (set by onNavigateToPage below).
    const isPreview = !!opts.preview || adminPreviewSlugRef.current === cleanSlug;
    if (!isPreview) {
      const hidden = isHiddenPage(cleanSlug);
      if (hidden) {
        showHiddenNotice(hidden);
        return 'blocked';
      }
    }
    adminPreviewSlugRef.current = null;
    setAdminPreviewSlug(isPreview ? cleanSlug : null);
    setHiddenPageNotice(null);
    setNotFoundSlug(null);
    const page = findPageBySlug(cleanSlug);
    if (page) {
      setCurrentPageSlug(page.slug);
      setViewMode('page');
      if (opts.updateUrl === 'push') setUrl(page.slug);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return 'opened';
    }
    const found = findFeatureItem(cleanSlug);
    if (found) {
      const synthesized = buildSynthesizedPage(cleanSlug, found.cardTitle, found.item.label);
      // Open as a TRANSIENT page only — never add it to the pages list.
      if (transientPage?.slug !== synthesized.slug) setTransientPage(synthesized);
      setCurrentPageSlug(synthesized.slug);
      setViewMode('page');
      if (opts.updateUrl === 'push') setUrl(synthesized.slug);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return 'opened';
    }
    // Unknown slug: designed in-app 404 view; the address bar keeps the
    // requested clean URL (it is not silently rewritten to home).
    setCurrentPageSlug(cleanSlug);
    setNotFoundSlug(cleanSlug);
    setViewMode('not-found');
    if (opts.updateUrl === 'push') setUrl(cleanSlug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return 'not-found';
  };

  const handleNavigateToSlug = (slug: string, adminPreview = false) => {
    openSlugCore(slug, { preview: adminPreview, updateUrl: 'push' });
  };

  // Apply a clean URL path (initial deep link + browser back/forward).
  // The URL already shows the slug here, so the address bar is left
  // alone — except a blocked hidden page, which is replaced with home.
  const applyRoute = (pathname: string) => {
    let slug = slugFromPathname(pathname);
    // Legacy hash URLs (#/slug or #slug) → treat as that slug.
    if (!slug && window.location.hash) {
      const h = window.location.hash.replace(/^#\/?/, '');
      if (h) { try { slug = decodeURIComponent(h); } catch { slug = h; } }
    }
    if (!slug) { goHome(true); return; }
    if (slug === 'gallery') {
      setViewMode('gallery');
      setCurrentPageSlug(null);
      setAdminPreviewSlug(null);
      setNotFoundSlug(null);
      return;
    }
    const result = openSlugCore(slug, { updateUrl: 'none' });
    if (result === 'blocked') goHome(true);
  };

  // Always call the latest applyRoute (fresh pages/featureCards) from
  // listeners and effects, so no stale closure can route against old data.
  const applyRouteRef = useRef(applyRoute);
  useEffect(() => { applyRouteRef.current = applyRoute; });

  // Browser back/forward. pushState/replaceState never fire popstate, so
  // programmatic navigation cannot loop back into this handler.
  useEffect(() => {
    const onPopState = () => applyRouteRef.current(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Deep link on first load: only after the data has loaded, so
  // findPageBySlug sees the real pages and does not synthesize a transient
  // page for a real page that simply hasn't loaded yet.
  const initialRouteAppliedRef = useRef(false);
  useEffect(() => {
    if (!loading && !initialRouteAppliedRef.current) {
      initialRouteAppliedRef.current = true;
      applyRouteRef.current(window.location.pathname);
    }
  }, [loading]);

  const handleFeatureItemClick = (cardTitle: string, item: FeatureCardItem) => {
    const rawSlug = item.url ? item.url.replace(/^#/, '') : '';

    // Check if it should route to students portal
    if (rawSlug === 'students' || rawSlug === 'student-database' || item.label.includes('স্টুডেন্ট ডাটাবেজ')) {
      const hidden = isHiddenPage('student-roster');
      if (hidden) {
        showHiddenNotice(hidden);
        return;
      }
      setHiddenPageNotice(null);
      setCurrentPageSlug('student-roster');
      setViewMode('students');
      setUrl('student-roster');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const matchedPage = findPageBySlug(rawSlug);

    if (matchedPage) {
      if (matchedPage.isVisible === false) {
        showHiddenNotice(matchedPage);
        return;
      }
      setHiddenPageNotice(null);
      setAdminPreviewSlug(null);
      setCurrentPageSlug(matchedPage.slug);
      setViewMode('page');
      setUrl(matchedPage.slug);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Synthesize a rich dynamic page on the fly so no link ever feels empty or broken!
      const synthesizedPage = buildSynthesizedPage(rawSlug, cardTitle, item.label);

      // Open as a TRANSIENT page only — never prepend to the pages list,
      // so repeated clicks on the same item cannot grow the Pages count.
      // Reuse the existing transient copy for the same slug.
      if (transientPage?.slug !== synthesizedPage.slug) {
        setTransientPage(synthesizedPage);
      }
      setCurrentPageSlug(synthesizedPage.slug);
      setViewMode('page');
      setUrl(synthesizedPage.slug);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavigate = (sectionOrSlug: string) => {
    switch (sectionOrSlug) {
      case 'home':
        // Back to home: address bar goes back to /test/.
        goHome();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'notices':
        // Notices open a modal only — the page URL must not change.
        setIsAllNoticesOpen(true);
        break;
      case 'gallery':
        setViewMode('gallery');
        setCurrentPageSlug(null);
        setNotFoundSlug(null);
        setUrl('gallery');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'students':
        handleNavigateToSlug('student-roster');
        break;
      case 'result':
        handleNavigateToSlug('online-results');
        break;
      case 'contact':
        handleNavigateToSlug('contact');
        break;
      case 'about':
        handleNavigateToSlug('about-college');
        break;
      case 'teachers':
        handleNavigateToSlug('faculty-list');
        break;
      case 'academic':
        handleNavigateToSlug('hsc');
        break;
      case 'admission':
        handleNavigateToSlug('apply-online');
        break;
      default:
        handleNavigateToSlug(sectionOrSlug);
    }
  };

  const currentPage = (viewMode === 'page' && currentPageSlug) ? findPageBySlug(currentPageSlug) : null;

  // Website theme (admin Settings → "ওয়েবসাইট থিম কালার"). The preset /
  // custom colours become CSS variables on the app root; the main chrome
  // surfaces (Header, heroes, primary buttons, NoticeBoard, Footer) read
  // them via var(--theme-primary) / var(--theme-dark) / var(--theme-accent).
  const theme = resolveTheme(settings);
  const themeVars = {
    '--theme-primary': theme.primary,
    '--theme-dark': theme.dark,
    '--theme-accent': theme.accent,
  } as React.CSSProperties;

  return (
    <div style={themeVars} className="min-h-screen flex flex-col bg-[#f0f2f5] text-gray-800 antialiased selection:bg-[var(--theme-primary)] selection:text-white">
      {/* Top Banner, 5-Second Slider & Navigation with Reorderable Menus */}
      <Header
        settings={settings}
        sliders={sliders}
        menuItems={navMenuItems}
        onOpenAdmin={() => {
          setEditPageSlugInAdmin(currentPageSlug);
          setIsAdminOpen(true);
        }}
        onNavigate={handleNavigate}
        isAdminLoggedIn={isAdminLoggedIn}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-2 sm:px-4 py-4">
        {/* Hidden-page notice for visitors */}
        {hiddenPageNotice && (
          <div className="mb-4 p-3.5 rounded-lg border border-[var(--theme-accent)] bg-[color-mix(in_srgb,var(--theme-accent)_8%,white)] text-[color-mix(in_srgb,var(--theme-accent)_70%,black)] text-xs sm:text-sm flex items-start gap-2.5 shadow-xs">
            <EyeOff className="w-4 h-4 mt-0.5 shrink-0 text-[var(--theme-accent)]" />
            <span className="flex-1 font-medium">{hiddenPageNotice}</span>
            <button
              type="button"
              onClick={() => setHiddenPageNotice(null)}
              className="shrink-0 px-2 py-0.5 rounded bg-white border border-[var(--theme-accent)] text-[color-mix(in_srgb,var(--theme-accent)_70%,black)] font-bold text-xs hover:bg-[color-mix(in_srgb,var(--theme-accent)_12%,white)] cursor-pointer"
              aria-label="বন্ধ করুন"
            >
              ✕
            </button>
          </div>
        )}
        {/* Latest Notices Scrolling One-by-One Ticker & Campus Photo Banner */}
        <MarqueeNews
          settings={settings}
          notices={notices}
          onSelectNotice={(notice) => setSelectedNotice(notice)}
          onViewAllNews={() => setIsAllNoticesOpen(true)}
        />

        {/* 2-Column Institutional Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-3">
          {/* Left / Center Main Content (8 cols on lg) */}
          <section className="lg:col-span-8 flex flex-col">
            {viewMode === 'gallery' ? (
              /* Dedicated Photo & Video Media Gallery */
              <GalleryPortal
                photos={galleryPhotos}
                videos={videos}
                onBack={() => goHome()}
              />
            ) : (currentPageSlug === 'contact' || currentPageSlug === 'office-contact') ? (
              /* Dedicated Contact & Helpdesk Page with Editable Table & Inquiry Form */
              <ContactPageView
                settings={settings}
                page={currentPage}
                isLoggedIn={isAdminLoggedIn}
                onBack={() => goHome()}
                onEditPage={(p) => {
                  setEditPageSlugInAdmin(p.slug);
                  setIsAdminOpen(true);
                }}
              />
            ) : (
              currentPageSlug === 'student-roster' ||
              currentPageSlug === 'meritorious-students' ||
              currentPageSlug === 'class-routines' ||
              currentPageSlug === 'study-supplements' ||
              currentPageSlug === 'student-assignments' ||
              currentPageSlug === 'online-results' ||
              viewMode === 'students'
            ) && !(currentPage && currentPage.isVisible === false && adminPreviewSlug !== currentPage.slug) ? (
              /* Dedicated Individual Student Sub-Pages */
              <StudentPortal
                students={students}
                meritoriousStudents={meritoriousStudents}
                routines={routines}
                supplements={supplements}
                assignments={assignments}
                onBack={() => goHome()}
                onOpenAdmin={() => {
                  setEditPageSlugInAdmin(currentPageSlug || 'student-roster');
                  setIsAdminOpen(true);
                }}
                isLoggedIn={isAdminLoggedIn}
                initialTab={
                  currentPageSlug === 'student-roster' ? 'roster' :
                  currentPageSlug === 'meritorious-students' ? 'meritorious' :
                  currentPageSlug === 'class-routines' ? 'routines' :
                  currentPageSlug === 'study-supplements' ? 'supplements' :
                  currentPageSlug === 'student-assignments' ? 'assignments' :
                  currentPageSlug === 'online-results' ? 'result' :
                  'roster'
                }
                pageMeta={currentPage}
                onEditPage={(p) => {
                  setEditPageSlugInAdmin(p.slug);
                  setIsAdminOpen(true);
                }}
                standalone
              />
            ) : viewMode === 'not-found' ? (
              /* Designed in-app 404 for an unknown clean URL — the address
                 bar keeps the requested URL. */
              <NotFoundPage
                slug={notFoundSlug || currentPageSlug || ''}
                pages={pages}
                onHome={() => goHome()}
                onNavigate={handleNavigateToSlug}
              />
            ) : currentPage ? (
              /* Dedicated Full Dynamic Page View (with 'পেজ এডিট করুন' gated by isLoggedIn) */
              /* A hidden page never renders its content for visitors — only
                 an admin preview (via "ওয়েবসাইটে দেখুন") may open it. */
              currentPage.isVisible === false && adminPreviewSlug !== currentPage.slug ? (
                <div className="w-full bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden mb-8 p-8 text-center">
                  <EyeOff className="w-10 h-10 mx-auto text-[var(--theme-accent)] mb-3" />
                  <h2 className="text-base sm:text-lg font-bold text-gray-900 font-serif">এই পেজটি বর্তমানে লুকানো আছে</h2>
                  <p className="text-xs sm:text-sm text-gray-600 mt-2">
                    "{currentPage.title}" পেজটি অ্যাডমিন প্যানেল থেকে লুকানো হয়েছে। পেজটি দৃশ্যমান করা হলে আবার দেখা যাবে।
                  </p>
                  <button
                    type="button"
                    onClick={() => goHome()}
                    className="mt-4 px-4 py-2 bg-[var(--theme-primary)] hover:opacity-90 text-white rounded-lg text-xs font-bold cursor-pointer"
                  >
                    ← হোমে ফিরে যান
                  </button>
                </div>
              ) : (
                <DynamicPageView
                  page={currentPage}
                  isLoggedIn={isAdminLoggedIn}
                  onBack={() => goHome()}
                  onEditPage={(p) => {
                    setEditPageSlugInAdmin(p.slug);
                    setIsAdminOpen(true);
                  }}
                />
              )
            ) : (
              /* Home Page Screen Matching the User's Screenshot */
              <>
                {/* Notice Board */}
                <NoticeBoard
                  notices={notices}
                  onSelectNotice={(notice) => setSelectedNotice(notice)}
                  onViewAllNotices={() => setIsAllNoticesOpen(true)}
                />

                {/* 15 Feature Cards (Each Item Links Directly to its Dedicated Page!) */}
                <FeatureGrid
                  cards={featureCards}
                  pages={pages}
                  onSelectItem={handleFeatureItemClick}
                />

                {/* Teachers and Staff Dual Sliders right before Recent Videos */}
                <FacultyStaffSliders
                  persons={governingPersons}
                  onNavigate={handleNavigateToSlug}
                  onSelectPerson={(person) => setSelectedPerson(person)}
                />

                {/* Recent Video 2x2 Grid */}
                <RecentVideos videos={videos} />

                {/* Our Location Map */}
                <LocationMap settings={settings} />
              </>
            )}
          </section>

          {/* Right Sidebar (4 cols on lg) with Custom Widget Settings */}
          <aside className="lg:col-span-4 flex flex-col">
            <Sidebar
              governingPersons={governingPersons}
              importantLinks={importantLinks}
              widgetSettings={sidebarWidgets}
              onSelectPerson={(person) => setSelectedPerson(person)}
              onOpenNationalFlagModal={() => setIsNationalFlagOpen(true)}
            />
          </aside>
        </div>
      </main>

      {/* Footer */}
      <Footer
        settings={settings}
        onOpenAdmin={() => {
          setEditPageSlugInAdmin(currentPageSlug);
          setIsAdminOpen(true);
        }}
      />

      {/* Floating College Login Button */}
      <button
        onClick={() => {
          setEditPageSlugInAdmin(currentPageSlug);
          setIsAdminOpen(true);
        }}
        className="fixed bottom-6 left-6 z-40 px-3.5 py-2 bg-[var(--theme-dark)] hover:opacity-90 text-white rounded-full flex items-center space-x-2 shadow-xl border border-[var(--theme-primary)] text-xs font-semibold backdrop-blur-xs transition-all hover:scale-105"
        title="কলেজ লগইন ও ম্যানেজমেন্ট পোর্টাল"
      >
        <Lock className="w-4 h-4 text-[var(--theme-accent)]" />
        <span className="hidden sm:inline">কলেজ লগইন</span>
        {isAdminLoggedIn && (
          <span className="w-2 h-2 rounded-full bg-[var(--theme-accent)] ring-2 ring-white animate-pulse"></span>
        )}
      </button>

      {/* Interactive Modals */}
      <NoticeModal
        notice={selectedNotice}
        onClose={() => setSelectedNotice(null)}
      />

      <AllNoticesModal
        notices={notices}
        isOpen={isAllNoticesOpen}
        onClose={() => setIsAllNoticesOpen(false)}
        onSelectNotice={(n) => setSelectedNotice(n)}
      />

      <LeadershipModal
        person={selectedPerson}
        onClose={() => setSelectedPerson(null)}
      />

      <FeatureItemModal
        cardTitle={selectedFeature?.cardTitle || null}
        item={selectedFeature?.item || null}
        onClose={() => setSelectedFeature(null)}
      />

      <NationalFlagModal
        isOpen={isNationalFlagOpen}
        onClose={() => setIsNationalFlagOpen(false)}
      />

      {/* Comprehensive College Master Admin Dashboard */}
      {isAdminOpen && (
        <AdminDashboard
          settings={settings}
          notices={notices}
          governingPersons={governingPersons}
          featureCards={featureCards}
          videos={videos}
          importantLinks={importantLinks}
          pages={pages}
          sliders={sliders}
          students={students}
          meritoriousStudents={meritoriousStudents}
          routines={routines}
          supplements={supplements}
          assignments={assignments}
          galleryPhotos={galleryPhotos}
          userRoles={userRoles}
          navMenuItems={navMenuItems}
          adminTabs={adminTabs}
          sidebarWidgets={sidebarWidgets}
          initialEditSlug={editPageSlugInAdmin}
          transientPage={transientPage}
          onAuthChange={(isAuthed) => {
            setIsAdminLoggedIn(isAuthed);
          }}
          onRefreshData={() => {
            loadAllData();
            refreshAuthStatus();
          }}
          onClose={() => {
            setIsAdminOpen(false);
            setEditPageSlugInAdmin(null);
            refreshAuthStatus();
          }}
          onNavigateToPage={(slug) => {
            // Admin "ওয়েবসাইটে দেখুন" preview: open even a hidden page,
            // once, for this admin only.
            adminPreviewSlugRef.current = slug.replace(/^#/, '');
            handleNavigateToSlug(slug, true);
            setIsAdminOpen(false);
          }}
        />
      )}
    </div>
  );
}
