// ============================================================
// MBsG — Pure Student Analytics, Class Filtering & Export Logic
// Decoupled from browser/DOM/Firebase so unit tests can verify
// scoring, class grouping, filtering, CSV export & JSON merge.
// ============================================================

import type { GameProgressRecord, StageKey, StageStatsRecord, StudentProgress } from '../types';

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

export interface StageGradeBreakdown {
  stageKey: StageKey;
  stageShort: string;
  stageTitle: string;
  topicLabel: string;
  puzzlesCorrect: number;
  puzzlesAttempted: number;
  /** Percentage grade 0..100 for chest answers on this stage, or null if not attempted yet */
  gradePercent: number | null;
  kills: number;
  bestKills: number;
  cleared: boolean;
  predicate: string;
}

const STAGE_META: Record<
  StageKey,
  { short: string; title: string; topic: string }
> = {
  stage_1: {
    short: 'S1',
    title: 'Stage 1',
    topic: 'Berpikir Komputasional Bag. 1',
  },
  stage_2: {
    short: 'S2',
    title: 'Stage 2',
    topic: 'Berpikir Komputasional Bag. 2',
  },
  stage_3: {
    short: 'S3',
    title: 'Stage 3',
    topic: 'Gerbang Logika & Boolean Bag. 1',
  },
  stage_4: {
    short: 'S4',
    title: 'Stage 4',
    topic: 'Kecerdasan Artifisial (AI)',
  },
  stage_5: {
    short: 'S5',
    title: 'Stage 5',
    topic: 'Keamanan Siber (Cyber Security)',
  },
};

const STAGE_KEYS_ORDER: readonly StageKey[] = ['stage_1', 'stage_2', 'stage_3', 'stage_4', 'stage_5'];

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

export function getGradePredicate(percent: number | null): string {
  if (percent === null) return 'Belum Mulai';
  if (percent >= 85) return 'Sangat Baik';
  if (percent >= 70) return 'Baik';
  if (percent >= 55) return 'Cukup';
  return 'Perlu Bimbingan';
}

function inferStageFromQuestionId(questionId: string): StageKey | null {
  const lower = questionId.toLowerCase();
  if (lower.startsWith('s1_')) return 'stage_1';
  if (lower.startsWith('s2_')) return 'stage_2';
  if (lower.startsWith('s3_')) return 'stage_3';
  if (lower.startsWith('s4_')) return 'stage_4';
  if (lower.startsWith('s5_')) return 'stage_5';
  return null;
}

/**
 * Computes per-stage chest percentage grade (0–100%), chest counts, and kills
 * for Stage 1 through Stage 5. Falls back cleanly for legacy student records
 * that were saved before `stageStats` existed.
 */
export function getStudentStageBreakdown(student: StudentProgress): StageGradeBreakdown[] {
  const completedSet = new Set<StageKey>(student.completedStages ?? []);
  const storedStats = student.stageStats ?? {};
  const hasAnyStoredStats = Object.keys(storedStats).length > 0;

  // Fallback aggregation from recentAnswers for legacy records without stageStats
  const legacyByStage: Record<StageKey, { attempted: number; correct: number }> = {
    stage_1: { attempted: 0, correct: 0 },
    stage_2: { attempted: 0, correct: 0 },
    stage_3: { attempted: 0, correct: 0 },
    stage_4: { attempted: 0, correct: 0 },
    stage_5: { attempted: 0, correct: 0 },
  };
  if (!hasAnyStoredStats && Array.isArray(student.recentAnswers) && student.recentAnswers.length > 0) {
    for (const log of student.recentAnswers) {
      const sk = log.stageKey ?? inferStageFromQuestionId(log.questionId);
      if (sk) {
        legacyByStage[sk].attempted += 1;
        if (log.correct) legacyByStage[sk].correct += 1;
      }
    }
  }

  return STAGE_KEYS_ORDER.map((stageKey) => {
    const meta = STAGE_META[stageKey];
    const rec: StageStatsRecord | undefined = storedStats[stageKey];
    const cleared = Boolean(rec?.cleared) || completedSet.has(stageKey);
    const bestKills = Math.max(rec?.bestKills ?? 0, student.stageBestKills?.[stageKey] ?? 0);
    const kills = Math.max(rec?.kills ?? 0, bestKills);

    let puzzlesAttempted = rec?.puzzlesAttempted ?? 0;
    let puzzlesCorrect = rec?.puzzlesCorrect ?? 0;

    if (!rec && legacyByStage[stageKey].attempted > 0) {
      puzzlesAttempted = legacyByStage[stageKey].attempted;
      puzzlesCorrect = legacyByStage[stageKey].correct;
    } else if (
      !hasAnyStoredStats &&
      stageKey === 'stage_1' &&
      puzzlesAttempted === 0 &&
      (student.puzzlesAttempted ?? 0) > 0 &&
      completedSet.size <= 1
    ) {
      // Legacy student who only played Stage 1 before stageStats existed
      puzzlesAttempted = student.puzzlesAttempted;
      puzzlesCorrect = student.puzzlesCorrect;
    }

    const gradePercent =
      puzzlesAttempted > 0 ? Math.round((puzzlesCorrect / puzzlesAttempted) * 100) : null;

    return {
      stageKey,
      stageShort: meta.short,
      stageTitle: meta.title,
      topicLabel: meta.topic,
      puzzlesCorrect,
      puzzlesAttempted,
      gradePercent,
      kills,
      bestKills,
      cleared,
      predicate: getGradePredicate(gradePercent),
    };
  });
}

