import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  onSnapshot,
  getFirestore as getFirestoreInstance
} from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import { db, auth, googleProvider, CustomFirebaseConfig, saveCustomFirebaseConfig } from './config';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import { handleFirestoreError, OperationType } from './errors';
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
  NavMenuItem,
  AdminTabItem,
  SidebarWidgetSettings,
  MeritoriousStudent,
  StudentRoutine,
  StudentSupplement,
  StudentAssignment
} from '../types';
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
  defaultStudentAssignments
} from '../data/defaultCollegeData';
import { defaultPages } from '../data/defaultPagesData';

// Local storage backup keys for seamless preview resiliency
const STORAGE_PREFIX = 'rcc_';

function getLocal<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(STORAGE_PREFIX + key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.error('Local storage write failed', e);
  }
}

// ================= Merge-over-defaults + deleted-item guard =================
// Bug fix (admin edit made all other sections disappear): several list
// fetchers used to return ONLY the Firestore docs and overwrite the local
// cache with that short list, so defaults that were never saved to
// Firestore vanished after any refresh. Now Firestore docs are merged
// OVER the built-in defaults (Firestore wins per item, unsaved defaults
// stay). Ids the admin deliberately deleted are recorded in localStorage
// so a merge never resurrects them.
const DELETED_PREFIX = 'rcc_deleted_';

function getDeletedIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(DELETED_PREFIX + key);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function recordDeletedId(key: string, id: string): void {
  try {
    const ids = new Set(getDeletedIds(key));
    if (id) ids.add(id);
    localStorage.setItem(DELETED_PREFIX + key, JSON.stringify([...ids]));
  } catch (e) {
    console.error('Deleted-ids write failed', e);
  }
}

function mergeWithDefaults<T extends { id: string }>(defaults: T[], remote: T[], deletedKey?: string): T[] {
  const deleted = new Set(deletedKey ? getDeletedIds(deletedKey) : []);
  const byId = new Map(remote.filter(r => !deleted.has(r.id)).map(r => [r.id, r] as [string, T]));
  const merged = defaults.filter(d => !deleted.has(d.id)).map(d => byId.get(d.id) ?? d);
  for (const r of remote) {
    if (!deleted.has(r.id) && !merged.some(m => m.id === r.id)) merged.push(r);
  }
  return merged;
}

// Pages are matched by id OR slug (Firestore docs are stored under
// page.id, which is not always the same as the slug).
function mergePagesWithDefaults(defaults: CustomPage[], remote: CustomPage[]): CustomPage[] {
  const deleted = new Set(getDeletedIds('pages'));
  const byKey = new Map<string, CustomPage>();
  for (const r of remote) {
    if (deleted.has(r.id) || (r.slug && deleted.has(r.slug))) continue;
    byKey.set(r.id, r);
    if (r.slug) byKey.set('slug:' + r.slug, r);
  }
  const merged = defaults
    .filter(d => !deleted.has(d.id) && !deleted.has(d.slug))
    .map(d => byKey.get(d.id) ?? (d.slug ? byKey.get('slug:' + d.slug) : undefined) ?? d);
  for (const r of remote) {
    if (deleted.has(r.id) || (r.slug && deleted.has(r.slug))) continue;
    if (!merged.some(m => m.id === r.id || (r.slug && m.slug === r.slug))) merged.push(r);
  }
  return merged;
}

// ================= Site Settings =================
// Iconify logo URLs saved with the old colon format (lucide:name) 404;
// the API needs a slash (lucide/name). Normalize so a settings doc or
// cache saved before the fix does not bring the broken logo back.
function normalizeLogoUrls(settings: SiteSettings): SiteSettings {
  const fix = (url?: string) =>
    url ? url.replace('api.iconify.design/lucide:', 'api.iconify.design/lucide/') : url;
  return {
    ...settings,
    logoUrl: fix(settings.logoUrl),
    menuLogoUrl: fix(settings.menuLogoUrl),
    crestUrl: fix(settings.crestUrl),
  };
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const path = 'site_settings/general';
  try {
    const docRef = doc(db, 'site_settings', 'general');
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as SiteSettings;
      // Merge over defaults so a settings doc saved before a new field
      // (e.g. loginInstruction) existed does not drop that field.
      const merged: SiteSettings = normalizeLogoUrls({ ...defaultSiteSettings, ...data });
      setLocal('settings', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Firestore fetch settings failed, using cache/defaults:', err);
  }
  return normalizeLogoUrls({ ...defaultSiteSettings, ...getLocal<SiteSettings>('settings', defaultSiteSettings) });
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  setLocal('settings', settings);
  const path = 'site_settings/general';
  try {
    const docRef = doc(db, 'site_settings', 'general');
    await setDoc(docRef, { ...settings, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore write warning:', err);
    // Don't throw for local dev experience if unauthenticated, local storage has the state
  }
}

// ================= Notices =================
export async function fetchNotices(): Promise<NoticeItem[]> {
  const path = 'notices';
  try {
    const colRef = collection(db, 'notices');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const list: NoticeItem[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...(d.data() as Omit<NoticeItem, 'id'>) });
      });
      const merged = mergeWithDefaults(defaultNotices, list, 'notices');
      setLocal('notices', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Firestore fetch notices failed, using cache/defaults:', err);
  }
  return mergeWithDefaults(defaultNotices, getLocal<NoticeItem[]>('notices', []), 'notices');
}

export async function saveNotice(notice: NoticeItem): Promise<void> {
  const current = getLocal<NoticeItem[]>('notices', defaultNotices);
  const existingIdx = current.findIndex(n => n.id === notice.id);
  let updated: NoticeItem[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = notice;
  } else {
    updated = [notice, ...current];
  }
  setLocal('notices', updated);

  try {
    const docRef = doc(db, 'notices', notice.id);
    await setDoc(docRef, notice, { merge: true });
  } catch (err) {
    console.warn('Firestore save notice warning:', err);
  }
}

export async function deleteNoticeById(id: string): Promise<void> {
  recordDeletedId('notices', id);
  const current = getLocal<NoticeItem[]>('notices', defaultNotices);
  const updated = current.filter(n => n.id !== id);
  setLocal('notices', updated);

  try {
    const docRef = doc(db, 'notices', id);
    await deleteDoc(docRef);
  } catch (err) {
    console.warn('Firestore delete notice warning:', err);
  }
}

// ================= Governing Body & Leadership =================
export async function fetchGoverningPersons(): Promise<GoverningPerson[]> {
  try {
    const colRef = collection(db, 'governing_body');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const list: GoverningPerson[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...(d.data() as Omit<GoverningPerson, 'id'>) });
      });
      list.sort((a, b) => a.order - b.order);
      const merged = mergeWithDefaults(defaultGoverningPersons, list, 'governing_body');
      setLocal('governing_body', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Firestore fetch leadership failed, using cache/defaults:', err);
  }
  return mergeWithDefaults(defaultGoverningPersons, getLocal<GoverningPerson[]>('governing_body', []), 'governing_body');
}

