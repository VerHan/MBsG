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
  buildStagePages,
  getAdjacentPageTarget,
  getStudyGuideForMode,
  STAGE_GUIDE_ORDER,
  STAGE_STUDY_GUIDES,
  STAGE_STUDY_THEMES,
} from './studyGuides';

test('MBsG platform catalog exposes Riftbound as playable alongside extensible multi-subject games with full profile metadata', () => {
  assert.ok(PLATFORM_GAMES.length >= 6, 'Expected at least 6 catalog games');

  const riftbound = PLATFORM_GAMES.find((g) => g.id === 'riftbound');
  assert.ok(riftbound, 'Riftbound must be present in PLATFORM_GAMES');
  assert.equal(riftbound.status, 'playable');
  assert.equal(riftbound.subject, 'Informatika');
  assert.equal(riftbound.stageCount, 5);
  assert.equal(riftbound.questionCount, 150);

  // Every catalog game must have complete editorial profile metadata, CP, and rules-only instructions
  for (const game of PLATFORM_GAMES) {
    assert.ok(game.title.length > 0);
    assert.ok(game.subjectFocus.length > 5);
    assert.ok(game.learningPurpose.length > 25);
    assert.ok(game.cpStatement.length > 30, `Missing CP statement on ${game.id}`);
    assert.ok(game.learningObjectives.length >= 3);
    assert.ok(game.gameRules.length >= 4, `Expected >= 4 rules on ${game.id}`);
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
  assert.ok(uploaded.cpStatement.includes('IPA'));
  assert.ok(uploaded.gameRules.length >= 3);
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

test('per-stage Study Guides cover Stage 1 through Stage 5 with multi-page workbooks and cross-stage pagination', () => {
  assert.deepEqual(STAGE_GUIDE_ORDER, ['stage_1', 'stage_2', 'stage_3', 'stage_4', 'stage_5']);

  for (const key of STAGE_GUIDE_ORDER) {
    const guide = STAGE_STUDY_GUIDES[key];
    assert.ok(guide, `Missing guide for ${key}`);
    assert.ok(STAGE_STUDY_THEMES[key], `Missing visual theme for ${key}`);
    assert.ok(guide.topics.length >= 3, `${key} should have >= 3 core topic blocks`);
    assert.ok(guide.referenceRows.length >= 5, `${key} should have >= 5 reference table rows`);
    assert.ok(guide.quickChecks.length >= 3, `${key} should have >= 3 quick-check flashcards`);
    assert.ok(guide.chestTips.length >= 3, `${key} should have >= 3 chest/boss tips`);

    const pages = buildStagePages(guide);
    assert.equal(pages.length, guide.topics.length + 3);
    assert.equal(pages[0].kind, 'overview');
    assert.equal(pages[1].kind, 'lesson');
    assert.equal(pages[pages.length - 2].kind, 'reference');
    assert.equal(pages[pages.length - 1].kind, 'practice');
    assert.equal(pages[0].pageNumber, 1);
    assert.equal(pages[pages.length - 1].pageNumber, pages.length);
  }

  // Pagination stays inside Stage 1, crosses to Stage 2 at boundary, and stops at Stage 3 end
  assert.equal(getAdjacentPageTarget('stage_1', 0, 'prev'), null);
  assert.deepEqual(getAdjacentPageTarget('stage_1', 0, 'next'), {
    stageKey: 'stage_1',
    pageIndex: 1,
    changedStage: false,
  });
  const s1Last = buildStagePages(STAGE_STUDY_GUIDES.stage_1).length - 1;
  assert.deepEqual(getAdjacentPageTarget('stage_1', s1Last, 'next'), {
    stageKey: 'stage_2',
    pageIndex: 0,
    changedStage: true,
  });
  assert.deepEqual(getAdjacentPageTarget('stage_2', 0, 'prev'), {
    stageKey: 'stage_1',
    pageIndex: s1Last,
    changedStage: true,
  });
  const s3Last = buildStagePages(STAGE_STUDY_GUIDES.stage_3).length - 1;
  assert.deepEqual(getAdjacentPageTarget('stage_3', s3Last, 'next'), {
    stageKey: 'stage_4',
    pageIndex: 0,
    changedStage: true,
  });
  const s5Last = buildStagePages(STAGE_STUDY_GUIDES.stage_5).length - 1;
  assert.equal(getAdjacentPageTarget('stage_5', s5Last, 'next'), null);

  assert.equal(getStudyGuideForMode('stage_1').stageNumber, 1);
  assert.equal(getStudyGuideForMode('survival').stageNumber, 1);
  assert.equal(getStudyGuideForMode('stage_2').stageNumber, 2);
  assert.equal(getStudyGuideForMode('defense').stageNumber, 2);
  assert.equal(getStudyGuideForMode('stage_3').stageNumber, 3);
  assert.equal(getStudyGuideForMode('stage_4').stageNumber, 4);
  assert.equal(getStudyGuideForMode('stage_5').stageNumber, 5);

  // Stage 1: Berpikir Komputasional (Bagian 1 — 4 Pillars, Flowchart & Pseudocode, Simulator)
  const s1 = STAGE_STUDY_GUIDES.stage_1;
  assert.match(s1.subjectTopic, /Berpikir Komputasional.*Bagian 1/i);
  assert.equal(s1.topics.length, 3);
  assert.equal(s1.topics[0].subConcepts?.length, 4);
  assert.equal(s1.topics[1].symbolTable?.rows.length, 5);
  assert.ok(s1.topics[1].codeBlock?.code.includes('IF hp < 50 THEN'));
  assert.equal(s1.topics[2].embedFlowchartSimulator, true);

  // Stage 2: Berpikir Komputasional (Bagian 2 — 3 Control Structures + Trace Table, Bubble Sort, Simulator)
  const s2 = STAGE_STUDY_GUIDES.stage_2;
  assert.match(s2.subjectTopic, /Berpikir Komputasional.*Bagian 2/i);
  assert.equal(s2.topics.length, 3);
  assert.equal(s2.topics[0].controlStructures?.length, 3);
  assert.equal(s2.topics[0].controlStructures?.[2].traceTable?.rows.length, 5);
  assert.deepEqual(s2.topics[1].sortWalkthrough?.initialArray, [25, 10, 30, 5]);
  assert.deepEqual(s2.topics[1].sortWalkthrough?.finalSorted, [5, 10, 25, 30]);
  assert.equal(s2.topics[2].embedFlowchartSimulator, true);

  // Stage 3: Gerbang Logika & Aljabar Boolean (Bagian 1)
  const s3 = STAGE_STUDY_GUIDES.stage_3;
  assert.match(s3.subjectTopic, /Gerbang Logika.*Bagian 1/i);
  assert.equal(s3.topics.length, 4);

  // Stage 4: Kecerdasan Artifisial (AI) & Prompt Engineering + AI Lab
  const s4 = STAGE_STUDY_GUIDES.stage_4;
  assert.match(s4.subjectTopic, /Kecerdasan Artifisial/i);
  assert.equal(s4.topics.length, 4);
  assert.equal(s4.topics[3].embedAiLab, true);

  // Stage 5: Keamanan Siber (Cyber Security) & Privasi + Cyber Lab
  const s5 = STAGE_STUDY_GUIDES.stage_5;
  assert.match(s5.subjectTopic, /Keamanan Siber/i);
  assert.equal(s5.topics.length, 4);
  assert.equal(s5.topics[3].embedCyberLab, true);
});