export function getStageProgressLabel(student: StudentProgress): string {
  const completed = student.completedStages ?? [];
  if (completed.length >= 5) {
    return 'Tuntas 5/5 Stage';
  }
  if (completed.length === 4) {
    return 'Stage 4/5 · Lanjut Stage 5 (Cyber Security)';
  }
  if (completed.length === 3) {
    return 'Stage 3/5 · Lanjut Stage 4 (AI)';
  }
  if (completed.length === 2) {
    return 'Stage 2/5 · Lanjut Stage 3 (Logika)';
  }
  if (completed.length === 1) {
    return 'Stage 1/5 · Lanjut Stage 2 (Komputasi 2)';
  }
  if ((student.puzzlesAttempted ?? 0) > 0 || (student.totalKills ?? 0) > 0) {
    return `${STAGE_META.stage_1.title} · ${STAGE_META.stage_1.topic}`;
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
    totalStages: 5,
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
    'Total Kill',
    'Nilai Stage 1 (%)',
    'Chest S1 (Benar/Total)',
    'Kill S1',
    'Nilai Stage 2 (%)',
    'Chest S2 (Benar/Total)',
    'Kill S2',
    'Nilai Stage 3 (%)',
    'Chest S3 (Benar/Total)',
    'Kill S3',
    'Nilai Stage 4 AI (%)',
    'Chest S4 (Benar/Total)',
    'Kill S4',
    'Nilai Stage 5 Cyber (%)',
    'Chest S5 (Benar/Total)',
    'Kill S5',
    'Soal Benar Total',
    'Total Soal',
    'Nilai Total (%)',
    'Skor Total',
    'Terakhir Aktif',
  ];

  const rows = students.map((s) => {
    const games = getStudentGameList(s);
    const gameSummary =
      games.length > 0
        ? games.map((g) => `${g.appTitle} (${g.subject})`).join('; ')
        : 'Riftbound: Slayer Corps (Informatika)';
    const [s1, s2, s3, s4, s5] = getStudentStageBreakdown(s);

    return [
      s.username,
      getDisplayClassName(s.className),
      gameSummary,
      getStageProgressLabel(s),
      s.totalKills,
      s1.gradePercent !== null ? `${s1.gradePercent}%` : '-',
      `${s1.puzzlesCorrect}/${s1.puzzlesAttempted}`,
      s1.kills,
      s2.gradePercent !== null ? `${s2.gradePercent}%` : '-',
      `${s2.puzzlesCorrect}/${s2.puzzlesAttempted}`,
      s2.kills,
      s3.gradePercent !== null ? `${s3.gradePercent}%` : '-',
      `${s3.puzzlesCorrect}/${s3.puzzlesAttempted}`,
      s3.kills,
      s4.gradePercent !== null ? `${s4.gradePercent}%` : '-',
      `${s4.puzzlesCorrect}/${s4.puzzlesAttempted}`,
      s4.kills,
      s5.gradePercent !== null ? `${s5.gradePercent}%` : '-',
      `${s5.puzzlesCorrect}/${s5.puzzlesAttempted}`,
      s5.kills,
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
