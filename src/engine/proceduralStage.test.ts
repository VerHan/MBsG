import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { generateProceduralStage } from './ProceduralStageGenerator.ts';
import { STAGE_CHEST_BUDGET } from './progressionRules.ts';
import type { InteractableInstance } from '../entities/Interactables.ts';

function getChests(interactables: InteractableInstance[]) {
  return interactables.filter((i) => i.data.kind === 'chest');
}

describe('ProceduralStageGenerator & 16-18 Chest / Random 10-15 Boss Lock System', () => {
  it('generates 16/17/18 chests per stage (1-5) with random 10-15 Boss requirement, 1 Forge Vault (+2 Cores), and supply/core chests', () => {
    for (const stage of [1, 2, 3, 4, 5] as const) {
      const level = generateProceduralStage(stage, `student_test_stage_${stage}`);
      const chests = getChests(level.interactables);
      const expectedCount = STAGE_CHEST_BUDGET[stage].chestCount;

      assert.ok(expectedCount >= 16 && expectedCount <= 18, `Stage ${stage} chest budget must be 16..18`);
      assert.equal(chests.length, expectedCount, `Stage ${stage} must have exactly ${expectedCount} chests`);
      assert.ok(
        typeof level.requiredChestsForBoss === 'number' &&
          level.requiredChestsForBoss >= 10 &&
          level.requiredChestsForBoss <= 15 &&
          level.requiredChestsForBoss <= chests.length,
        `Stage ${stage} requiredChestsForBoss (${level.requiredChestsForBoss}) must be in 10..15`
      );

      const forgeVaults = chests.filter(
        (c) => c.data.kind === 'chest' && (c.data.chest.loot.upgradeCores ?? 0) >= 2
      );
      assert.equal(
        forgeVaults.length,
        1,
        `Stage ${stage} must have STRICTLY 1 Forge Vault chest (+2 Upgrade Cores)`
      );

      for (const sc of chests) {
        if (sc.data.kind !== 'chest') continue;
        const loot = sc.data.chest.loot;
        assert.equal(loot.weaponId, undefined, 'Regular chests must not drop weapons (Bosses unlock weapons)');
        assert.equal(loot.armorId, undefined, 'Regular chests must not drop armor');
        assert.equal(loot.nanoVials, undefined, 'Nano-Vials must be rolled dynamically (50% chance) on chest open');
        assert.ok((loot.upgradeCores ?? 0) >= 1, 'Every chest must reward at least 1 Upgrade Core');
        const hasUsefulSupply =
          Boolean(loot.hpRestore) ||
          Boolean(loot.energyRestore) ||
          Boolean(loot.ammoPacks);
        assert.ok(hasUsefulSupply, 'Every chest must grant HP, Energy, or Reload Pack alongside Upgrade Core');
      }
    }
  });

  it('produces deterministic layouts for the same seed and different stage/chest/NPC patterns for different seeds', () => {
    const runA1 = generateProceduralStage(2, 'player_alpha_run_1');
    const runA2 = generateProceduralStage(2, 'player_alpha_run_1');
    const runB = generateProceduralStage(2, 'player_beta_run_99');

    // Same seed -> identical chest coordinates and enemy roster
    assert.deepEqual(
      getChests(runA1.interactables).map((c) => [c.x, c.y]),
      getChests(runA2.interactables).map((c) => [c.x, c.y])
    );
    assert.deepEqual(
      runA1.enemies.map((e) => [e.defId, e.x, e.y]),
      runA2.enemies.map((e) => [e.defId, e.x, e.y])
    );

    // Different seeds -> different room pattern, chest placement, and enemy placement
    const chestsA = getChests(runA1.interactables).map((c) => `${c.x}:${c.y}`).join(',');
    const chestsB = getChests(runB.interactables).map((c) => `${c.x}:${c.y}`).join(',');
    assert.notEqual(chestsA, chestsB, 'Different players/seeds should get distinct chest placements');

    const enemiesA = runA1.enemies.map((e) => `${e.defId}@${e.x}`).join(',');
    const enemiesB = runB.enemies.map((e) => `${e.defId}@${e.x}`).join(',');
    assert.notEqual(enemiesA, enemiesB, 'Different players/seeds should get distinct NPC patterns');
  });

  it('strictly escalates enemy count & respawn rate across Stage 1 -> Stage 2 -> Stage 3 and spawns new enemy patterns', () => {
    const s1 = generateProceduralStage(1, 'escalation_seed');
    const s2 = generateProceduralStage(2, 'escalation_seed');
    const s3 = generateProceduralStage(3, 'escalation_seed');

    assert.ok(
      s1.enemies.length < s2.enemies.length && s2.enemies.length < s3.enemies.length,
      `Enemies must escalate: S1=${s1.enemies.length}, S2=${s2.enemies.length}, S3=${s3.enemies.length}`
    );
    assert.ok(
      (s1.respawnInterval ?? 99) > (s2.respawnInterval ?? 99) &&
        (s2.respawnInterval ?? 99) > (s3.respawnInterval ?? 99),
      'Respawn interval must get faster on higher stages'
    );
    assert.ok(
      s1.enemies.every((e) => e.canRespawn) && s2.enemies.every((e) => e.canRespawn),
      'Procedural stage roamers must be configured to respawn'
    );

    // Verify new enemy types appear across stages
    const allTypes = new Set([
      ...s1.enemies.map((e) => e.defId),
      ...s2.enemies.map((e) => e.defId),
      ...s3.enemies.map((e) => e.defId),
    ]);
    assert.ok(allTypes.has('void_hopper'), 'void_hopper (leap_slammer) must spawn');
    assert.ok(allTypes.has('pulse_acolyte'), 'pulse_acolyte (burst_sniper) must spawn');
    assert.ok(allTypes.has('rift_lancer'), 'rift_lancer (dash_lancer) must spawn');
  });

  it('has at least 30 unique Informatics questions per stage in puzzles.json', () => {
    const raw = fs.readFileSync(path.resolve(process.cwd(), 'src/data/puzzles.json'), 'utf8');
    const parsed = JSON.parse(raw) as {
      questions: Array<{
        id: string;
        stage: number;
        options: string[];
        correctIndex: number;
        usedIn: string[];
      }>;
    };

    const uniqueIds = new Set(parsed.questions.map((q) => q.id));
    assert.equal(uniqueIds.size, parsed.questions.length, 'All question IDs must be unique');

    for (const stage of [1, 2, 3, 4, 5]) {
      const stageQs = parsed.questions.filter((q) => q.stage === stage);
      assert.ok(
        stageQs.length >= 30,
        `Stage ${stage} must have at least 30 questions (found ${stageQs.length})`
      );
      for (const q of stageQs) {
        assert.equal(q.options.length, 4, `Question ${q.id} must have 4 options`);
        assert.ok(
          q.correctIndex >= 0 && q.correctIndex < 4,
          `Question ${q.id} correctIndex out of bounds`
        );
        assert.ok(q.usedIn.includes('chest'), `Question ${q.id} must be usable in chests`);
      }
    }
  });
});
