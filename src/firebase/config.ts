import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import defaultFirebaseConfig from '../../firebase-applet-config.json';

export const CUSTOM_FIREBASE_KEY = 'rcc_custom_firebase_config';

export interface CustomFirebaseConfig {
  projectId: string;
  apiKey: string;
  authDomain: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  firestoreDatabaseId?: string;
  projectName?: string;
}

export function getActiveFirebaseConfig(): any {
  try {
    const raw = localStorage.getItem(CUSTOM_FIREBASE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.projectId && parsed.apiKey) {
        return {
          ...defaultFirebaseConfig,
          ...parsed,
          // If custom project, only use custom firestoreDatabaseId if specified
          firestoreDatabaseId: parsed.firestoreDatabaseId || undefined
        };
      }
    }
  } catch (err) {
    console.warn('Failed reading custom firebase config from storage:', err);
  }
  return defaultFirebaseConfig;
}

export function saveCustomFirebaseConfig(config: CustomFirebaseConfig): void {
  try {
    localStorage.setItem(CUSTOM_FIREBASE_KEY, JSON.stringify(config));
  } catch (err) {
    console.error('Failed saving custom firebase config:', err);
  }
}

export function clearCustomFirebaseConfig(): void {
  try {
    localStorage.removeItem(CUSTOM_FIREBASE_KEY);
  } catch (err) {
    console.error('Failed clearing custom firebase config:', err);
  }
}

export function isCustomProjectActive(): boolean {
  try {
    const raw = localStorage.getItem(CUSTOM_FIREBASE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return !!(parsed.projectId && parsed.projectId !== defaultFirebaseConfig.projectId);
    }
  } catch {
    // fallback
  }
  return false;
}

// Active configuration
export const activeConfig = getActiveFirebaseConfig();

// Initialize Firebase App
export const app = getApps().length === 0 ? initializeApp(activeConfig) : getApps()[0];

// Initialize Firestore (handles both custom default database and AI Studio named database)
export const db = activeConfig.firestoreDatabaseId
  ? getFirestore(app, activeConfig.firestoreDatabaseId)
  : getFirestore(app);

// Initialize Firebase Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Connection testing helper
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore offline or awaiting network connection.');
      return false;
    }
    // Connection handshake completed
    return true;
  }
}
