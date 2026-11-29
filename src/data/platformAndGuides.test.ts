import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createTeacherAppEntry,
  filterPlatformGames,
  mergeCatalogGames,
  PLATFORM_GAMES,
  PLATFORM_SUBJECTS,
  sanitizeExternalUrl,
} from './platformCatalog';
import {
  getStudyGuideForMode,
  STAGE_GUIDE_ORDER,
  STAGE_STUDY_GUIDES,
} from './studyGuides';

test('MBsG platform catalog exposes Riftbound as playable alongside extensible multi-subject games with full profile metadata', () => {
  assert.ok(PLATFORM_GAMES.length >= 6, 'Expected at least 6 catalog games');

  const riftbound = PLATFORM_GAMES.find((g) => g.id === 'riftbound');
  assert.ok(riftbound, 'Riftbound must be present in PLATFORM_GAMES');
  assert.equal(riftbound.status, 'playable');
  assert.equal(riftbound.subject, 'Informatika');
  assert.equal(riftbound.questionCount, 90);

  // Every catalog game must have complete editorial profile metadata
  for (const game of PLATFORM_GAMES) {
    assert.ok(game.title.length > 0);
    assert.ok(game.subjectFocus.length > 5);
    assert.ok(game.learningPurpose.length > 25);
    assert.ok(game.learningObjectives.length >= 3);
    assert.ok(game.creator.length > 3);
    assert.ok(game.classroomNote.length > 15);
    assert.ok(game.learningTopics.length >= 3);
    assert.ok(PLATFORM_SUBJECTS.includes(game.subject));
  }
});

test('teacher media upload creates valid entries, merges to catalog, and sanitizes external URLs', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeExternalUrl('data:text/html,<h1>x</h1>'), undefined);
  assert.equal(sanitizeExternalUrl('https://simulasi.belajar.id/fisika'), 'https://simulasi.belajar.id/fisika');

  const uploaded = createTeacherAppEntry({
    title: 'Lab Listrik Dinamis',
    subject: 'IPA',
    gradeRange: 'SMP Kelas IX',
    creator: 'Ibu Rina, S.Pd.',
    mediaFormat: 'Simulasi Interaktif',
    subjectFocus: 'Rangkaian Seri-Paralel & Hukum Ohm',
    learningPurpose: 'Membantu siswa merangkai sirkuit listrik secara aman dan melihat perubahan arus secara langsung.',
    topicsText: 'Hukum Ohm\nRangkaian Seri\nRangkaian Paralel',
    externalUrl: 'https://example.edu/lab-listrik',
  });

  assert.equal(uploaded.isTeacherUploaded, true);
  assert.equal(uploaded.status, 'external');
  assert.equal(uploaded.learningTopics.length, 3);
  assert.equal(uploaded.externalUrl, 'https://example.edu/lab-listrik');

  const merged = mergeCatalogGames(PLATFORM_GAMES, [uploaded]);
  assert.equal(merged.length, PLATFORM_GAMES.length + 1);
  assert.equal(merged[0].title, 'Lab Listrik Dinamis');
});

test('filterPlatformGames accurately filters by subject and search query', () => {
  const all = filterPlatformGames(PLATFORM_GAMES, 'Semua', '');
  assert.equal(all.length, PLATFORM_GAMES.length);

  const mathOnly = filterPlatformGames(PLATFORM_GAMES, 'Matematika', '');
  assert.equal(mathOnly.length, 1);
  assert.equal(mathOnly[0].id, 'math_quest');

  const ipaOnly = filterPlatformGames(PLATFORM_GAMES, 'IPA', '');
  assert.equal(ipaOnly.length, 2);

  const byKeyword = filterPlatformGames(PLATFORM_GAMES, 'Semua', 'gerbang logika');
  assert.equal(byKeyword.length, 1);
  assert.equal(byKeyword[0].id, 'riftbound');

  const noMatch = filterPlatformGames(PLATFORM_GAMES, 'IPS', 'biner');
  assert.equal(noMatch.length, 0);
});

test('per-stage Study Guides cover Stage 1, Stage 2, and Stage 3 with concepts, tables, quick checks, and tips', () => {
  assert.deepEqual(STAGE_GUIDE_ORDER, ['stage_1', 'stage_2', 'stage_3']);

  for (const key of STAGE_GUIDE_ORDER) {
    const guide = STAGE_STUDY_GUIDES[key];
    assert.ok(guide, `Missing guide for ${key}`);
    assert.ok(guide.topics.length >= 4, `${key} should have >= 4 core topic blocks`);
    assert.ok(guide.referenceRows.length >= 5, `${key} should have >= 5 reference table rows`);
    assert.ok(guide.quickChecks.length >= 3, `${key} should have >= 3 quick-check flashcards`);
    assert.ok(guide.chestTips.length >= 3, `${key} should have >= 3 chest/boss tips`);
  }

  assert.equal(getStudyGuideForMode('stage_1').stageNumber, 1);
  assert.equal(getStudyGuideForMode('survival').stageNumber, 1);
  assert.equal(getStudyGuideForMode('stage_2').stageNumber, 2);
  assert.equal(getStudyGuideForMode('defense').stageNumber, 2);
  assert.equal(getStudyGuideForMode('stage_3').stageNumber, 3);
});