export async function saveGoverningPerson(person: GoverningPerson): Promise<void> {
  const current = getLocal<GoverningPerson[]>('governing_body', defaultGoverningPersons);
  const existingIdx = current.findIndex(p => p.id === person.id);
  let updated: GoverningPerson[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = person;
  } else {
    updated = [...current, person];
  }
  setLocal('governing_body', updated);

  try {
    const docRef = doc(db, 'governing_body', person.id);
    await setDoc(docRef, person, { merge: true });
  } catch (err) {
    console.warn('Firestore save leadership warning:', err);
  }
}

export async function deleteGoverningPersonById(id: string): Promise<void> {
  recordDeletedId('governing_body', id);
  const current = getLocal<GoverningPerson[]>('governing_body', defaultGoverningPersons);
  setLocal('governing_body', current.filter(p => p.id !== id));
  try {
    await deleteDoc(doc(db, 'governing_body', id));
  } catch (err) {
    console.warn('Firestore delete leadership warning:', err);
  }
}

// ================= 15 Feature Cards =================
// Student-menu card (শিক্ষার্থী কর্নার ও ডিজিটাল সেবা) is guaranteed to
// exist: if an already-deployed Firestore feature_cards collection does
// not contain it yet, it is injected here (same pattern as the master
// dev-user injection in fetchUserRoles) and written back to Firestore +
// localStorage, so the live site shows it without a manual re-seed.
function ensureStudentMenuCard(list: FeatureCard[]): FeatureCard[] {
  const card = defaultFeatureCards.find(c => c.slug === 'student-menu');
  if (!card) return list;
  if (list.some(c => c.slug === 'student-menu')) return list;
  const withCard = [...list, card];
  withCard.sort((a, b) => a.order - b.order);
  return withCard;
}

export async function fetchFeatureCards(): Promise<FeatureCard[]> {
  try {
    const colRef = collection(db, 'feature_cards');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const list: FeatureCard[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...(d.data() as Omit<FeatureCard, 'id'>) });
      });
      list.sort((a, b) => a.order - b.order);
      const withCard = ensureStudentMenuCard(list);
      setLocal('feature_cards', withCard);
      if (withCard.length !== list.length) {
        // Persist the injected student-menu card to Firestore (best effort).
        try {
          const injected = withCard.find(c => c.slug === 'student-menu');
          if (injected) await setDoc(doc(db, 'feature_cards', injected.id), injected, { merge: true });
        } catch (err) {
          console.warn('Firestore save student-menu card warning:', err);
        }
      }
      return withCard;
    }
  } catch (err) {
    console.warn('Firestore fetch feature cards failed:', err);
  }
  const local = ensureStudentMenuCard(getLocal<FeatureCard[]>('feature_cards', defaultFeatureCards));
  setLocal('feature_cards', local);
  return local;
}

export async function saveFeatureCard(card: FeatureCard): Promise<void> {
  const current = getLocal<FeatureCard[]>('feature_cards', defaultFeatureCards);
  const existingIdx = current.findIndex(c => c.id === card.id);
  let updated: FeatureCard[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = card;
  } else {
    updated = [...current, card];
  }
  setLocal('feature_cards', updated);

  try {
    const docRef = doc(db, 'feature_cards', card.id);
    await setDoc(docRef, card, { merge: true });
  } catch (err) {
    console.warn('Firestore save card warning:', err);
  }
}

// ================= Videos =================
export async function fetchVideos(): Promise<VideoItem[]> {
  try {
    const colRef = collection(db, 'videos');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const list: VideoItem[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...(d.data() as Omit<VideoItem, 'id'>) });
      });
      list.sort((a, b) => a.order - b.order);
      const merged = mergeWithDefaults(defaultVideos, list, 'videos');
      setLocal('videos', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Firestore fetch videos failed:', err);
  }
  return mergeWithDefaults(defaultVideos, getLocal<VideoItem[]>('videos', []), 'videos');
}

export async function saveVideo(video: VideoItem): Promise<void> {
  const current = getLocal<VideoItem[]>('videos', defaultVideos);
  const existingIdx = current.findIndex(v => v.id === video.id);
  let updated: VideoItem[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = video;
  } else {
    updated = [...current, video];
  }
  setLocal('videos', updated);

  try {
    const docRef = doc(db, 'videos', video.id);
    await setDoc(docRef, video, { merge: true });
  } catch (err) {
    console.warn('Firestore save video warning:', err);
  }
}

export async function deleteVideoById(id: string): Promise<void> {
  recordDeletedId('videos', id);
  const current = getLocal<VideoItem[]>('videos', defaultVideos);
  setLocal('videos', current.filter(v => v.id !== id));
  try {
    await deleteDoc(doc(db, 'videos', id));
  } catch (err) {
    console.warn('Firestore delete video warning:', err);
  }
}

// ================= Important Links =================
export async function fetchImportantLinks(): Promise<ImportantLink[]> {
  try {
    const colRef = collection(db, 'important_links');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const list: ImportantLink[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...(d.data() as Omit<ImportantLink, 'id'>) });
      });
      list.sort((a, b) => a.order - b.order);
      const merged = mergeWithDefaults(defaultImportantLinks, list, 'important_links');
      setLocal('important_links', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Firestore fetch links failed:', err);
  }
  return mergeWithDefaults(defaultImportantLinks, getLocal<ImportantLink[]>('important_links', []), 'important_links');
}

export async function saveImportantLink(link: ImportantLink): Promise<void> {
  const current = getLocal<ImportantLink[]>('important_links', defaultImportantLinks);
  const existingIdx = current.findIndex(l => l.id === link.id);
  let updated: ImportantLink[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = link;
  } else {
    updated = [...current, link];
  }
  setLocal('important_links', updated);

  try {
    const docRef = doc(db, 'important_links', link.id);
    await setDoc(docRef, link, { merge: true });
  } catch (err) {
    console.warn('Firestore save link warning:', err);
  }
}

export async function deleteImportantLinkById(id: string): Promise<void> {
  recordDeletedId('important_links', id);
  const current = getLocal<ImportantLink[]>('important_links', defaultImportantLinks);
  setLocal('important_links', current.filter(l => l.id !== id));
  try {
    await deleteDoc(doc(db, 'important_links', id));
  } catch (err) {
    console.warn('Firestore delete link warning:', err);
  }
}

// ================= Sanitization & Normalization for Firestore =================
/**
 * Sanitizes any data payload for Firestore setDoc/updateDoc:
 * 1. Strips any keys with `undefined` values.
 * 2. Recursively transforms nested arrays into arrays of objects (e.g. string[][] -> [{ cells: string[] }])
 *    because Cloud Firestore strictly forbids nested arrays (arrays containing arrays).
 */
