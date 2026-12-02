// ============================================================
// MBsG — Firebase Initialization (Bring-Your-Own Firebase Ready)
// Supports both Vite .env vars (VITE_FIREBASE_*) and runtime
// UI-saved config in Panel Admin -> Hubungkan DB Sendiri.
// Falls back cleanly to LocalStorage when unconfigured.
// ============================================================

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  collection,
  getDocs,
  getFirestore,
  limit,
  query,
  type Firestore,
} from 'firebase/firestore';
import {
  FIREBASE_COLLECTIONS,
  mapFirebaseAuthError,
  type FirebaseConfigInput,
} from './firebaseHelpers';

export { FIREBASE_COLLECTIONS, type FirebaseConfigInput, type User as FirebaseAdminUser };

const CONFIG_STORAGE_KEY = 'riftbound_firebase_config_v1';

/**
 * Default public Firebase Web App configuration for MBsG (project: mbsg-4104d).
 * Can still be overridden via VITE_FIREBASE_* env vars or custom config in Panel Admin.
 */
const DEFAULT_FIREBASE_CONFIG: FirebaseConfigInput = {
  apiKey: 'AIzaSyD5sIUiGVztMArcInc8F9r2uK5SH-ETGrE',
  authDomain: 'mbsg-4104d.firebaseapp.com',
  projectId: 'mbsg-4104d',
  storageBucket: 'mbsg-4104d.firebasestorage.app',
  messagingSenderId: '635746370060',
  appId: '1:635746370060:web:9624f18a10beeba852a429',
};

let _activeFingerprint: string | null = null;
let _app: FirebaseApp | null = null;
let _db: Firestore | null = null;
let _auth: Auth | null = null;

function _configFingerprint(cfg: FirebaseConfigInput): string {
  return `${cfg.projectId.trim()}::${cfg.apiKey.trim().slice(-8)}`;
}

export function getFirebaseConfigSource(): 'env' | 'local' | 'default' | 'none' {
  const envKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
  const envProject = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined;
  if (envKey && envProject) return 'env';

  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FirebaseConfigInput>;
      if (parsed.apiKey && parsed.projectId) return 'local';
    }
  } catch {
    // ignore storage read errors
  }

  if (DEFAULT_FIREBASE_CONFIG.apiKey && DEFAULT_FIREBASE_CONFIG.projectId) {
    return 'default';
  }
  return 'none';
}

export function getFirebaseConfig(): FirebaseConfigInput | null {
  const envKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
  const envProject = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined;

  if (envKey && envProject) {
    return {
      apiKey: envKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
      projectId: envProject,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
      appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
    };
  }

  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FirebaseConfigInput;
      if (parsed.apiKey && parsed.projectId) return parsed;
    }
  } catch {
    // fall through to default config
  }

  if (DEFAULT_FIREBASE_CONFIG.apiKey && DEFAULT_FIREBASE_CONFIG.projectId) {
    return DEFAULT_FIREBASE_CONFIG;
  }
  return null;
}

export function saveCustomFirebaseConfig(cfg: FirebaseConfigInput) {
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(cfg));
  _activeFingerprint = null;
  _app = null;
  _db = null;
  _auth = null;
}

export function clearCustomFirebaseConfig() {
  localStorage.removeItem(CONFIG_STORAGE_KEY);
  _activeFingerprint = null;
  _app = null;
  _db = null;
  _auth = null;
}

export function isFirebaseConfigured(): boolean {
  return getFirebaseConfig() !== null;
}

export function getFirebaseApp(): FirebaseApp | null {
  const cfg = getFirebaseConfig();
  if (!cfg) return null;

  const fingerprint = _configFingerprint(cfg);
  if (_app && _activeFingerprint === fingerprint) {
    return _app;
  }

  try {
    const appName = `mbsg-${fingerprint.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
    const existing = getApps().find((a) => a.name === appName);
    _app = existing ?? initializeApp(cfg, appName);
    _db = getFirestore(_app);
    _auth = getAuth(_app);
    _activeFingerprint = fingerprint;
    return _app;
  } catch (err) {
    console.warn('[Firebase] Gagal inisialisasi:', err);
    return null;
  }
}

export function getDb(): Firestore | null {
  const cfg = getFirebaseConfig();
  if (!cfg) return null;

  const fingerprint = _configFingerprint(cfg);
  if (_db && _activeFingerprint === fingerprint) {
    return _db;
  }

  const app = getFirebaseApp();
  if (!app) return null;
  if (!_db) {
    _db = getFirestore(app);
  }
  return _db;
}

export function getFirebaseAuth(): Auth | null {
  const cfg = getFirebaseConfig();
  if (!cfg) return null;

  const fingerprint = _configFingerprint(cfg);
  if (_auth && _activeFingerprint === fingerprint) {
    return _auth;
  }

  const app = getFirebaseApp();
  if (!app) return null;
  if (!_auth) {
    _auth = getAuth(app);
  }
  return _auth;
}

export function subscribeAdminAuth(callback: (user: User | null) => void): () => void {
  const auth = getFirebaseAuth();
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function loginAdminWithEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; user?: User; error?: string }> {
  const cleanEmail = email.trim();
  if (!cleanEmail || !password) {
    return { ok: false, error: 'Masukkan email dan kata sandi admin terlebih dahulu.' };
  }
  const auth = getFirebaseAuth();
  if (!auth) {
    return { ok: false, error: 'Konfigurasi Firebase belum tersedia.' };
  }
  try {
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
    return { ok: true, user: cred.user };
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code ?? '')
        : err instanceof Error
          ? err.message
          : String(err);
    return { ok: false, error: mapFirebaseAuthError(code) };
  }
}

export async function logoutAdmin(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) return;
  try {
    await signOut(auth);
  } catch {
    // ignore sign-out errors
  }
}

/** Verify live Firestore connectivity and read permission on the `students` collection. */
export async function testFirestoreConnection(): Promise<{ ok: boolean; error?: string }> {
  const db = getDb();
  if (!db) {
    return { ok: false, error: 'Konfigurasi Firebase belum diisi (API Key & Project ID wajib).' };
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, error: 'Perangkat sedang offline — tidak dapat menghubungi Firestore.' };
  }
  try {
    await getDocs(query(collection(db, FIREBASE_COLLECTIONS.STUDENTS), limit(1)));
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/permission[- ]denied/i.test(msg)) {
      return {
        ok: false,
        error:
          'Akses Firestore ditolak (permission-denied). Salin aturan dari tombol "Salin firestore.rules" lalu tempel & Publish di Firebase Console → Firestore Database → Rules.',
      };
    }
    return { ok: false, error: msg };
  }
}
