// ============================================================
// MBsG — Student Progress & Multi-Game Recording Service
// Offline-first LocalStorage + optional user-configured Firebase
// Firestore sync, per-student full-name accounts, per-game
// progress records, and sequential Stage unlocking.
// ============================================================

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import type {
  GameMode,
  GameProgressRecord,
  SavedGearState,
  StageKey,
  StageStatsRecord,
  StudentAnswerLog,
  StudentProgress,
} from '../types';
import { FIREBASE_COLLECTIONS, getDb, isFirebaseConfigured } from './firebase';
import { stripUndefinedDeep } from './firebaseHelpers';
import { buildRiftboundGameRecord } from './studentAnalytics';

import { markStageStudiedInList } from '../engine/flowchartSimRules';
import { getNextStageKey } from '../engine/progressionRules';

const ACTIVE_USER_KEY = 'riftbound_active_user_v1';
const STUDENTS_MAP_KEY = 'riftbound_students_v1';
const STUDIED_STAGES_LOCAL_KEY = 'riftbound_studied_stages_v1';

export const STAGE_SEQUENCE: StageKey[] = ['stage_1', 'stage_2', 'stage_3', 'stage_4', 'stage_5'];

export function normalizeUsernameKey(username: string): string {
  return username
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_-]/g, '');
}

function _readLocalMap(): Record<string, StudentProgress> {
  try {
    const raw = localStorage.getItem(STUDENTS_MAP_KEY);
    return raw ? (JSON.parse(raw) as Record<string, StudentProgress>) : {};
  } catch {
    return {};
  }
}

function _writeLocalMap(map: Record<string, StudentProgress>) {
  localStorage.setItem(STUDENTS_MAP_KEY, JSON.stringify(map));
}

function _hydrateProgress(
  raw: Partial<StudentProgress>,
  fallbackName = 'Siswa',
  fallbackClass = ''
): StudentProgress {
  const username = (raw.username || fallbackName).trim();
  const base: StudentProgress = {
    username,
    usernameKey: raw.usernameKey || normalizeUsernameKey(username),
    className: (raw.className ?? fallbackClass).trim(),
    totalKills: raw.totalKills ?? 0,
    totalShards: raw.totalShards ?? 0,
    puzzlesAttempted: raw.puzzlesAttempted ?? 0,
    puzzlesCorrect: raw.puzzlesCorrect ?? 0,
    answeredPuzzleIds: Array.isArray(raw.answeredPuzzleIds) ? raw.answeredPuzzleIds : [],
    modesCleared: Array.isArray(raw.modesCleared) ? raw.modesCleared : [],
    completedStages: Array.isArray(raw.completedStages) ? raw.completedStages : [],
    studiedStages: Array.isArray(raw.studiedStages) ? raw.studiedStages : [],
    stageBestKills: raw.stageBestKills ?? {},
    stageBestShards: raw.stageBestShards ?? {},
    stageStats: raw.stageStats ? { ...raw.stageStats } : {},
    savedGear: raw.savedGear,
    stageCheckpoints: raw.stageCheckpoints ? { ...raw.stageCheckpoints } : {},
    recentAnswers: Array.isArray(raw.recentAnswers) ? raw.recentAnswers.slice(0, 40) : [],
    gameRecords: raw.gameRecords ? { ...raw.gameRecords } : {},
    createdAt: raw.createdAt ?? raw.updatedAt ?? Date.now(),
    updatedAt: raw.updatedAt ?? Date.now(),
  };

  if (
    base.puzzlesAttempted > 0 ||
    base.completedStages.length > 0 ||
    base.totalKills > 0 ||
    base.gameRecords?.riftbound
  ) {
    base.gameRecords = {
      ...base.gameRecords,
      riftbound: buildRiftboundGameRecord(base),
    };
  }

  return base;
}

export function createEmptyProgress(username: string, className = ''): StudentProgress {
  const now = Date.now();
  return {
    username: username.trim(),
    usernameKey: normalizeUsernameKey(username),
    className: className.trim(),
    totalKills: 0,
    totalShards: 0,
    puzzlesAttempted: 0,
    puzzlesCorrect: 0,
    answeredPuzzleIds: [],
    modesCleared: [],
    completedStages: [],
    studiedStages: [],
    stageBestKills: {},
    stageBestShards: {},
    stageStats: {},
    stageCheckpoints: {},
    recentAnswers: [],
    gameRecords: {},
    createdAt: now,
    updatedAt: now,
  };
}