export function sanitizeForFirestore<T>(data: T): T {
  if (data === null || data === undefined) {
    return null as any;
  }
  if (Array.isArray(data)) {
    return data.map(item => {
      if (Array.isArray(item)) {
        return { cells: sanitizeForFirestore(item) };
      }
      return sanitizeForFirestore(item);
    }) as any;
  }
  if (typeof data === 'object') {
    const cleanObj: Record<string, any> = {};
    for (const [k, v] of Object.entries(data)) {
      if (v !== undefined) {
        cleanObj[k] = sanitizeForFirestore(v);
      }
    }
    return cleanObj as T;
  }
  return data;
}

/**
 * Normalizes custom page data retrieved from Firestore back to TypeScript model:
 * Unwraps `{ cells: string[] }` inside table.rows back to `string[][]`.
 */
export function normalizePageFromFirestore(data: any): CustomPage {
  if (!data) return data;
  const page: CustomPage = { ...data };
  if (page.table && Array.isArray(page.table.rows)) {
    page.table = {
      ...page.table,
      rows: page.table.rows.map((rowItem: any) => {
        if (rowItem && Array.isArray(rowItem.cells)) {
          return rowItem.cells;
        }
        if (Array.isArray(rowItem)) {
          return rowItem;
        }
        return [];
      })
    };
  }
  return page;
}

