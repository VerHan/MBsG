import assert from 'node:assert/strict';
import test from 'node:test';
import type { StudentProgress } from '../types';
import {
  computeAccuracy,
  computeClassSummaries,
  computeStudentScore,
  filterStudentsForAdmin,
  getStageProgressLabel,
  getStudentStageBreakdown,
  getUniqueClasses,
  parseStudentsImportJson,
  studentsToCsv,
} from './studentAnalytics';

const SAMPLE_STUDENTS: StudentProgress[] = [
  {
    username: 'Budi Santoso',
    usernameKey: 'budi_santoso',
    className: 'VIII A',
    totalKills: 18,
    totalShards: 120,
    puzzlesAttempted: 20,
    puzzlesCorrect: 18,
    answeredPuzzleIds: ['s1_1', 's1_2'],
    modesCleared: ['traverse'],
    completedStages: ['stage_1'],
    stageStats: {
      stage_1: {
        stageKey: 'stage_1',
        puzzlesAttempted: 12,
        puzzlesCorrect: 11,
        kills: 18,
        bestKills: 18,
        cleared: true,
        lastPlayedAt: 1730000000000,
      },
      stage_2: {
        stageKey: 'stage_2',
        puzzlesAttempted: 8,
        puzzlesCorrect: 7,
        kills: 6,
        bestKills: 6,
        cleared: false,
        lastPlayedAt: 1730000000000,
      },
    },
    recentAnswers: [],
    updatedAt: 1730000000000,
  },
  {
    username: 'Siti Rahmawati',
    usernameKey: 'siti_rahmawati',
    className: 'VIII B',
    totalKills: 30,
    totalShards: 240,
    puzzlesAttempted: 25,
    puzzlesCorrect: 24,
    answeredPuzzleIds: ['s1_1', 's2_1'],
    modesCleared: ['traverse', 'boss'],
    completedStages: ['stage_1', 'stage_2', 'stage_3'],
    recentAnswers: [],
    updatedAt: 1730000500000,
  },
  {
    username: 'Andi Pratama',
    usernameKey: 'andi_pratama',
    className: 'VIII A',
    totalKills: 0,
    totalShards: 0,
    puzzlesAttempted: 0,
    puzzlesCorrect: 0,
    answeredPuzzleIds: [],
    modesCleared: [],
    completedStages: [],
    recentAnswers: [],
    updatedAt: 1729999000000,
  },
];

test('computeStudentScore, computeAccuracy, and getStageProgressLabel compute accurate student telemetry', () => {
  // Budi: 18*100 + 1*300 + 18*5 + 120 = 1800 + 300 + 90 + 120 = 2310
  assert.equal(computeStudentScore(SAMPLE_STUDENTS[0]), 2310);
  assert.equal(computeAccuracy(SAMPLE_STUDENTS[0]), 90);
  assert.match(getStageProgressLabel(SAMPLE_STUDENTS[0]), /Stage 1\/5/);

  assert.equal(computeAccuracy(SAMPLE_STUDENTS[2]), 0);
  assert.equal(getStageProgressLabel(SAMPLE_STUDENTS[2]), 'Belum Mulai Bermain');
  assert.match(getStageProgressLabel(SAMPLE_STUDENTS[1]), /Stage 3\/5/);
  assert.equal(
    getStageProgressLabel({
      ...SAMPLE_STUDENTS[1],
      completedStages: ['stage_1', 'stage_2', 'stage_3', 'stage_4', 'stage_5'],
    }),
    'Tuntas 5/5 Stage'
  );
});

test('getStudentStageBreakdown computes per-stage chest percentage grade, kills, and predicate', () => {
  const breakdown = getStudentStageBreakdown(SAMPLE_STUDENTS[0]);
  assert.equal(breakdown.length, 5);
  const [s1, s2, s3, s4, s5] = breakdown;
  assert.equal(s1.gradePercent, 92); // 11/12 = 91.67% -> 92%
  assert.equal(s1.kills, 18);
  assert.equal(s1.cleared, true);
  assert.equal(s1.predicate, 'Sangat Baik');

  assert.equal(s2.gradePercent, 88); // 7/8 = 87.5% -> 88%
  assert.equal(s2.kills, 6);
  assert.equal(s2.cleared, false);

  assert.equal(s3.gradePercent, null);
  assert.equal(s3.predicate, 'Belum Mulai');
  assert.equal(s4.stageKey, 'stage_4');
  assert.equal(s5.stageKey, 'stage_5');
});

test('admin class filter, search query, and per-class summaries work accurately', () => {
  assert.deepEqual(getUniqueClasses(SAMPLE_STUDENTS), ['VIII A', 'VIII B']);

  const classA = filterStudentsForAdmin(SAMPLE_STUDENTS, {
    classFilter: 'VIII A',
    searchQuery: '',
  });
  assert.equal(classA.length, 2);
  assert.equal(classA[0].username, 'Budi Santoso'); // higher score first

  const searchSiti = filterStudentsForAdmin(SAMPLE_STUDENTS, {
    classFilter: 'Semua',
    searchQuery: 'rahmawati',
  });
  assert.equal(searchSiti.length, 1);
  assert.equal(searchSiti[0].className, 'VIII B');

  const summaries = computeClassSummaries(SAMPLE_STUDENTS);
  assert.equal(summaries.length, 2);
  assert.equal(summaries[0].className, 'VIII A');
  assert.equal(summaries[0].studentCount, 2);
  assert.equal(summaries[1].className, 'VIII B');
  assert.equal(summaries[1].totalStagesCleared, 3);
});

test('studentsToCsv and parseStudentsImportJson safely serialize per-stage grades, kills, and import records', () => {
  const csv = studentsToCsv(SAMPLE_STUDENTS);
  const lines = csv.split('\n');
  assert.equal(lines.length, 4);
  assert.match(lines[0], /Total Kill,Nilai Stage 1 \(%\)/);
  assert.match(lines[1], /Budi Santoso,VIII A/);
  assert.match(lines[1], /92%,11\/12,18,88%,7\/8,6/);

  const imported = parseStudentsImportJson(JSON.stringify({ students: SAMPLE_STUDENTS }));
  assert.equal(imported.length, 3);
  assert.equal(imported[1].username, 'Siti Rahmawati');

  assert.throws(() => parseStudentsImportJson('{"invalid": true}'));
});
