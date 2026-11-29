// ============================================================
// MBsG — Pure Student Analytics, Class Filtering & Export Logic
// Decoupled from browser/DOM/Firebase so unit tests can verify
// scoring, class grouping, filtering, CSV export & JSON merge.
// ============================================================

import type { GameProgressRecord, StageKey, StudentProgress } from '../types';

export interface AdminStudentFilter {
  classFilter: string;
  searchQuery: string;
  subjectFilter?: string;
}

export interface ClassSummaryRow {
  className: string;
  studentCount: number;
  avgScore: number;
  avgAccuracy: number;
  totalStagesCleared: number;
}

const STAGE_TOPIC_SHORT: Record<StageKey, string> = {
  stage_1: 'Stage 1 · Berpikir Komputasional',
  stage_2: 'Stage 2 · Gerbang Logika',
  stage_3: 'Stage 3 · Sistem Biner',
};

export function computeStudentScore(student: StudentProgress): number {
  const puzzlePoints = (student.puzzlesCorrect ?? 0) * 100;
  const stagePoints = (student.completedStages?.length ?? 0) * 300;
  const combatPoints = (student.totalKills ?? 0) * 5 + (student.totalShards ?? 0);
  return puzzlePoints + stagePoints + combatPoints;
}

export function computeAccuracy(student: StudentProgress): number {
  if (!student.puzzlesAttempted || student.puzzlesAttempted <= 0) return 0;
  return Math.round((student.puzzlesCorrect / student.puzzlesAttempted) * 100);
}

export function getStageProgressLabel(student: StudentProgress): string {
  const completed = student.completedStages ?? [];
  if (completed.length >= 3) {
    return 'Tuntas 3/3 Stage';
  }
  if (completed.length === 2) {
    return 'Stage 2/3 · Lanjut Stage 3 (Biner)';
  }
  if (completed.length === 1) {
    return 'Stage 1/3 · Lanjut Stage 2 (Logika)';
  }
  if ((student.puzzlesAttempted ?? 0) > 0 || (student.totalKills ?? 0) > 0) {
    return STAGE_TOPIC_SHORT.stage_1;
  }
  return 'Belum Mulai Bermain';
}

export function buildRiftboundGameRecord(student: StudentProgress): GameProgressRecord {
  return {
    appId: 'riftbound',
    appTitle: 'Riftbound: Slayer Corps',
    subject: 'Informatika',
    score: computeStudentScore(student),
    stagesCompleted: student.completedStages?.length ?? 0,
    totalStages: 3,
    puzzlesCorrect: student.puzzlesCorrect ?? 0,
    puzzlesAttempted: student.puzzlesAttempted ?? 0,
    lastStageLabel: getStageProgressLabel(student),
    lastPlayedAt: student.updatedAt ?? Date.now(),
  };
}

export function getStudentGameList(student: StudentProgress): GameProgressRecord[] {
  const records = { ...(student.gameRecords ?? {}) };
  if (
    !records.riftbound &&
    ((student.puzzlesAttempted ?? 0) > 0 ||
      (student.completedStages?.length ?? 0) > 0 ||
      (student.totalKills ?? 0) > 0)
  ) {
    records.riftbound = buildRiftboundGameRecord(student);
  }
  return Object.values(records).sort((a, b) => b.lastPlayedAt - a.lastPlayedAt);
}

export function getDisplayClassName(className?: string): string {
  const clean = (className ?? '').trim();
  return clean || 'Tanpa Kelas';
}

export function getUniqueClasses(students: readonly StudentProgress[]): string[] {
  const set = new Set<string>();
  for (const s of students) {
    set.add(getDisplayClassName(s.className));
  }
  return Array.from(set).sort((a, b) => {
    if (a === 'Tanpa Kelas') return 1;
    if (b === 'Tanpa Kelas') return -1;
    return a.localeCompare(b, 'id', { numeric: true });
  });
}

export function filterStudentsForAdmin(
  students: readonly StudentProgress[],
  filter: AdminStudentFilter
): StudentProgress[] {
  const q = filter.searchQuery.trim().toLowerCase();
  const classTarget = filter.classFilter;
  const subjectTarget = filter.subjectFilter ?? 'Semua';

  return students
    .filter((s) => {
      if (classTarget !== 'Semua' && getDisplayClassName(s.className) !== classTarget) {
        return false;
      }
      if (subjectTarget !== 'Semua') {
        const games = getStudentGameList(s);
        const matchesSubject = games.some((g) => g.subject === subjectTarget);
        if (!matchesSubject) return false;
      }
      if (!q) return true;
      const games = getStudentGameList(s);
      return (
        s.username.toLowerCase().includes(q) ||
        getDisplayClassName(s.className).toLowerCase().includes(q) ||
        games.some(
          (g) =>
            g.appTitle.toLowerCase().includes(q) ||
            g.subject.toLowerCase().includes(q)
        )
      );
    })
    .sort((a, b) => computeStudentScore(b) - computeStudentScore(a) || b.updatedAt - a.updatedAt);
}

export function computeClassSummaries(students: readonly StudentProgress[]): ClassSummaryRow[] {
  const groups = new Map<string, StudentProgress[]>();
  for (const s of students) {
    const cls = getDisplayClassName(s.className);
    const list = groups.get(cls) ?? [];
    list.push(s);
    groups.set(cls, list);
  }

  return Array.from(groups.entries())
    .map(([className, list]) => {
      const totalScore = list.reduce((sum, s) => sum + computeStudentScore(s), 0);
      const totalAcc = list.reduce((sum, s) => sum + computeAccuracy(s), 0);
      const totalStagesCleared = list.reduce(
        (sum, s) => sum + (s.completedStages?.length ?? 0),
        0
      );
      return {
        className,
        studentCount: list.length,
        avgScore: Math.round(totalScore / list.length),
        avgAccuracy: Math.round(totalAcc / list.length),
        totalStagesCleared,
      };
    })
    .sort((a, b) => {
      if (a.className === 'Tanpa Kelas') return 1;
      if (b.className === 'Tanpa Kelas') return -1;
      return a.className.localeCompare(b.className, 'id', { numeric: true });
    });
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function studentsToCsv(students: readonly StudentProgress[]): string {
  const headers = [
    'Nama Lengkap',
    'Kelas',
    'Game / Mapel',
    'Progres Stage',
    'Soal Benar',
    'Total Soal',
    'Akurasi (%)',
    'Skor Total',
    'Terakhir Aktif',
  ];

  const rows = students.map((s) => {
    const games = getStudentGameList(s);
    const gameSummary =
      games.length > 0
        ? games.map((g) => `${g.appTitle} (${g.subject})`).join('; ')
        : 'Riftbound: Slayer Corps (Informatika)';

    return [
      s.username,
      getDisplayClassName(s.className),
      gameSummary,
      getStageProgressLabel(s),
      s.puzzlesCorrect,
      s.puzzlesAttempted,
      computeAccuracy(s),
      computeStudentScore(s),
      new Date(s.updatedAt).toISOString(),
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}

export function parseStudentsImportJson(rawJson: string): StudentProgress[] {
  const parsed = JSON.parse(rawJson);
  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray(parsed.students)
      ? parsed.students
      : null;

  if (!list) {
    throw new Error('Format JSON tidak valid. Harus berupa array siswa atau objek { students: [...] }.');
  }

  return list.filter(
    (item: unknown): item is StudentProgress =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as StudentProgress).username === 'string' &&
      (item as StudentProgress).username.trim().length > 0
  );
}
