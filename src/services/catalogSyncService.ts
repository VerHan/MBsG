// ============================================================
// MBsG — Teacher Media Catalog Cloud Sync Service
// Keeps teacher-uploaded learning apps offline-first in
// localStorage and automatically syncs with Firestore
// (`platform_apps` collection) once Firebase is configured.
// ============================================================

import {
  collection,
  getDocs,
  limit,
  query,
  setDoc,
  doc,
} from 'firebase/firestore';
import {
  loadTeacherApps,
  saveTeacherApps,
  type PlatformGameEntry,
} from '../data/platformCatalog';
import { FIREBASE_COLLECTIONS, getDb, isFirebaseConfigured } from './firebase';
import { stripUndefinedDeep } from './firebaseHelpers';

export async function fetchMergedTeacherApps(): Promise<PlatformGameEntry[]> {
  const localApps = loadTeacherApps();
  const byId = new Map<string, PlatformGameEntry>();
  for (const app of localApps) {
    byId.set(app.id, app);
  }

  const db = getDb();
  if (db && isFirebaseConfigured() && (typeof navigator === 'undefined' || navigator.onLine)) {
    try {
      const snap = await getDocs(
        query(collection(db, FIREBASE_COLLECTIONS.TEACHER_APPS), limit(100))
      );
      for (const d of snap.docs) {
        const data = d.data() as Partial<PlatformGameEntry>;
        if (typeof data.id === 'string' && typeof data.title === 'string' && typeof data.subject === 'string') {
          byId.set(data.id, data as PlatformGameEntry);
        }
      }
      const merged = Array.from(byId.values());
      saveTeacherApps(merged);
      return merged;
    } catch (err) {
      console.warn('[CatalogSync] Firestore read fallback to local:', err);
    }
  }

  return Array.from(byId.values());
}

export async function saveTeacherAppWithSync(
  app: PlatformGameEntry
): Promise<{ synced: boolean; error?: string }> {
  const current = loadTeacherApps();
  const next = [app, ...current.filter((item) => item.id !== app.id)];
  saveTeacherApps(next);

  const db = getDb();
  if (db && isFirebaseConfigured() && (typeof navigator === 'undefined' || navigator.onLine)) {
    try {
      const payload = stripUndefinedDeep({
        ...app,
        createdAt: Date.now(),
      });
      await setDoc(doc(db, FIREBASE_COLLECTIONS.TEACHER_APPS, app.id), payload, { merge: true });
      return { synced: true };
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err);
      console.warn('[CatalogSync] Firestore write skipped:', err);
      return { synced: false, error };
    }
  }
  return { synced: false };
}

export async function pushLocalTeacherAppsToCloud(): Promise<{
  uploaded: number;
  failed: number;
}> {
  const db = getDb();
  if (!db || !isFirebaseConfigured()) {
    return { uploaded: 0, failed: 0 };
  }
  const localApps = loadTeacherApps();
  let uploaded = 0;
  let failed = 0;

  for (const app of localApps) {
    try {
      const payload = stripUndefinedDeep({
        ...app,
        createdAt: Date.now(),
      });
      await setDoc(doc(db, FIREBASE_COLLECTIONS.TEACHER_APPS, app.id), payload, { merge: true });
      uploaded++;
    } catch {
      failed++;
    }
  }
  return { uploaded, failed };
}