/** Load stages whose material has been studied in this browser session (works for guests too). */
export function loadStudiedStagesLocal(): StageKey[] {
  try {
    const raw = localStorage.getItem(STUDIED_STAGES_LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is StageKey =>
        s === 'stage_1' ||
        s === 'stage_2' ||
        s === 'stage_3' ||
        s === 'stage_4' ||
        s === 'stage_5'
    );
  } catch {
    return [];
  }
}

export function markStageStudiedLocal(stageKey: StageKey): StageKey[] {
  const next = markStageStudiedInList(loadStudiedStagesLocal(), stageKey);
  try {
    localStorage.setItem(STUDIED_STAGES_LOCAL_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota issues
  }
  return next;
}

export async function recordStageStudied(
  current: StudentProgress | null,
  stageKey: StageKey
): Promise<{ profile: StudentProgress | null; studiedStages: StageKey[] }> {
  const localNext = markStageStudiedLocal(stageKey);
  if (!current) {
    return { profile: null, studiedStages: localNext };
  }
  const merged = markStageStudiedInList(
    [...(current.studiedStages ?? []), ...localNext],
    stageKey
  );
  const next = _hydrateProgress({
    ...current,
    studiedStages: merged,
    updatedAt: Date.now(),
  });
  await saveStudentProgress(next);
  return { profile: next, studiedStages: merged };
}

/** Check sequential stage unlock rule: Stage 1 open -> each next stage requires previous stages saved. */
export function isStageUnlocked(student: StudentProgress | null, stageKey: StageKey): boolean {
  if (stageKey === 'stage_1') return true;
  if (!student) return false;
  const completed = student.completedStages ?? [];
  if (stageKey === 'stage_2') return completed.includes('stage_1');
  if (stageKey === 'stage_3') return completed.includes('stage_1') && completed.includes('stage_2');
  if (stageKey === 'stage_4') {
    return (
      completed.includes('stage_1') &&
      completed.includes('stage_2') &&
      completed.includes('stage_3')
    );
  }
  if (stageKey === 'stage_5') {
    return (
      completed.includes('stage_1') &&
      completed.includes('stage_2') &&
      completed.includes('stage_3') &&
      completed.includes('stage_4')
    );
  }
  return false;
}

export function getActiveStudentLocal(): StudentProgress | null {
  try {
    const activeKey = localStorage.getItem(ACTIVE_USER_KEY);
    if (!activeKey) return null;
    const map = _readLocalMap();
    const raw = map[activeKey];
    return raw ? _hydrateProgress(raw) : null;
  } catch {
    return null;
  }
}

export function logoutStudent(): void {
  try {
    localStorage.removeItem(ACTIVE_USER_KEY);
  } catch {
    // ignore
  }
}

export function deleteStudentLocal(usernameKey: string): void {
  const map = _readLocalMap();
  delete map[usernameKey];
  _writeLocalMap(map);
  try {
    if (localStorage.getItem(ACTIVE_USER_KEY) === usernameKey) {
      localStorage.removeItem(ACTIVE_USER_KEY);
    }
  } catch {
    // ignore
  }
}

export async function deleteStudentAccount(usernameKey: string): Promise<{ deletedFromCloud: boolean }> {
  deleteStudentLocal(usernameKey);
  const db = getDb();
  if (db && isFirebaseConfigured() && (typeof navigator === 'undefined' || navigator.onLine)) {
    try {
      await deleteDoc(doc(db, FIREBASE_COLLECTIONS.STUDENTS, usernameKey));
      return { deletedFromCloud: true };
    } catch (err) {
      console.warn('[ProgressService] Cloud delete skipped:', err);
    }
  }
  return { deletedFromCloud: false };
}

export async function pushLocalStudentsToCloud(): Promise<{
  uploaded: number;
  failed: number;
  error?: string;
}> {
  const db = getDb();
  if (!db || !isFirebaseConfigured()) {
    return { uploaded: 0, failed: 0, error: 'Firebase belum terhubung.' };
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { uploaded: 0, failed: 0, error: 'Perangkat sedang offline.' };
  }

  const localMap = _readLocalMap();
  const entries = Object.values(localMap);
  let uploaded = 0;
  let failed = 0;
  let lastError: string | undefined;

  for (const raw of entries) {
    const hydrated = _hydrateProgress(raw);
    try {
      await setDoc(
        doc(db, FIREBASE_COLLECTIONS.STUDENTS, hydrated.usernameKey),
        stripUndefinedDeep(hydrated),
        { merge: true }
      );
      uploaded++;
    } catch (err) {
      failed++;
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  return { uploaded, failed, error: lastError };
}

export function importStudentsToLocal(entries: StudentProgress[]): number {
  const map = _readLocalMap();
  let mergedCount = 0;

  for (const raw of entries) {
    const incoming = _hydrateProgress(raw);
    if (!incoming.usernameKey) continue;
    const existing = map[incoming.usernameKey]
      ? _hydrateProgress(map[incoming.usernameKey])
      : null;

    if (!existing || incoming.updatedAt >= existing.updatedAt) {
      const mergedStages = Array.from(
        new Set([...(existing?.completedStages ?? []), ...incoming.completedStages])
      ) as StageKey[];
      const mergedPuzzles = Array.from(
        new Set([...(existing?.answeredPuzzleIds ?? []), ...incoming.answeredPuzzleIds])
      );
      map[incoming.usernameKey] = _hydrateProgress({
        ...existing,
        ...incoming,
        completedStages: STAGE_SEQUENCE.filter((s) => mergedStages.includes(s)),
        answeredPuzzleIds: mergedPuzzles,
        stageStats: {
          ...(existing?.stageStats ?? {}),
          ...(incoming.stageStats ?? {}),
        },
        stageCheckpoints: {
          ...(existing?.stageCheckpoints ?? {}),
          ...(incoming.stageCheckpoints ?? {}),
        },
        gameRecords: {
          ...(existing?.gameRecords ?? {}),
          ...(incoming.gameRecords ?? {}),
        },
      });
      mergedCount++;
    }
  }

  _writeLocalMap(map);
  return mergedCount;
}

export async function loginOrCreateStudent(
  username: string,
  className = ''
): Promise<{ profile: StudentProgress; syncedFromCloud: boolean; syncError?: string }> {
  const key = normalizeUsernameKey(username);
  if (!key) throw new Error('Nama lengkap peserta tidak boleh kosong.');

  const map = _readLocalMap();
  let profile = map[key]
    ? _hydrateProgress(map[key], username, className)
    : createEmptyProgress(username, className);
  if (className.trim()) profile.className = className.trim();
  profile.username = username.trim();
  profile.updatedAt = Date.now();

  let syncedFromCloud = false;
  let syncError: string | undefined;
  const db = getDb();
  if (db && navigator.onLine) {
    try {
      const snap = await getDoc(doc(db, 'students', key));
      if (snap.exists()) {
        const cloud = snap.data() as Partial<StudentProgress>;
        if ((cloud.updatedAt ?? 0) >= profile.updatedAt) {
          profile = _hydrateProgress(
            {
              ...cloud,
              className: className.trim() || cloud.className || profile.className,
            },
            username,
            className
          );
        } else {
          const mergedStages = Array.from(
            new Set([...(profile.completedStages ?? []), ...(cloud.completedStages ?? [])])
          ) as StageKey[];
          const mergedPuzzles = Array.from(
            new Set([...profile.answeredPuzzleIds, ...(cloud.answeredPuzzleIds ?? [])])
          );
          profile = _hydrateProgress({
            ...profile,
            completedStages: STAGE_SEQUENCE.filter((s) => mergedStages.includes(s)),
            answeredPuzzleIds: mergedPuzzles,
          });
        }
        syncedFromCloud = true;
      }
    } catch (err) {
      syncError = err instanceof Error ? err.message : String(err);
      console.warn('[ProgressService] Cloud load fallback to local:', err);
    }
  }

  map[key] = profile;
  _writeLocalMap(map);
  localStorage.setItem(ACTIVE_USER_KEY, key);

  if (db && navigator.onLine) {
    try {
      await setDoc(
        doc(db, FIREBASE_COLLECTIONS.STUDENTS, key),
        stripUndefinedDeep(profile),
        { merge: true }
      );
      syncedFromCloud = true;
      syncError = undefined;
    } catch (err) {
      syncError = err instanceof Error ? err.message : String(err);
      console.warn('[ProgressService] Cloud save skipped:', err);
    }
  }

  return { profile, syncedFromCloud, syncError };
}

export async function saveStudentProgress(
  progress: StudentProgress
): Promise<{ synced: boolean; error?: string }> {
  const updated: StudentProgress = _hydrateProgress({
    ...progress,
    updatedAt: Date.now(),
  });
  const map = _readLocalMap();
  map[updated.usernameKey] = updated;
  _writeLocalMap(map);
  localStorage.setItem(ACTIVE_USER_KEY, updated.usernameKey);

  const db = getDb();
  if (db && navigator.onLine) {
    try {
      await setDoc(
        doc(db, FIREBASE_COLLECTIONS.STUDENTS, updated.usernameKey),
        stripUndefinedDeep(updated),
        { merge: true }
      );
      return { synced: true };
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err);
      console.warn('[ProgressService] Firestore sync failed, kept local:', err);
      return { synced: false, error };
    }
  }
  return { synced: false };
}

export async function recordAppVisit(
  current: StudentProgress,
  app: { appId: string; appTitle: string; subject: string; totalStages: number }
): Promise<StudentProgress> {
  const existing = current.gameRecords?.[app.appId];
  const record: GameProgressRecord =
    app.appId === 'riftbound'
      ? buildRiftboundGameRecord(current)
      : {
          appId: app.appId,
          appTitle: app.appTitle,
          subject: app.subject,
          score: existing?.score ?? 0,
          stagesCompleted: existing?.stagesCompleted ?? 0,
          totalStages: app.totalStages,
          puzzlesCorrect: existing?.puzzlesCorrect ?? 0,
          puzzlesAttempted: existing?.puzzlesAttempted ?? 0,
          lastStageLabel: existing?.lastStageLabel ?? 'Membuka Media',
          lastPlayedAt: Date.now(),
        };

  const next: StudentProgress = {
    ...current,
    gameRecords: {
      ...(current.gameRecords ?? {}),
      [app.appId]: record,
    },
    updatedAt: Date.now(),
  };

  await saveStudentProgress(next);
  return _hydrateProgress(next);
}

export async function recordPuzzleAttempts(
  current: StudentProgress,
  logs: StudentAnswerLog[],
  stageKey?: StageKey | null,
  killsDelta = 0,
  runKillsSnapshot = 0
): Promise<{ profile: StudentProgress; synced: boolean; error?: string }> {
  const now = Date.now();
  const answeredSet = new Set(current.answeredPuzzleIds);
  let correctDelta = 0;
  const safeKillsDelta = Math.max(0, Math.floor(killsDelta));
  const safeRunKills = Math.max(0, Math.floor(runKillsSnapshot));

  const taggedLogs: StudentAnswerLog[] = logs.map((log) => {
    if (log.correct) {
      correctDelta++;
      answeredSet.add(log.questionId);
    }
    return stageKey && !log.stageKey ? { ...log, stageKey } : log;
  });

  const stageStats: Partial<Record<StageKey, StageStatsRecord>> = {
    ...(current.stageStats ?? {}),
  };
  const stageBestKills = { ...(current.stageBestKills ?? {}) };

  if (stageKey) {
    const prev = stageStats[stageKey];
    const nextBest = Math.max(
      prev?.bestKills ?? 0,
      stageBestKills[stageKey] ?? 0,
      safeRunKills
    );
    stageBestKills[stageKey] = nextBest;
    stageStats[stageKey] = {
      stageKey,
      puzzlesAttempted: (prev?.puzzlesAttempted ?? 0) + taggedLogs.length,
      puzzlesCorrect: (prev?.puzzlesCorrect ?? 0) + correctDelta,
      kills: (prev?.kills ?? 0) + safeKillsDelta,
      bestKills: nextBest,
      cleared: Boolean(prev?.cleared) || (current.completedStages ?? []).includes(stageKey),
      lastPlayedAt: now,
    };
  }

  const draft: StudentProgress = {
    ...current,
    totalKills: current.totalKills + safeKillsDelta,
    puzzlesAttempted: current.puzzlesAttempted + taggedLogs.length,
    puzzlesCorrect: current.puzzlesCorrect + correctDelta,
    answeredPuzzleIds: Array.from(answeredSet),
    stageBestKills,
    stageStats,
    recentAnswers: [...taggedLogs, ...current.recentAnswers].slice(0, 40),
    updatedAt: now,
  };
  const next = _hydrateProgress({
    ...draft,
    gameRecords: {
      ...(draft.gameRecords ?? {}),
      riftbound: buildRiftboundGameRecord(draft),
    },
  });

  const { synced, error } = await saveStudentProgress(next);
  return { profile: next, synced, error };
}

export async function recordModeClear(
  current: StudentProgress,
  mode: GameMode,
  totalRunKills: number,
  shardsEarned: number,
  stageKey?: StageKey | null,
  gear?: SavedGearState,
  unsyncedKillsDelta?: number
): Promise<{ profile: StudentProgress; synced: boolean; error?: string }> {
  const now = Date.now();
  const clearedSet = new Set(current.modesCleared);
  clearedSet.add(mode);

  const safeRunKills = Math.max(0, Math.floor(totalRunKills));
  const killsToAdd = Math.max(
    0,
    Math.floor(typeof unsyncedKillsDelta === 'number' ? unsyncedKillsDelta : safeRunKills)
  );

  const completedStageSet = new Set<StageKey>(current.completedStages ?? []);
  const stageBestKills = { ...(current.stageBestKills ?? {}) };
  const stageBestShards = { ...(current.stageBestShards ?? {}) };
  const stageStats: Partial<Record<StageKey, StageStatsRecord>> = {
    ...(current.stageStats ?? {}),
  };

  if (stageKey) {
    completedStageSet.add(stageKey);
    const prev = stageStats[stageKey];
    const nextBest = Math.max(
      prev?.bestKills ?? 0,
      stageBestKills[stageKey] ?? 0,
      safeRunKills
    );
    stageBestKills[stageKey] = nextBest;
    stageBestShards[stageKey] = Math.max(stageBestShards[stageKey] ?? 0, shardsEarned);
    stageStats[stageKey] = {
      stageKey,
      puzzlesAttempted: prev?.puzzlesAttempted ?? 0,
      puzzlesCorrect: prev?.puzzlesCorrect ?? 0,
      kills: Math.max(nextBest, (prev?.kills ?? 0) + killsToAdd),
      bestKills: nextBest,
      cleared: true,
      lastPlayedAt: now,
    };
  }

  const stageCheckpoints: Partial<Record<StageKey, SavedGearState>> = {
    ...(current.stageCheckpoints ?? {}),
  };
  const nextStageKey = getNextStageKey(stageKey);
  if (nextStageKey && gear) {
    stageCheckpoints[nextStageKey] = { ...gear };
  }

  const draft: StudentProgress = {
    ...current,
    totalKills: current.totalKills + killsToAdd,
    totalShards: Math.max(current.totalShards, shardsEarned),
    modesCleared: Array.from(clearedSet),
    completedStages: STAGE_SEQUENCE.filter((s) => completedStageSet.has(s)),
    stageBestKills,
    stageBestShards,
    stageStats,
    savedGear: gear ?? current.savedGear,
    stageCheckpoints,
    updatedAt: now,
  };
  const next = _hydrateProgress({
    ...draft,
    gameRecords: {
      ...(draft.gameRecords ?? {}),
      riftbound: buildRiftboundGameRecord(draft),
    },
  });

  const { synced, error } = await saveStudentProgress(next);
  return { profile: next, synced, error };
}

export async function syncStudentGear(
  current: StudentProgress,
  gear: SavedGearState
): Promise<{ profile: StudentProgress; synced: boolean }> {
  const next: StudentProgress = {
    ...current,
    savedGear: gear,
    updatedAt: Date.now(),
  };
  const { synced } = await saveStudentProgress(next);
  return { profile: next, synced };
}

export async function getAllStudents(): Promise<{
  entries: StudentProgress[];
  source: 'firebase' | 'local';
  cloudError?: string;
}> {
  const localMap = _readLocalMap();
  const mergedMap: Record<string, StudentProgress> = {};
  for (const [key, value] of Object.entries(localMap)) {
    mergedMap[key] = _hydrateProgress(value);
  }

  let source: 'firebase' | 'local' = 'local';
  let cloudError: string | undefined;
  const db = getDb();
  if (db && isFirebaseConfigured() && navigator.onLine) {
    try {
      const q = query(
        collection(db, FIREBASE_COLLECTIONS.STUDENTS),
        orderBy('updatedAt', 'desc'),
        limit(300)
      );
      const snap = await getDocs(q);
      for (const d of snap.docs) {
        const cloud = _hydrateProgress(d.data() as Partial<StudentProgress>);
        const prev = mergedMap[cloud.usernameKey];
        if (!prev || cloud.updatedAt >= prev.updatedAt) {
          mergedMap[cloud.usernameKey] = cloud;
        }
      }
      source = 'firebase';
    } catch (err) {
      cloudError = err instanceof Error ? err.message : String(err);
      console.warn('[ProgressService] Admin load fallback to local:', err);
    }
  }

  return {
    entries: Object.values(mergedMap).sort((a, b) => b.updatedAt - a.updatedAt),
    source,
    cloudError,
  };
}

export async function fetchLeaderboard(): Promise<{
  entries: StudentProgress[];
  source: 'firebase' | 'local';
}> {
  const { entries, source } = await getAllStudents();
  const sorted = [...entries].sort(
    (a, b) => b.puzzlesCorrect - a.puzzlesCorrect || b.totalKills - a.totalKills
  );
  return { entries: sorted.slice(0, 30), source };
}
