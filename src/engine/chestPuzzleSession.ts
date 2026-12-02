// ============================================================
// RIFTBOUND: SLAYER CORPS — Persistent Chest Puzzle Sessions
// Keeps a chest's assigned question(s) unchanged if the player
// exits early (e.g., to fight a nearby monster), and rotates to
// a fresh, different question only after a wrong answer.
// ============================================================

import type { PuzzleQuestion, PuzzleTrigger, StageNumber, StudentAnswerLog } from '../types';
import { selectStagePuzzlePool } from './progressionRules';

export interface LockedPuzzleSession {
  interactableId: string;
  questions: PuzzleQuestion[];
  stepIndex: number;
  correctCount: number;
  logs: StudentAnswerLog[];
}

export interface PuzzleSessionStore {
  /** Unfinished sessions keyed by interactableId */
  active: Record<string, LockedPuzzleSession>;
  /** Most recently failed question IDs per interactableId so retries avoid repeating them */
  lastFailedIds: Record<string, string[]>;
}

export interface SelectQuestionsParams {
  allQuestions: readonly PuzzleQuestion[];
  trigger: PuzzleTrigger;
  stageNumber: StageNumber;
  questionsRequired: number;
  answeredPuzzleIds: readonly string[];
  excludeQuestionIds?: readonly string[];
  activeElsewhereIds?: readonly string[];
  random?: () => number;
}

export function createPuzzleSessionStore(): PuzzleSessionStore {
  return {
    active: {},
    lastFailedIds: {},
  };
}

