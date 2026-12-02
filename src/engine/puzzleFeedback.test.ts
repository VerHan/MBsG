import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { PuzzleQuestion } from '../types';
import {
  PUZZLE_CLUES,
  doesClueLeakAnswer,
  getPuzzleFeedback,
  resolvePuzzleOptionState,
} from './puzzleFeedback';

test('Wrong answer NEVER highlights the correct option in green', () => {
  const correctIndex = 2;
  const wrongSelection = 0;

  assert.equal(
    resolvePuzzleOptionState({ optionIndex: 0, selectedIndex: wrongSelection, correctIndex }),
    'wrong'
  );
  assert.equal(
    resolvePuzzleOptionState({ optionIndex: 1, selectedIndex: wrongSelection, correctIndex }),
    'muted'
  );
  // The real correct answer MUST remain muted, NOT 'correct'!
  assert.equal(
    resolvePuzzleOptionState({ optionIndex: 2, selectedIndex: wrongSelection, correctIndex }),
    'muted'
  );
  assert.equal(
    resolvePuzzleOptionState({ optionIndex: 3, selectedIndex: wrongSelection, correctIndex }),
    'muted'
  );

  // Correct answer DOES highlight the chosen correct option
  assert.equal(
    resolvePuzzleOptionState({ optionIndex: 2, selectedIndex: 2, correctIndex }),
    'correct'
  );
  assert.equal(
    resolvePuzzleOptionState({ optionIndex: 0, selectedIndex: 2, correctIndex }),
    'muted'
  );
});

test('All 150 questions in puzzles.json have spoiler-free clues on wrong answers and full explanations on correct answers', () => {
  const raw = fs.readFileSync(path.resolve(process.cwd(), 'src/data/puzzles.json'), 'utf8');
  const parsed = JSON.parse(raw) as { questions: PuzzleQuestion[] };

  assert.equal(parsed.questions.length, 150);

  for (const q of parsed.questions) {
    assert.ok(
      typeof PUZZLE_CLUES[q.id] === 'string' && PUZZLE_CLUES[q.id].length > 15,
      `Question ${q.id} must have a dedicated clue`
    );

    const wrongIdx = (q.correctIndex + 1) % q.options.length;
    const wrongFeedback = getPuzzleFeedback(q, wrongIdx);
    const correctOption = q.options[q.correctIndex];

    assert.equal(wrongFeedback.mode, 'clue', `Question ${q.id} wrong answer must return clue mode`);
    assert.equal(
      wrongFeedback.body,
      PUZZLE_CLUES[q.id],
      `Question ${q.id} must use its handcrafted clue without falling back due to leak`
    );
    assert.equal(
      doesClueLeakAnswer(wrongFeedback.body, correctOption),
      false,
      `Clue for ${q.id} must NOT leak correct option "${correctOption}": "${wrongFeedback.body}"`
    );

    const rightFeedback = getPuzzleFeedback(q, q.correctIndex);
    assert.equal(rightFeedback.mode, 'explanation');
    assert.equal(rightFeedback.body, q.explanation);
  }
});

test('Custom question without handcrafted clue safely falls back without leaking explanation', () => {
  const customQ: PuzzleQuestion = {
    id: 'custom_99',
    stage: 1,
    difficulty: 'easy',
    category: 'Algoritma',
    question: 'Contoh soal?',
    options: ['Alpha', 'Beta', 'Gamma', 'Delta'],
    correctIndex: 1,
    explanation: 'Beta adalah jawaban yang benar.',
    usedIn: ['chest'],
  };

  const wrong = getPuzzleFeedback(customQ, 0);
  assert.equal(wrong.mode, 'clue');
  assert.equal(wrong.body.toLowerCase().includes('beta'), false);
});