// ================= Dynamic Custom Pages =================
export async function fetchCustomPages(): Promise<CustomPage[]> {
  try {
    const colRef = collection(db, 'pages');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const list: CustomPage[] = [];
      snap.forEach(d => {
        list.push(normalizePageFromFirestore({ id: d.id, ...d.data() }));
      });
      const merged = mergePagesWithDefaults(defaultPages, list);
      setLocal('pages', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Firestore fetch pages failed:', err);
  }
  return mergePagesWithDefaults(defaultPages, getLocal<CustomPage[]>('pages', []).map(normalizePageFromFirestore));
}

export async function saveCustomPage(page: CustomPage): Promise<void> {
  // Re-saving a page un-deletes it (e.g. admin recreates a deleted page).
  try {
    const ids = new Set(getDeletedIds('pages'));
    ids.delete(page.id);
    if (page.slug) ids.delete(page.slug);
    localStorage.setItem(DELETED_PREFIX + 'pages', JSON.stringify([...ids]));
  } catch { /* ignore */ }
  const current = getLocal<CustomPage[]>('pages', defaultPages);
  const existingIdx = current.findIndex(p => p.id === page.id || p.slug === page.slug);
  let updated: CustomPage[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = page;
  } else {
    updated = [...current, page];
  }
  setLocal('pages', updated);

  try {
    const docRef = doc(db, 'pages', page.id || page.slug);
    const sanitized = sanitizeForFirestore({
      ...page,
      updatedAt: new Date().toISOString()
    });
    await setDoc(docRef, sanitized, { merge: true });
  } catch (err) {
    console.warn('Firestore save page warning:', err);
  }
}

export async function deleteCustomPage(id: string): Promise<void> {
  const current = getLocal<CustomPage[]>('pages', defaultPages);
  const doomed = current.find(p => p.id === id || p.slug === id);
  recordDeletedId('pages', id);
  if (doomed?.slug) recordDeletedId('pages', doomed.slug);
  if (doomed?.id) recordDeletedId('pages', doomed.id);
  const updated = current.filter(p => p.id !== id && p.slug !== id);
  setLocal('pages', updated);

  try {
    const docRef = doc(db, 'pages', id);
    await deleteDoc(docRef);
  } catch (err) {
    console.warn('Firestore delete page warning:', err);
  }
}

// ================= Sliders =================
export async function fetchSliders(): Promise<SliderItem[]> {
  try {
    const colRef = collection(db, 'sliders');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const list: SliderItem[] = [];
      snap.forEach(d => list.push({ id: d.id, ...(d.data() as Omit<SliderItem, 'id'>) }));
      list.sort((a, b) => a.order - b.order);
      const merged = mergeWithDefaults(defaultSliders, list, 'sliders');
      setLocal('sliders', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Firestore fetch sliders failed:', err);
  }
  return mergeWithDefaults(defaultSliders, getLocal<SliderItem[]>('sliders', []), 'sliders');
}

export async function saveSlider(slider: SliderItem): Promise<void> {
  const current = getLocal<SliderItem[]>('sliders', defaultSliders);
  const existingIdx = current.findIndex(s => s.id === slider.id);
  let updated: SliderItem[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = slider;
  } else {
    updated = [...current, slider];
  }
  setLocal('sliders', updated);
  try {
    await setDoc(doc(db, 'sliders', slider.id), slider, { merge: true });
  } catch (err) {
    console.warn('Firestore save slider warning:', err);
  }
}

export async function deleteSlider(id: string): Promise<void> {
  recordDeletedId('sliders', id);
  const current = getLocal<SliderItem[]>('sliders', defaultSliders);
  const updated = current.filter(s => s.id !== id);
  setLocal('sliders', updated);
  try {
    await deleteDoc(doc(db, 'sliders', id));
  } catch (err) {
    console.warn('Firestore delete slider warning:', err);
  }
}

// ================= Students =================
export async function fetchStudents(): Promise<StudentRecord[]> {
  try {
    const colRef = collection(db, 'students');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const list: StudentRecord[] = [];
      snap.forEach(d => list.push({ id: d.id, ...(d.data() as Omit<StudentRecord, 'id'>) }));
      const merged = mergeWithDefaults(defaultStudents, list, 'students');
      setLocal('students', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Firestore fetch students failed:', err);
  }
  return mergeWithDefaults(defaultStudents, getLocal<StudentRecord[]>('students', []), 'students');
}

export async function saveStudent(student: StudentRecord): Promise<void> {
  const current = getLocal<StudentRecord[]>('students', defaultStudents);
  const existingIdx = current.findIndex(s => s.id === student.id);
  let updated: StudentRecord[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = student;
  } else {
    updated = [student, ...current];
  }
  setLocal('students', updated);
  try {
    await setDoc(doc(db, 'students', student.id), student, { merge: true });
  } catch (err) {
    console.warn('Firestore save student warning:', err);
  }
}

export async function deleteStudent(id: string): Promise<void> {
  recordDeletedId('students', id);
  const current = getLocal<StudentRecord[]>('students', defaultStudents);
  const updated = current.filter(s => s.id !== id);
  setLocal('students', updated);
  try {
    await deleteDoc(doc(db, 'students', id));
  } catch (err) {
    console.warn('Firestore delete student warning:', err);
  }
}

// ================= Gallery Photos =================
export async function fetchGalleryPhotos(): Promise<GalleryPhoto[]> {
  try {
    const colRef = collection(db, 'gallery_photos');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const list: GalleryPhoto[] = [];
      snap.forEach(d => list.push({ id: d.id, ...(d.data() as Omit<GalleryPhoto, 'id'>) }));
      const merged = mergeWithDefaults(defaultGalleryPhotos, list, 'gallery_photos');
      setLocal('gallery_photos', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Firestore fetch gallery failed:', err);
  }
  return mergeWithDefaults(defaultGalleryPhotos, getLocal<GalleryPhoto[]>('gallery_photos', []), 'gallery_photos');
}

export async function saveGalleryPhoto(photo: GalleryPhoto): Promise<void> {
  const current = getLocal<GalleryPhoto[]>('gallery_photos', defaultGalleryPhotos);
  const existingIdx = current.findIndex(p => p.id === photo.id);
  let updated: GalleryPhoto[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = photo;
  } else {
    updated = [photo, ...current];
  }
  setLocal('gallery_photos', updated);
  try {
    await setDoc(doc(db, 'gallery_photos', photo.id), photo, { merge: true });
  } catch (err) {
    console.warn('Firestore save photo warning:', err);
  }
}

export async function deleteGalleryPhoto(id: string): Promise<void> {
  recordDeletedId('gallery_photos', id);
  const current = getLocal<GalleryPhoto[]>('gallery_photos', defaultGalleryPhotos);
  const updated = current.filter(p => p.id !== id);
  setLocal('gallery_photos', updated);
  try {
    await deleteDoc(doc(db, 'gallery_photos', id));
  } catch (err) {
    console.warn('Firestore delete photo warning:', err);
  }
}

// ================= User Roles (RBAC) =================
// Master login (dev@mail.com / dev@1234, super_admin, all permissions) is
// guaranteed to exist: if an already-deployed Firestore user_roles
// collection (or the local cache) does not contain it yet, it is prepended
// here and written back to Firestore + localStorage, so it shows up in the
// RBAC tab without a manual re-seed.
function ensureMasterDevUser(list: UserRole[]): UserRole[] {
  const master = defaultUserRoles.find(u => u.email?.toLowerCase() === 'dev@mail.com');
  if (!master) return list;
  if (list.some(u => u.email?.toLowerCase() === 'dev@mail.com')) return list;
  return [master, ...list];
}

export async function fetchUserRoles(): Promise<UserRole[]> {
  try {
    const colRef = collection(db, 'user_roles');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const list: UserRole[] = [];
      snap.forEach(d => list.push({ id: d.id, ...(d.data() as Omit<UserRole, 'id'>) }));
      const withMaster = ensureMasterDevUser(list);
      setLocal('user_roles', withMaster);
      if (withMaster.length !== list.length) {
        // Persist the injected master account to Firestore (best effort).
        try {
          await setDoc(doc(db, 'user_roles', withMaster[0].id), withMaster[0], { merge: true });
        } catch (err) {
          console.warn('Firestore save master dev user warning:', err);
        }
      }
      return withMaster;
    }
  } catch (err) {
    console.warn('Firestore fetch user roles failed:', err);
  }
  const local = ensureMasterDevUser(getLocal<UserRole[]>('user_roles', defaultUserRoles));
  setLocal('user_roles', local);
  return local;
}

export async function saveUserRole(userRole: UserRole): Promise<void> {
  const current = getLocal<UserRole[]>('user_roles', defaultUserRoles);
  const existingIdx = current.findIndex(u => u.id === userRole.id);
  let updated: UserRole[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = userRole;
  } else {
    updated = [...current, userRole];
  }
  setLocal('user_roles', updated);
  try {
    await setDoc(doc(db, 'user_roles', userRole.id), userRole, { merge: true });
  } catch (err) {
    console.warn('Firestore save user role warning:', err);
  }
}

export async function deleteUserRole(id: string): Promise<void> {
  const current = getLocal<UserRole[]>('user_roles', defaultUserRoles);
  const updated = current.filter(u => u.id !== id);
  setLocal('user_roles', updated);
  try {
    await deleteDoc(doc(db, 'user_roles', id));
  } catch (err) {
    console.warn('Firestore delete user role warning:', err);
  }
}

// ================= Seed & Sync Database =================
export interface CollectionSchemaStat {
  collectionName: string;
  banglaTitle: string;
  docCount: number;
  docPath: string;
  description: string;
  sampleFields: string;
}

export function getDatabaseSchemaStats(): CollectionSchemaStat[] {
  const settings = getLocal<SiteSettings>('settings', defaultSiteSettings);
  const notices = getLocal<NoticeItem[]>('notices', defaultNotices);
  const governing = getLocal<GoverningPerson[]>('governing_body', defaultGoverningPersons);
  const cards = getLocal<FeatureCard[]>('feature_cards', defaultFeatureCards);
  const videos = getLocal<VideoItem[]>('videos', defaultVideos);
  const links = getLocal<ImportantLink[]>('important_links', defaultImportantLinks);
  const pages = getLocal<CustomPage[]>('pages', defaultPages);
  const sliders = getLocal<SliderItem[]>('sliders', defaultSliders);
  const students = getLocal<StudentRecord[]>('students', defaultStudents);
  const photos = getLocal<GalleryPhoto[]>('gallery_photos', defaultGalleryPhotos);
  const roles = getLocal<UserRole[]>('user_roles', defaultUserRoles);
  const merits = getLocal<MeritoriousStudent[]>('meritorious_students', defaultMeritoriousStudents);
  const routines = getLocal<StudentRoutine[]>('student_routines', defaultStudentRoutines);
  const supplements = getLocal<StudentSupplement[]>('student_supplements', defaultStudentSupplements);
  const assignments = getLocal<StudentAssignment[]>('student_assignments', defaultStudentAssignments);
  const navItems = getLocal<NavMenuItem[]>('nav_menu_items', defaultNavMenuItems);
  const adminTabs = getLocal<AdminTabItem[]>('admin_tabs', defaultAdminTabs);
  const widgets = getLocal<SidebarWidgetSettings>('sidebar_widgets', defaultSidebarWidgets);

  return [
    {
      collectionName: 'site_settings',
      banglaTitle: 'ওয়েবসাইট সাধারণ সেটিংস ও লোগো',
      docCount: 1,
      docPath: 'site_settings/general',
      description: 'কলেজের নাম, ইমেইল, ফোন, লোগো URL, ব্যানার URL, হেডলাইন ও কাস্টম ফিল্ডসমূহ',
      sampleFields: 'collegeNameBn, collegeNameEn, logoUrl, customFields, address, helplinePhone'
    },
    {
      collectionName: 'pages',
      banglaTitle: 'সকল কাস্টম পেজ ও ডায়নামিক সেল টেবিল',
      docCount: pages.length,
      docPath: 'pages/{pageId}',
      description: 'সকল ১৬+ পেজের কনটেন্ট, স্লাগ, সাব-টাইটেল, সেল টেবিল এবং দৃশ্যমানতা (isVisible)',
      sampleFields: 'id, slug, title, category, content, table.headers, table.rows, isVisible'
    },
    {
      collectionName: 'notices',
      banglaTitle: 'সর্বশেষ নোটিশ ও বুলেটিন বোর্ড',
      docCount: notices.length,
      docPath: 'notices/{noticeId}',
      description: 'হোমপেজে ওয়ান-বাই-ওয়ান টিকিং স্ক্রলার ও নোটিশ বোর্ডের সকল নোটিশ',
      sampleFields: 'id, title, date, category, fileUrl, isNew'
    },
    {
      collectionName: 'governing_body',
      banglaTitle: 'নেতৃত্ব, শিক্ষক ও কর্মচারী পরিষদ',
      docCount: governing.length,
      docPath: 'governing_body/{personId}',
      description: 'সভাপতি, অধ্যক্ষ, আইটি কনসালট্যান্ট, শিক্ষক ও কর্মচারীদের তথ্য ও ছবি',
      sampleFields: 'id, nameBn, nameEn, designation, department, role, personType, photoUrl, phone'
    },
    {
      collectionName: 'feature_cards',
      banglaTitle: '১৪টি মূল সেবা কার্ড ও লিংক',
      docCount: cards.length,
      docPath: 'feature_cards/{cardId}',
      description: 'হোমপেজের ১৪টি ইন্টারঅ্যাক্টিভ সার্ভিস কার্ড, আইকন ও অভ্যন্তরীণ সাব-মেনু লিংক',
      sampleFields: 'id, title, icon, order, items[title, slug, url]'
    },
    {
      collectionName: 'students',
      banglaTitle: 'শিক্ষার্থী ডেটাবেস ও জিপিএ ফলাফল',
      docCount: students.length,
      docPath: 'students/{studentId}',
      description: 'রোল, রেজি, বিভাগ, সেশন, জিপিএ এবং বিষয়ভিত্তিক গ্রেড পয়েন্ট',
      sampleFields: 'id, roll, reg, name, classGroup, department, gpa, status, subjectMarks'
    },
    {
      collectionName: 'meritorious_students',
      banglaTitle: 'কৃতী শিক্ষার্থী কর্নার',
      docCount: merits.length,
      docPath: 'meritorious_students/{id}',
      description: 'বোর্ড পরীক্ষায় জিপিএ ৫ প্রাপ্ত ও মেধা তালিকায় স্থান পাওয়া শিক্ষার্থীদের তালিকা',
      sampleFields: 'id, name, roll, reg, gpa, year, examType, quote, photoUrl'
    },
    {
      collectionName: 'student_routines',
      banglaTitle: 'ক্লাস ও পরীক্ষার রুটিন',
      docCount: routines.length,
      docPath: 'student_routines/{id}',
      description: 'শ্রেণিভিত্তিক ক্লাস রুটিন, পরীক্ষার সময়সূচি ও পিডিএফ ডাউনলোড লিংক',
      sampleFields: 'id, title, classGroup, examName, year, fileUrl, driveUrl'
    },
    {
      collectionName: 'student_supplements',
      banglaTitle: 'সহায়ক পাঠ্য ও সিলেবাস সামগ্রী',
      docCount: supplements.length,
      docPath: 'student_supplements/{id}',
      description: 'লেকচার শিট, সাজেশন্স, বিগত বছরের প্রশ্ন ও পাঠ্য সহায়ক মেটেরিয়াল',
      sampleFields: 'id, title, subject, classGroup, teacherName, fileUrl, driveUrl'
    },
    {
      collectionName: 'student_assignments',
      banglaTitle: 'অনলাইন অ্যাসাইনমেন্ট ও টাস্ক',
      docCount: assignments.length,
      docPath: 'student_assignments/{id}',
      description: 'শিক্ষার্থীদের জন্য প্রকাশিত সাপ্তাহিক অ্যাসাইনমেন্ট ও জমার ডেডলাইন',
      sampleFields: 'id, title, subject, deadline, driveUrl, status'
    },
    {
      collectionName: 'sliders',
      banglaTitle: 'হোমপেজ ৫-সেকেন্ড অটো স্লাইডার',
      docCount: sliders.length,
      docPath: 'sliders/{slideId}',
      description: 'শীর্ষ ব্যানারের ছবি, শিরোনাম, উপ-শিরোনাম ও প্রদর্শন ক্রম',
      sampleFields: 'id, title, subtitle, bgImage, order'
    },
    {
      collectionName: 'gallery_photos',
      banglaTitle: 'ফটো গ্যালারি ও ক্যাম্পাস ইভেন্টস',
      docCount: photos.length,
      docPath: 'gallery_photos/{photoId}',
      description: 'ক্যাম্পাস, জাতীয় দিবস ও সাংস্কৃতিক অনুষ্ঠানের ছবিসমূহ',
      sampleFields: 'id, title, category, imageUrl, date'
    },
    {
      collectionName: 'videos',
      banglaTitle: 'ভিডিও গ্যালারি ও ডকু-ভিডিও',
      docCount: videos.length,
      docPath: 'videos/{videoId}',
      description: 'ইউটিউব ভিডিও এম্বেড আইডি, শিরোনাম ও প্লেলিস্ট',
      sampleFields: 'id, youtubeId, title, order'
    },
    {
      collectionName: 'important_links',
      banglaTitle: 'গুরুত্বপূর্ণ সরকারি ও বোর্ড লিংকসমূহ',
      docCount: links.length,
      docPath: 'important_links/{linkId}',
      description: 'শিক্ষা মন্ত্রণালয়, মাধ্যমিক ও উচ্চ শিক্ষা অধিদপ্তর, জাতীয় বিশ্ববিদ্যালয় ইত্যাদি',
      sampleFields: 'id, title, url, order'
    },
    {
      collectionName: 'sidebar_widgets',
      banglaTitle: 'সাইডবার সেটিংস ও কাস্টম উইজেট',
      docCount: 1,
      docPath: 'sidebar_widgets/settings',
      description: 'পতাকা, সভাপতি, অধ্যক্ষ, ক্যালেন্ডার ভিজিবিলিটি, হটলাইন ও কাস্টম উইজেটসমূহ',
      sampleFields: 'showNationalFlag, showCalendar, customHotlines, banners, customWidgets'
    },
    {
      collectionName: 'nav_menu_items',
      banglaTitle: 'হেডার নেভিগেশন মেনুর ক্রম ও সাবমেনু',
      docCount: navItems.length,
      docPath: 'nav_menu_items/{menuId}',
      description: 'শীর্ষ মেনুর সিরিয়াল নম্বর, সক্রিয় অবস্থা এবং সাব-মেনু লিংকসমূহ',
      sampleFields: 'id, key, labelBn, labelEn, order, enabled, isVisible, subItems'
    },
    {
      collectionName: 'admin_tabs',
      banglaTitle: 'ড্যাশবোর্ড অ্যাডমিন ট্যাব বিন্যাস',
      docCount: adminTabs.length,
      docPath: 'admin_tabs/{tabId}',
      description: 'অ্যাডমিন প্যানেলের মডিউল ট্যাবসমূহের প্রদর্শন ক্রম ও সিরিয়াল',
      sampleFields: 'id, key, label, order, enabled'
    },
    {
      collectionName: 'user_roles',
      banglaTitle: 'মাস্টার অ্যাডমিন ও ইউজার পারমিশন (RBAC)',
      docCount: roles.length,
      docPath: 'user_roles/{roleId}',
      description: 'সুপার অ্যাডমিন ও এডিটর অ্যাকাউন্ট, পাসওয়ার্ড হ্যাশ, অনুমতি ও লক স্ট্যাটাস',
      sampleFields: 'id, username, email, name, role, permissions, isLocked'
    }
  ];
}

export async function seedAllToFirestore(): Promise<{ success: boolean; message: string; docCount: number }> {
  try {
    const settings = getLocal<SiteSettings>('settings', defaultSiteSettings);
    const notices = getLocal<NoticeItem[]>('notices', defaultNotices);
    const governing = getLocal<GoverningPerson[]>('governing_body', defaultGoverningPersons);
    const cards = getLocal<FeatureCard[]>('feature_cards', defaultFeatureCards);
    const videos = getLocal<VideoItem[]>('videos', defaultVideos);
    const links = getLocal<ImportantLink[]>('important_links', defaultImportantLinks);
    const pages = getLocal<CustomPage[]>('pages', defaultPages);
    const sliders = getLocal<SliderItem[]>('sliders', defaultSliders);
    const students = getLocal<StudentRecord[]>('students', defaultStudents);
    const photos = getLocal<GalleryPhoto[]>('gallery_photos', defaultGalleryPhotos);
    const roles = getLocal<UserRole[]>('user_roles', defaultUserRoles);
    const merits = getLocal<MeritoriousStudent[]>('meritorious_students', defaultMeritoriousStudents);
    const routines = getLocal<StudentRoutine[]>('student_routines', defaultStudentRoutines);
    const supplements = getLocal<StudentSupplement[]>('student_supplements', defaultStudentSupplements);
    const assignments = getLocal<StudentAssignment[]>('student_assignments', defaultStudentAssignments);
    const navItems = getLocal<NavMenuItem[]>('nav_menu_items', defaultNavMenuItems);
    const adminTabs = getLocal<AdminTabItem[]>('admin_tabs', defaultAdminTabs);
    const widgets = getLocal<SidebarWidgetSettings>('sidebar_widgets', defaultSidebarWidgets);

    let docCounter = 0;

    // 1. Settings
    await setDoc(doc(db, 'site_settings', 'general'), sanitizeForFirestore(settings));
    docCounter++;

    // 2. Notices
    for (const notice of notices) {
      await setDoc(doc(db, 'notices', notice.id), sanitizeForFirestore(notice));
      docCounter++;
    }

    // 3. Leadership & Faculty & Staff
    for (const person of governing) {
      await setDoc(doc(db, 'governing_body', person.id), sanitizeForFirestore(person));
      docCounter++;
    }

    // 4. Feature Cards
    for (const card of cards) {
      await setDoc(doc(db, 'feature_cards', card.id), sanitizeForFirestore(card));
      docCounter++;
    }

    // 5. Videos
    for (const vid of videos) {
      await setDoc(doc(db, 'videos', vid.id), sanitizeForFirestore(vid));
      docCounter++;
    }

    // 6. Links
    for (const link of links) {
      await setDoc(doc(db, 'important_links', link.id), sanitizeForFirestore(link));
      docCounter++;
    }

    // 7. Pages
    for (const page of pages) {
      await setDoc(doc(db, 'pages', page.id), sanitizeForFirestore(page));
      docCounter++;
    }

    // 8. Sliders
    for (const slide of sliders) {
      await setDoc(doc(db, 'sliders', slide.id), sanitizeForFirestore(slide));
      docCounter++;
    }

    // 9. Students
    for (const std of students) {
      await setDoc(doc(db, 'students', std.id), sanitizeForFirestore(std));
      docCounter++;
    }

    // 10. Gallery Photos
    for (const photo of photos) {
      await setDoc(doc(db, 'gallery_photos', photo.id), sanitizeForFirestore(photo));
      docCounter++;
    }

    // 11. User Roles
    for (const role of roles) {
      await setDoc(doc(db, 'user_roles', role.id), sanitizeForFirestore(role));
      docCounter++;
    }

    // 12. Meritorious Students
    for (const merit of merits) {
      await setDoc(doc(db, 'meritorious_students', merit.id), sanitizeForFirestore(merit));
      docCounter++;
    }

    // 13. Student Routines
    for (const routine of routines) {
      await setDoc(doc(db, 'student_routines', routine.id), sanitizeForFirestore(routine));
      docCounter++;
    }

    // 14. Student Supplements
    for (const sup of supplements) {
      await setDoc(doc(db, 'student_supplements', sup.id), sanitizeForFirestore(sup));
      docCounter++;
    }

    // 15. Student Assignments
    for (const asg of assignments) {
      await setDoc(doc(db, 'student_assignments', asg.id), sanitizeForFirestore(asg));
      docCounter++;
    }

    // 16. Nav Menu Items
    for (const item of navItems) {
      await setDoc(doc(db, 'nav_menu_items', item.id), sanitizeForFirestore(item));
      docCounter++;
    }

    // 17. Admin Tabs
    for (const tab of adminTabs) {
      await setDoc(doc(db, 'admin_tabs', tab.id), sanitizeForFirestore(tab));
      docCounter++;
    }

    // 18. Sidebar Widgets
    await setDoc(doc(db, 'sidebar_widgets', 'settings'), sanitizeForFirestore(widgets));
    docCounter++;

    return { 
      success: true, 
      message: `ফায়ারস্টোর ক্লাউড ডেটাবেসের ১৮টি কালেকশনে মোট ${docCounter} টি ডকুমেন্টস সফলভাবে সিঙ্ক ও পুশ করা হয়েছে! আপনার কনসোলে এখন সকল তথ্য দৃশ্যমান হবে।`,
      docCount: docCounter 
    };
  } catch (err) {
    console.error('Seed database error:', err);
    return {
      success: false,
      message: `ফায়ারস্টোর ক্লাউডে ডেটা সিঙ্ক করতে সমস্যা হয়েছে: ${err instanceof Error ? err.message : String(err)}`,
      docCount: 0
    };
  }
}

// ================= Migrate Database to Custom Firebase Project =================
export async function migrateToNewFirebaseProject(
  customConfig: CustomFirebaseConfig
): Promise<{ success: boolean; message: string }> {
  try {
    // 1. Initialize temporary app to push directly to the target Firebase project
    const tempAppName = 'migration-' + Date.now();
    const tempApp = initializeApp(customConfig, tempAppName);
    const targetDb = customConfig.firestoreDatabaseId
      ? getFirestoreInstance(tempApp, customConfig.firestoreDatabaseId)
      : getFirestoreInstance(tempApp);

    // 2. Push all collections
    await setDoc(doc(targetDb, 'site_settings', 'general'), sanitizeForFirestore(defaultSiteSettings));
    
    for (const notice of defaultNotices) {
      await setDoc(doc(targetDb, 'notices', notice.id), sanitizeForFirestore(notice));
    }
    for (const person of defaultGoverningPersons) {
      await setDoc(doc(targetDb, 'governing_body', person.id), sanitizeForFirestore(person));
    }
    for (const card of defaultFeatureCards) {
      await setDoc(doc(targetDb, 'feature_cards', card.id), sanitizeForFirestore(card));
    }
    for (const vid of defaultVideos) {
      await setDoc(doc(targetDb, 'videos', vid.id), sanitizeForFirestore(vid));
    }
    for (const link of defaultImportantLinks) {
      await setDoc(doc(targetDb, 'important_links', link.id), sanitizeForFirestore(link));
    }
    for (const page of defaultPages) {
      await setDoc(doc(targetDb, 'pages', page.id), sanitizeForFirestore(page));
    }
    for (const slide of defaultSliders) {
      await setDoc(doc(targetDb, 'sliders', slide.id), sanitizeForFirestore(slide));
    }
    for (const std of defaultStudents) {
      await setDoc(doc(targetDb, 'students', std.id), sanitizeForFirestore(std));
    }
    for (const photo of defaultGalleryPhotos) {
      await setDoc(doc(targetDb, 'gallery_photos', photo.id), sanitizeForFirestore(photo));
    }
    for (const role of defaultUserRoles) {
      await setDoc(doc(targetDb, 'user_roles', role.id), sanitizeForFirestore(role));
    }
    for (const merit of defaultMeritoriousStudents) {
      await setDoc(doc(targetDb, 'meritorious_students', merit.id), sanitizeForFirestore(merit));
    }
    for (const routine of defaultStudentRoutines) {
      await setDoc(doc(targetDb, 'student_routines', routine.id), sanitizeForFirestore(routine));
    }
    for (const sup of defaultStudentSupplements) {
      await setDoc(doc(targetDb, 'student_supplements', sup.id), sanitizeForFirestore(sup));
    }
    for (const asg of defaultStudentAssignments) {
      await setDoc(doc(targetDb, 'student_assignments', asg.id), sanitizeForFirestore(asg));
    }
    for (const item of defaultNavMenuItems) {
      await setDoc(doc(targetDb, 'nav_menu_items', item.id), sanitizeForFirestore(item));
    }
    for (const tab of defaultAdminTabs) {
      await setDoc(doc(targetDb, 'admin_tabs', tab.id), sanitizeForFirestore(tab));
    }
    await setDoc(doc(targetDb, 'sidebar_widgets', 'settings'), sanitizeForFirestore(defaultSidebarWidgets));

    // 3. Persist this custom configuration in local storage
    saveCustomFirebaseConfig(customConfig);

    return {
      success: true,
      message: `সফলভাবে '${customConfig.projectId}' ফায়ারবেস প্রজেক্টে সমস্ত ডেটাবেস শিফট ও সিড সম্পন্ন হয়েছে!`
    };
  } catch (err: any) {
    console.error('Migration to custom project failed:', err);
    return {
      success: false,
      message: 'মাইগ্রেশন ব্যর্থ হয়েছে: ' + (err?.message || 'অনুগ্রহ করে API Key ও প্রজেক্ট ক্রেডেনশিয়াল পরীক্ষা করুন।')
    };
  }
}

// ================= Auth Helpers =================
export async function signInAdminWithGoogle(): Promise<User | null> {
  try {
    const cred = await signInWithPopup(auth, googleProvider);
    return cred.user;
  } catch (err) {
    console.error('Google sign-in error:', err);
    throw err;
  }
}

export async function signOutAdmin(): Promise<void> {
  try {
    await signOut(auth);
  } catch (err) {
    console.error('Sign-out error:', err);
  }
}

// ================= Nav Menu Ordering =================
export async function fetchNavMenuItems(): Promise<NavMenuItem[]> {
  try {
    const snap = await getDocs(collection(db, 'nav_menu_items'));
    if (!snap.empty) {
      const items = snap.docs.map(d => ({ ...d.data(), id: d.id } as NavMenuItem));
      items.sort((a, b) => a.order - b.order);
      setLocal('nav_menu_items', items);
      return items;
    }
  } catch (err) {
    console.warn('Fallback local nav menu items', err);
  }
  return getLocal<NavMenuItem[]>('nav_menu_items', defaultNavMenuItems);
}

export async function saveNavMenuItems(items: NavMenuItem[]): Promise<void> {
  setLocal('nav_menu_items', items);
  try {
    for (const item of items) {
      await setDoc(doc(db, 'nav_menu_items', item.id), item);
    }
  } catch (err) {
    console.warn('Cloud sync nav items failed, stored locally', err);
  }
}

// ================= Admin Tabs Ordering =================
export async function fetchAdminTabs(): Promise<AdminTabItem[]> {
  try {
    const snap = await getDocs(collection(db, 'admin_tabs'));
    if (!snap.empty) {
      const items = snap.docs.map(d => ({ ...d.data(), id: d.id } as AdminTabItem));
      items.sort((a, b) => a.order - b.order);
      setLocal('admin_tabs', items);
      return items;
    }
  } catch (err) {
    console.warn('Fallback local admin tabs', err);
  }
  return getLocal<AdminTabItem[]>('admin_tabs', defaultAdminTabs);
}

export async function saveAdminTabs(items: AdminTabItem[]): Promise<void> {
  setLocal('admin_tabs', items);
  try {
    for (const item of items) {
      await setDoc(doc(db, 'admin_tabs', item.id), item);
    }
  } catch (err) {
    console.warn('Cloud sync admin tabs failed, stored locally', err);
  }
}

// ================= Sidebar Widgets =================
export async function fetchSidebarWidgets(): Promise<SidebarWidgetSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'sidebar_widgets'));
    if (snap.exists()) {
      const data = snap.data() as SidebarWidgetSettings;
      // Merge over defaults so a doc saved before a new field (e.g.
      // holidays) existed does not drop that field.
      const merged: SidebarWidgetSettings = { ...defaultSidebarWidgets, ...data };
      setLocal('sidebar_widgets', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Fallback local sidebar widgets', err);
  }
  return { ...defaultSidebarWidgets, ...getLocal<SidebarWidgetSettings>('sidebar_widgets', defaultSidebarWidgets) };
}

export async function saveSidebarWidgets(data: SidebarWidgetSettings): Promise<void> {
  setLocal('sidebar_widgets', data);
  try {
    await setDoc(doc(db, 'settings', 'sidebar_widgets'), data);
  } catch (err) {
    console.warn('Cloud sync sidebar widgets failed, stored locally', err);
  }
}

// ================= Meritorious Students =================
export async function fetchMeritoriousStudents(): Promise<MeritoriousStudent[]> {
  try {
    const snap = await getDocs(collection(db, 'meritorious_students'));
    if (!snap.empty) {
      const items = snap.docs.map(d => ({ ...d.data(), id: d.id } as MeritoriousStudent));
      const merged = mergeWithDefaults(defaultMeritoriousStudents, items, 'meritorious_students');
      setLocal('meritorious_students', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Fallback local meritorious students', err);
  }
  return mergeWithDefaults(defaultMeritoriousStudents, getLocal<MeritoriousStudent[]>('meritorious_students', []), 'meritorious_students');
}

export async function saveMeritoriousStudent(student: MeritoriousStudent): Promise<void> {
  const current = getLocal<MeritoriousStudent[]>('meritorious_students', defaultMeritoriousStudents);
  const updated = current.some(s => s.id === student.id)
    ? current.map(s => s.id === student.id ? student : s)
    : [student, ...current];
  setLocal('meritorious_students', updated);

  try {
    await setDoc(doc(db, 'meritorious_students', student.id), student);
  } catch (err) {
    console.warn('Cloud sync meritorious student failed, stored locally', err);
  }
}

export async function deleteMeritoriousStudent(id: string): Promise<void> {
  recordDeletedId('meritorious_students', id);
  const current = getLocal<MeritoriousStudent[]>('meritorious_students', defaultMeritoriousStudents);
  setLocal('meritorious_students', current.filter(s => s.id !== id));
  try {
    await deleteDoc(doc(db, 'meritorious_students', id));
  } catch (err) {
    console.warn('Cloud delete failed, removed locally', err);
  }
}

// ================= Student Routines =================
export async function fetchStudentRoutines(): Promise<StudentRoutine[]> {
  try {
    const snap = await getDocs(collection(db, 'student_routines'));
    if (!snap.empty) {
      const items = snap.docs.map(d => ({ ...d.data(), id: d.id } as StudentRoutine));
      const merged = mergeWithDefaults<StudentRoutine>(defaultStudentRoutines as StudentRoutine[], items, 'student_routines');
      setLocal('student_routines', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Fallback local student routines', err);
  }
  return mergeWithDefaults<StudentRoutine>(defaultStudentRoutines as StudentRoutine[], getLocal<StudentRoutine[]>('student_routines', []), 'student_routines');
}

export async function saveStudentRoutine(routine: StudentRoutine): Promise<void> {
  const current = getLocal<StudentRoutine[]>('student_routines', defaultStudentRoutines);
  const updated = current.some(r => r.id === routine.id)
    ? current.map(r => r.id === routine.id ? routine : r)
    : [routine, ...current];
  setLocal('student_routines', updated);
  try {
    await setDoc(doc(db, 'student_routines', routine.id), routine);
  } catch (err) {
    console.warn('Cloud sync student routine failed, stored locally', err);
  }
}

export async function deleteStudentRoutine(id: string): Promise<void> {
  recordDeletedId('student_routines', id);
  const current = getLocal<StudentRoutine[]>('student_routines', defaultStudentRoutines);
  setLocal('student_routines', current.filter(r => r.id !== id));
  try {
    await deleteDoc(doc(db, 'student_routines', id));
  } catch (err) {
    console.warn('Cloud delete failed, removed locally', err);
  }
}

// ================= Student Supplements =================
export async function fetchStudentSupplements(): Promise<StudentSupplement[]> {
  try {
    const snap = await getDocs(collection(db, 'student_supplements'));
    if (!snap.empty) {
      const items = snap.docs.map(d => ({ ...d.data(), id: d.id } as StudentSupplement));
      const merged = mergeWithDefaults<StudentSupplement>(defaultStudentSupplements as StudentSupplement[], items, 'student_supplements');
      setLocal('student_supplements', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Fallback local supplements', err);
  }
  return mergeWithDefaults<StudentSupplement>(defaultStudentSupplements as StudentSupplement[], getLocal<StudentSupplement[]>('student_supplements', []), 'student_supplements');
}

export async function saveStudentSupplement(sup: StudentSupplement): Promise<void> {
  const current = getLocal<StudentSupplement[]>('student_supplements', defaultStudentSupplements);
  const updated = current.some(s => s.id === sup.id)
    ? current.map(s => s.id === sup.id ? sup : s)
    : [sup, ...current];
  setLocal('student_supplements', updated);
  try {
    await setDoc(doc(db, 'student_supplements', sup.id), sup);
  } catch (err) {
    console.warn('Cloud sync supplement failed, stored locally', err);
  }
}

export async function deleteStudentSupplement(id: string): Promise<void> {
  recordDeletedId('student_supplements', id);
  const current = getLocal<StudentSupplement[]>('student_supplements', defaultStudentSupplements);
  setLocal('student_supplements', current.filter(s => s.id !== id));
  try {
    await deleteDoc(doc(db, 'student_supplements', id));
  } catch (err) {
    console.warn('Cloud delete failed, removed locally', err);
  }
}

// ================= Student Assignments =================
export async function fetchStudentAssignments(): Promise<StudentAssignment[]> {
  try {
    const snap = await getDocs(collection(db, 'student_assignments'));
    if (!snap.empty) {
      const items = snap.docs.map(d => ({ ...d.data(), id: d.id } as StudentAssignment));
      const merged = mergeWithDefaults<StudentAssignment>(defaultStudentAssignments as StudentAssignment[], items, 'student_assignments');
      setLocal('student_assignments', merged);
      return merged;
    }
  } catch (err) {
    console.warn('Fallback local assignments', err);
  }
  return mergeWithDefaults<StudentAssignment>(defaultStudentAssignments as StudentAssignment[], getLocal<StudentAssignment[]>('student_assignments', []), 'student_assignments');
}

export async function saveStudentAssignment(asg: StudentAssignment): Promise<void> {
  const current = getLocal<StudentAssignment[]>('student_assignments', defaultStudentAssignments);
  const updated = current.some(a => a.id === asg.id)
    ? current.map(a => a.id === asg.id ? asg : a)
    : [asg, ...current];
  setLocal('student_assignments', updated);
  try {
    await setDoc(doc(db, 'student_assignments', asg.id), asg);
  } catch (err) {
    console.warn('Cloud sync assignment failed, stored locally', err);
  }
}

export async function deleteStudentAssignment(id: string): Promise<void> {
  recordDeletedId('student_assignments', id);
  const current = getLocal<StudentAssignment[]>('student_assignments', defaultStudentAssignments);
  setLocal('student_assignments', current.filter(a => a.id !== id));
  try {
    await deleteDoc(doc(db, 'student_assignments', id));
  } catch (err) {
    console.warn('Cloud delete failed, removed locally', err);
  }
}