function shuffleWithRng<T>(arr: readonly T[], random: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Selects stage-appropriate questions while avoiding recently failed IDs for the
 * same chest (so wrong answers always rotate to a different question when available)
 * and preferring questions not currently locked on other unopened chests.
 */
export function selectQuestionsForPuzzle(params: SelectQuestionsParams): PuzzleQuestion[] {
  const {
    allQuestions,
    trigger,
    stageNumber,
    questionsRequired,
    answeredPuzzleIds,
    excludeQuestionIds = [],
    activeElsewhereIds = [],
    random = Math.random,
  } = params;

  const needed = Math.max(1, Math.floor(questionsRequired));
  if (allQuestions.length === 0) return [];

  const { primary, fallback } = selectStagePuzzlePool(allQuestions, stageNumber);

  const filterTrigger = (list: PuzzleQuestion[]) => {
    const matched = list.filter((q) => q.usedIn.includes(trigger));
    return matched.length > 0 ? matched : list;
  };

  const primaryPool = filterTrigger(primary.length > 0 ? primary : [...allQuestions]);
  const fallbackPool = filterTrigger(fallback);

  const answeredSet = new Set(answeredPuzzleIds);
  const excludeSet = new Set(excludeQuestionIds);
  const elsewhereSet = new Set(activeElsewhereIds);

  const primaryFresh = shuffleWithRng(
    primaryPool.filter((q) => !answeredSet.has(q.id) && !excludeSet.has(q.id) && !elsewhereSet.has(q.id)),
    random
  );
  const fallbackFresh = shuffleWithRng(
    fallbackPool.filter((q) => !answeredSet.has(q.id) && !excludeSet.has(q.id) && !elsewhereSet.has(q.id)),
    random
  );
  const primaryElsewhereUnseen = shuffleWithRng(
    primaryPool.filter((q) => !answeredSet.has(q.id) && !excludeSet.has(q.id) && elsewhereSet.has(q.id)),
    random
  );
  const fallbackElsewhereUnseen = shuffleWithRng(
    fallbackPool.filter((q) => !answeredSet.has(q.id) && !excludeSet.has(q.id) && elsewhereSet.has(q.id)),
    random
  );
  const primarySeen = shuffleWithRng(
    primaryPool.filter((q) => answeredSet.has(q.id) && !excludeSet.has(q.id)),
    random
  );
  const fallbackSeen = shuffleWithRng(
    fallbackPool.filter((q) => answeredSet.has(q.id) && !excludeSet.has(q.id)),
    random
  );
  const excludedPrimary = shuffleWithRng(
    primaryPool.filter((q) => excludeSet.has(q.id)),
    random
  );
  const excludedFallback = shuffleWithRng(
    fallbackPool.filter((q) => excludeSet.has(q.id)),
    random
  );

  // Deduplicate by question ID while preserving bucket priority
  const picked: PuzzleQuestion[] = [];
  const pickedIds = new Set<string>();
  const buckets = [
    primaryFresh,
    fallbackFresh,
    primaryElsewhereUnseen,
    fallbackElsewhereUnseen,
    primarySeen,
    fallbackSeen,
    excludedPrimary,
    excludedFallback,
  ];

  for (const bucket of buckets) {
    for (const q of bucket) {
      if (pickedIds.has(q.id)) continue;
      pickedIds.add(q.id);
      picked.push(q);
      if (picked.length >= needed) return picked;
    }
  }

  return picked;
}

export interface OpenPuzzleSessionParams {
  interactableId: string;
  trigger: PuzzleTrigger;
  stageNumber: StageNumber;
  questionsRequired: number;
  allQuestions: readonly PuzzleQuestion[];
  answeredPuzzleIds: readonly string[];
  random?: () => number;
}

/**
 * Returns the existing locked session for an interactable if the player previously
 * closed it without failing; otherwise creates and locks a new session.
 */
export function getOrCreatePuzzleSession(
  store: PuzzleSessionStore,
  params: OpenPuzzleSessionParams
): { store: PuzzleSessionStore; session: LockedPuzzleSession } {
  const existing = store.active[params.interactableId];
  if (existing && existing.questions.length > 0) {
    return { store, session: existing };
  }

  const activeElsewhereIds: string[] = [];
  for (const [id, sess] of Object.entries(store.active)) {
    if (id === params.interactableId) continue;
    for (const q of sess.questions) {
      activeElsewhereIds.push(q.id);
    }
  }

  const questions = selectQuestionsForPuzzle({
    allQuestions: params.allQuestions,
    trigger: params.trigger,
    stageNumber: params.stageNumber,
    questionsRequired: params.questionsRequired,
    answeredPuzzleIds: params.answeredPuzzleIds,
    excludeQuestionIds: store.lastFailedIds[params.interactableId] ?? [],
    activeElsewhereIds,
    random: params.random,
  });

  const session: LockedPuzzleSession = {
    interactableId: params.interactableId,
    questions,
    stepIndex: 0,
    correctCount: 0,
    logs: [],
  };

  return {
    store: {
      active: {
        ...store.active,
        [params.interactableId]: session,
      },
      lastFailedIds: store.lastFailedIds,
    },
    session,
  };
}

/**
 * Persists partial progress (e.g., if a player exits to fight a monster after
 * clearing Soal 1/2 on a rare chest) without altering the locked question set.
 */
export function savePuzzleSessionProgress(
  store: PuzzleSessionStore,
  interactableId: string,
  progress: {
    stepIndex: number;
    correctCount: number;
    logs: readonly StudentAnswerLog[];
  }
): PuzzleSessionStore {
  const existing = store.active[interactableId];
  if (!existing) return store;

  const clampedStep = Math.max(
    0,
    Math.min(progress.stepIndex, Math.max(0, existing.questions.length - 1))
  );

  return {
    active: {
      ...store.active,
      [interactableId]: {
        ...existing,
        stepIndex: clampedStep,
        correctCount: Math.max(0, progress.correctCount),
        logs: [...progress.logs],
      },
    },
    lastFailedIds: store.lastFailedIds,
  };
}

/**
 * Resolves a session once completed or failed:
 * - On success: clears the locked session and any previous failure history.
 * - On wrong answer: removes the locked session and records the failed question ID(s)
 *   so the next open generates a different question.
 */
export function resolvePuzzleSession(
  store: PuzzleSessionStore,
  interactableId: string,
  outcome: {
    success: boolean;
    failedQuestionIds?: readonly string[];
  }
): PuzzleSessionStore {
  const existing = store.active[interactableId];
  const nextActive = { ...store.active };
  delete nextActive[interactableId];

  const nextLastFailed = { ...store.lastFailedIds };

  if (outcome.success) {
    delete nextLastFailed[interactableId];
  } else {
    const failed = new Set<string>();
    for (const id of outcome.failedQuestionIds ?? []) {
      if (id) failed.add(id);
    }
    if (existing) {
      const currentQ = existing.questions[existing.stepIndex];
      if (currentQ) failed.add(currentQ.id);
      for (const q of existing.questions) {
        failed.add(q.id);
      }
    }
    if (failed.size > 0) {
      nextLastFailed[interactableId] = Array.from(failed);
    }
  }

  return {
    active: nextActive,
    lastFailedIds: nextLastFailed,
  };
}
