import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ABYSSAL_TRUTH_CHRONICLE,
  FLOATING_ISLANDS_LAYER,
  PROLOGUE_CHAPTERS,
  STAGE_CLEAR_LORE,
  WORLD_STAGE_LORE,
  getStageDepthLabel,
} from './worldLore';

test('WORLD_STAGE_LORE defines all 9 stages with monotonically descending depths', () => {
  assert.equal(WORLD_STAGE_LORE.length, 9);
  assert.equal(FLOATING_ISLANDS_LAYER.altitudeMeters, 2400);

  for (let i = 0; i < WORLD_STAGE_LORE.length; i++) {
    const entry = WORLD_STAGE_LORE[i];
    assert.equal(entry.stageNumber, i + 1);
    if (i > 0) {
      assert.ok(
        entry.depthMeters < WORLD_STAGE_LORE[i - 1].depthMeters,
        `Stage ${entry.stageNumber} depth (${entry.depthMeters}) must be deeper than Stage ${i}`
      );
    }
  }
});

test('Stage 1 is on the surface ending at the cave entrance, Stages 2-9 are underground', () => {
  const stage1 = WORLD_STAGE_LORE[0];
  assert.equal(stage1.environment, 'surface');
  assert.equal(stage1.depthMeters, 0);
  assert.match(stage1.exitLandmark, /Mulut Goa/i);
  assert.equal(stage1.playableNow, true);

  for (const entry of WORLD_STAGE_LORE.slice(1)) {
    assert.notEqual(entry.environment, 'surface');
    assert.ok(entry.depthMeters < 0);
  }

  // Stages 1-5 are currently playable; Stages 6-9 are roadmap lore strata
  assert.equal(WORLD_STAGE_LORE.filter((s) => s.playableNow).length, 5);
  assert.equal(WORLD_STAGE_LORE[8].depthMeters, -4800);
  assert.match(WORLD_STAGE_LORE[8].title, /Naga Abyssal/i);
});

test('Prologue, stage clear lore, and Stage 9 truth chronicle cover core lore canon', () => {
  assert.equal(PROLOGUE_CHAPTERS.length, 4);
  assert.ok(PROLOGUE_CHAPTERS.some((c) => /Drop Pod/i.test(c.body) || /Drop Pod/i.test(c.altitudeLabel)));
  assert.ok(STAGE_CLEAR_LORE.stage_1.title.length > 0);
  assert.ok(STAGE_CLEAR_LORE.stage_2.title.length > 0);
  assert.ok(STAGE_CLEAR_LORE.stage_3.title.length > 0);
  assert.ok(STAGE_CLEAR_LORE.stage_4.title.length > 0);
  assert.ok(STAGE_CLEAR_LORE.stage_5.title.length > 0);
  assert.equal(ABYSSAL_TRUTH_CHRONICLE.pillars.length, 4);
  assert.equal(getStageDepthLabel(1), '0 m');
  assert.equal(getStageDepthLabel(2), '-450 m');
  assert.equal(getStageDepthLabel(3), '-1.100 m');
  assert.equal(getStageDepthLabel(4), '-1.750 m');
  assert.equal(getStageDepthLabel(5), '-2.350 m');
  assert.equal(getStageDepthLabel(9), '-4.800 m');
});
