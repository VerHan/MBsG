import test from 'node:test';
import assert from 'node:assert/strict';
import type { PuzzleQuestion } from '../types';
import {
  createPuzzleSessionStore,
  getOrCreatePuzzleSession,
  resolvePuzzleSession,
  savePuzzleSessionProgress,
} from './chestPuzzleSession';

function makeQuestion(
  id: string,
  stage: 1 | 2 | 3 = 1,
  category: PuzzleQuestion['category'] = 'algoritma'
): PuzzleQuestion {
  return {
    id,
    stage,
    category,
    difficulty: 'easy',
    question: `Pertanyaan ${id}`,
    options: ['Opsi A', 'Opsi B', 'Opsi C', 'Opsi D'],
    correctIndex: 0,
    explanation: `Penjelasan ${id}`,
    clue: `Clue ${id}`,
    usedIn: ['chest', 'shrine', 'terminal'],
  };
}

const SAMPLE_BANK: PuzzleQuestion[] = [
  makeQuestion('p1_q1', 1, 'algoritma'),
  makeQuestion('p1_q2', 1, 'algoritma'),
  makeQuestion('p1_q3', 1, 'algoritma'),
  makeQuestion('p1_q4', 1, 'algoritma'),
  makeQuestion('p3_q1', 3, 'gerbang_logika'),
];

test('re-opening a chest after closing without answering keeps the exact same question', () => {
  let store = createPuzzleSessionStore();

  const first = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_1',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 1,
    allQuestions: SAMPLE_BANK,
    answeredPuzzleIds: [],
    random: () => 0.1,
  });
  store = first.store;

  // Player exits to fight a nearby monster without answering
  store = savePuzzleSessionProgress(store, 'chest_1', {
    stepIndex: 0,
    correctCount: 0,
    logs: [],
  });

  // Re-open with a totally different RNG output — must still return the locked question
  const second = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_1',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 1,
    allQuestions: SAMPLE_BANK,
    answeredPuzzleIds: [],
    random: () => 0.99,
  });

  assert.deepEqual(
    second.session.questions.map((q) => q.id),
    first.session.questions.map((q) => q.id)
  );
  assert.equal(second.session.stepIndex, 0);
});

test('multi-question chest preserves question set and stepIndex when exiting mid-way', () => {
  let store = createPuzzleSessionStore();

  const first = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_rare_1',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 2,
    allQuestions: SAMPLE_BANK,
    answeredPuzzleIds: [],
    random: () => 0.2,
  });
  store = first.store;
  assert.equal(first.session.questions.length, 2);

  // Player answers Soal 1/2 correctly, advances to Soal 2/2, then flees from a monster
  const log1 = {
    questionId: first.session.questions[0].id,
    category: 'algoritma' as const,
    difficulty: 'easy' as const,
    correct: true,
    timestamp: 1000,
  };
  store = savePuzzleSessionProgress(store, 'chest_rare_1', {
    stepIndex: 1,
    correctCount: 1,
    logs: [log1],
  });

  const resumed = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_rare_1',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 2,
    allQuestions: SAMPLE_BANK,
    answeredPuzzleIds: [],
    random: () => 0.85,
  });

  assert.deepEqual(
    resumed.session.questions.map((q) => q.id),
    first.session.questions.map((q) => q.id)
  );
  assert.equal(resumed.session.stepIndex, 1);
  assert.equal(resumed.session.correctCount, 1);
  assert.equal(resumed.session.logs.length, 1);
});

test('answering wrong rotates the chest to a different question on next open, then locks the new question on exit', () => {
  let store = createPuzzleSessionStore();

  const first = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_1',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 1,
    allQuestions: SAMPLE_BANK,
    answeredPuzzleIds: [],
    random: () => 0,
  });
  store = first.store;
  const firstId = first.session.questions[0].id;

  // Player answers wrong
  store = resolvePuzzleSession(store, 'chest_1', {
    success: false,
    failedQuestionIds: [firstId],
  });

  // Re-open with the exact same RNG (0) — must NOT repeat the failed question
  const afterWrong = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_1',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 1,
    allQuestions: SAMPLE_BANK,
    answeredPuzzleIds: [],
    random: () => 0,
  });
  store = afterWrong.store;
  const secondId = afterWrong.session.questions[0].id;

  assert.notEqual(secondId, firstId, 'Question must change after a wrong answer');

  // If the player exits this new question without answering, it stays locked to secondId
  const reopenedNew = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_1',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 1,
    allQuestions: SAMPLE_BANK,
    answeredPuzzleIds: [],
    random: () => 0.75,
  });
  assert.equal(reopenedNew.session.questions[0].id, secondId);
});

test('two different chests keep independent locked questions and prefer distinct questions', () => {
  let store = createPuzzleSessionStore();

  const chestA = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_a',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 1,
    allQuestions: SAMPLE_BANK,
    answeredPuzzleIds: [],
    random: () => 0,
  });
  store = chestA.store;

  const chestB = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_b',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 1,
    allQuestions: SAMPLE_BANK,
    answeredPuzzleIds: [],
    random: () => 0,
  });
  store = chestB.store;

  assert.notEqual(
    chestA.session.questions[0].id,
    chestB.session.questions[0].id,
    'Adjacent unopened chests should prefer different questions'
  );

  // Returning to chest A still gives chest A's original question
  const chestAAgain = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_a',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 1,
    allQuestions: SAMPLE_BANK,
    answeredPuzzleIds: [],
    random: () => 0.5,
  });
  assert.equal(chestAAgain.session.questions[0].id, chestA.session.questions[0].id);
});

test('completing a chest clears its active session and failure history', () => {
  let store = createPuzzleSessionStore();
  const opened = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_1',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 1,
    allQuestions: SAMPLE_BANK,
    answeredPuzzleIds: [],
    random: () => 0,
  });
  store = resolvePuzzleSession(opened.store, 'chest_1', {
    success: false,
    failedQuestionIds: [opened.session.questions[0].id],
  });
  assert.ok(store.lastFailedIds['chest_1']);

  const retry = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_1',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 1,
    allQuestions: SAMPLE_BANK,
    answeredPuzzleIds: [],
    random: () => 0,
  });
  store = resolvePuzzleSession(retry.store, 'chest_1', { success: true });
  assert.equal(store.active['chest_1'], undefined);
  assert.equal(store.lastFailedIds['chest_1'], undefined);
});

test('single-question bank still returns a question instead of empty after a wrong answer', () => {
  const tinyBank = [makeQuestion('only_q', 1, 'algoritma')];
  let store = createPuzzleSessionStore();
  const first = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_tiny',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 1,
    allQuestions: tinyBank,
    answeredPuzzleIds: [],
    random: () => 0,
  });
  store = resolvePuzzleSession(first.store, 'chest_tiny', {
    success: false,
    failedQuestionIds: ['only_q'],
  });
  const retry = getOrCreatePuzzleSession(store, {
    interactableId: 'chest_tiny',
    trigger: 'chest',
    stageNumber: 1,
    questionsRequired: 1,
    allQuestions: tinyBank,
    answeredPuzzleIds: [],
    random: () => 0,
  });
  assert.equal(retry.session.questions.length, 1);
  assert.equal(retry.session.questions[0].id, 'only_q');
});
