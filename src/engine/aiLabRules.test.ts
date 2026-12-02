import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AI_HALLUCINATION_CASES,
  clampTemperature,
  evaluateClaimAudit,
  evaluatePromptBuild,
} from './aiLabRules.ts';

test('evaluatePromptBuild scores empty prompt low and complete R-C-T-C-F + CoT at 100', () => {
  const empty = evaluatePromptBuild({
    role: false,
    context: false,
    task: false,
    constraints: false,
    format: false,
    chainOfThought: false,
    temperature: 0.2,
  });
  assert.equal(empty.completenessScore, 0);
  assert.equal(empty.qualityTier, 'TERLALU UMUM');
  assert.equal(empty.temperatureProfileId, 'focused');

  const full = evaluatePromptBuild({
    role: true,
    context: true,
    task: true,
    constraints: true,
    format: true,
    chainOfThought: true,
    temperature: 0.2,
  });
  assert.equal(full.completenessScore, 100);
  assert.equal(full.qualityTier, 'SIAP PAKAI');
  assert.match(full.simulatedResponse, /Langkah Analisis/);
  assert.match(full.simulatedResponse, /Kartu Stempel Tumbler/);
});

test('clampTemperature clamps bounds and classifies creative temperature', () => {
  assert.equal(clampTemperature(-1), 0);
  assert.equal(clampTemperature(2.5), 1);
  const creative = evaluatePromptBuild({
    role: true,
    context: true,
    task: true,
    constraints: true,
    format: true,
    chainOfThought: false,
    temperature: 0.9,
  });
  assert.equal(creative.temperatureProfileId, 'creative');
  assert.equal(creative.temperatureLabel, 'Kreatif & Acak');
});

test('evaluateClaimAudit detects exact hallucination selections and penalizes false positives', () => {
  assert.equal(AI_HALLUCINATION_CASES.length, 3);

  const perfect = evaluateClaimAudit('history_essay', ['h1_c2']);
  assert.equal(perfect.isComplete, true);
  assert.equal(perfect.scorePercent, 100);
  assert.equal(perfect.falsePositives, 0);

  const mixed = evaluateClaimAudit('history_essay', ['h1_c1', 'h1_c2']);
  assert.equal(mixed.isComplete, false);
  assert.equal(mixed.falsePositives, 1);

  const multi = evaluateClaimAudit('digital_law', ['h3_c2', 'h3_c3']);
  assert.equal(multi.isComplete, true);
  assert.equal(multi.foundHallucinations, 2);
});
