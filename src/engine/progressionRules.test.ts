import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_PLAYER_MAX_HP,
  CHEST_VIAL_DROP_CHANCE,
  MAX_NANO_VIALS,
  MAX_RANDOM_BOSS_CHESTS,
  MAX_WEAPON_LEVEL,
  MIN_RANDOM_BOSS_CHESTS,
  MONSTER_HEALTH_ORB_HEAL,
  STAGE_CHEST_BUDGET,
  STAGE_ENEMY_BUDGET,
  canEnemyRespawnNow,
  canSpawnBossNow,
  computeBossChestModifier,
  computeMaxHp,
  computeStageEntryVitals,
  createStage1StarterLoadout,
  getNextStageKey,
  rollChestVialDrop,
  rollRegularMonsterDrop,
  rollRequiredChestsForBoss,
  selectStagePuzzlePool,
} from './progressionRules';
import { Player } from '../entities/Player';
import { BOSSES, STAGE_BOSS_POOLS } from '../data/bosses';
import { generateProceduralStage } from './ProceduralStageGenerator';
import fs from 'node:fs';
import path from 'node:path';
import type { PuzzleQuestion } from '../types';

test('Stage 1 base HP cap is 150 and scales cleanly with armor hpBonus', () => {
  assert.equal(BASE_PLAYER_MAX_HP, 150);
  assert.equal(computeMaxHp(0), 150);
  assert.equal(computeMaxHp(40), 190);

  const player = new Player();
  assert.equal(player.state.maxHp, 150);
  assert.equal(player.state.hp, 150);
});

test('Stage 1 starter loadout only grants Short Combat Dagger + Void Repeater Pistol', () => {
  const starter = createStage1StarterLoadout();
  assert.equal(starter.meleeWeapon.defId, 'dagger');
  assert.equal(starter.rangedWeapon.defId, 'pistol');
  assert.deepEqual(
    starter.weaponInventory.map((w) => w.defId),
    ['dagger', 'pistol']
  );

  const player = new Player();
  assert.equal(player.state.meleeWeapon.defId, 'dagger');
  assert.equal(player.state.rangedWeapon?.defId, 'pistol');
  assert.deepEqual(
    player.state.weaponInventory.map((w) => w.defId),
    ['dagger', 'pistol']
  );
});

test('Stage-to-stage vitals carry over HP & Energy on transition, checkpoint respawn, and reset on fresh Stage 1', () => {
  const carry = computeStageEntryVitals({
    keepGear: true,
    prevHp: 62,
    prevEnergy: 35,
    maxHp: 150,
    maxEnergy: 100,
  });
  assert.deepEqual(carry, { hp: 62, energy: 35 });

  const clampedCarry = computeStageEntryVitals({
    keepGear: true,
    prevHp: 0,
    prevEnergy: 140,
    maxHp: 150,
    maxEnergy: 100,
  });
  assert.deepEqual(clampedCarry, { hp: 1, energy: 100 });

  // Dying in Stage 2 (keepGear: false) restores Stage 1 exit checkpoint HP & Energy instead of full 150/100
  const respawnFromStage1Checkpoint = computeStageEntryVitals({
    keepGear: false,
    prevHp: 0,
    prevEnergy: 0,
    maxHp: 150,
    maxEnergy: 100,
    checkpointHp: 64,
    checkpointEnergy: 38,
  });
  assert.deepEqual(respawnFromStage1Checkpoint, { hp: 64, energy: 38 });

  // Checkpoint clamping handles edge values safely
  const clampedCheckpoint = computeStageEntryVitals({
    keepGear: false,
    prevHp: 0,
    prevEnergy: 0,
    maxHp: 150,
    maxEnergy: 100,
    checkpointHp: 0,
    checkpointEnergy: 220,
  });
  assert.deepEqual(clampedCheckpoint, { hp: 1, energy: 100 });

  // Stage 1 fresh run (no checkpoint) restores full HP & Energy
  const fresh = computeStageEntryVitals({
    keepGear: false,
    prevHp: 40,
    prevEnergy: 10,
    maxHp: 150,
    maxEnergy: 100,
  });
  assert.deepEqual(fresh, { hp: 150, energy: 100 });

  // Stage progression mapping & Player.exportSavedGear vitals export
  assert.equal(getNextStageKey('stage_1'), 'stage_2');
  assert.equal(getNextStageKey('stage_2'), 'stage_3');
  assert.equal(getNextStageKey('stage_3'), 'stage_4');
  assert.equal(getNextStageKey('stage_4'), 'stage_5');
  assert.equal(getNextStageKey('stage_5'), null);
  assert.equal(getNextStageKey(null), null);

  const player = new Player();
  player.state.hp = 73.4;
  player.state.energy = 41.8;
  const exported = player.exportSavedGear();
  assert.equal(exported.hp, 73);
  assert.equal(exported.energy, 42);
});

test('Nano-Vial capacity is 10 and every chest rolls a 50% chance for +1 Nano-Vial', () => {
  assert.equal(MAX_NANO_VIALS, 10);
  assert.equal(CHEST_VIAL_DROP_CHANCE, 0.5);

  const player = new Player();
  assert.equal(player.state.maxNanoVials, 10);

  // Restoring an old save with maxNanoVials = 5 upgrades capacity to 10
  const restored = new Player({
    maxNanoVials: 5,
    nanoVials: 4,
  });
  assert.equal(restored.state.maxNanoVials, 10);
  assert.equal(restored.state.nanoVials, 4);

  // 50% chest drop chance verification
  assert.equal(rollChestVialDrop(0), 1);
  assert.equal(rollChestVialDrop(0.499), 1);
  assert.equal(rollChestVialDrop(0.5), 0);
  assert.equal(rollChestVialDrop(0.99), 0);

  let drops = 0;
  for (let i = 0; i < 100; i++) {
    drops += rollChestVialDrop(i / 100);
  }
  assert.equal(drops, 50);
});

test('Boss requires random 10–15 chests opened before spawning and tracks locked/unlocked status', () => {
  assert.equal(MIN_RANDOM_BOSS_CHESTS, 10);
  assert.equal(MAX_RANDOM_BOSS_CHESTS, 15);

  const rolledSet = new Set<number>();
  for (let i = 0; i < 60; i++) {
    const req = rollRequiredChestsForBoss(i / 60, 16);
    assert.ok(req >= 10 && req <= 15, `Rolled requirement ${req} must be in 10..15`);
    rolledSet.add(req);
  }
  assert.deepEqual([...rolledSet].sort((a, b) => a - b), [10, 11, 12, 13, 14, 15]);

  // Hard Boss spawn lock until chestsOpened >= requiredChests
  assert.equal(canSpawnBossNow(0, 12), false);
  assert.equal(canSpawnBossNow(11, 12), false);
  assert.equal(canSpawnBossNow(12, 12), true);
  assert.equal(canSpawnBossNow(15, 12), true);

  // Modifier respects per-run customRequiredChests
  const locked = computeBossChestModifier(4, 1, 13);
  assert.equal(locked.penaltyActive, true);
  assert.equal(locked.requiredChests, 13);
  assert.equal(locked.chestsRemaining, 9);
  assert.equal(locked.statusLabel, 'BOSS TERKUNCI');

  const unlocked = computeBossChestModifier(13, 1, 13);
  assert.equal(unlocked.penaltyActive, false);
  assert.equal(unlocked.chestsRemaining, 0);
  assert.equal(unlocked.statusLabel, 'BOSS TERBUKA');

  const mastery = computeBossChestModifier(16, 1, 13);
  assert.equal(mastery.penaltyActive, false);
  assert.equal(mastery.masteryActive, true);
  assert.ok(mastery.bossDamageTakenMult > 1.0);
  assert.ok(mastery.bossAttackDamageMult < 1.0);
});

test('Regular monsters drop small HP orbs (+6 HP) or energy/ammo and NEVER drop Nano-Vials', () => {
  assert.equal(MONSTER_HEALTH_ORB_HEAL, 6);
  const outcomes = new Set<string>();
  for (let i = 0; i < 100; i++) {
    outcomes.add(rollRegularMonsterDrop(i / 100));
  }
  assert.equal(outcomes.has('health_orb'), true);
  assert.equal(outcomes.has('energy_orb'), true);
  assert.equal(outcomes.has('ammo_pack'), true);
  assert.equal(outcomes.has('nano_vial'), false);
});

test('Upgrade Cores from chests upgrade weapons free of Shards up to MAX_WEAPON_LEVEL (Lv.5)', () => {
  const player = new Player();
  player.state.shards = 0;
  player.state.upgradeCores = 4;

  for (let expectedLv = 2; expectedLv <= MAX_WEAPON_LEVEL; expectedLv++) {
    const res = player.upgradeWeaponWithShards('dagger');
    assert.equal(res.ok, true);
    assert.equal(res.usedCore, true);
    assert.equal(res.weapon?.level, expectedLv);
  }
  assert.equal(player.state.upgradeCores, 0);

  const overMax = player.upgradeWeaponWithShards('dagger');
  assert.equal(overMax.ok, false);
});

test('Chest counts scale 16 -> 17 -> 18 so random 10–15 Boss targets are always reachable while Bosses drop weapons', () => {
  assert.ok(STAGE_ENEMY_BUDGET[1].initialEnemyCount < STAGE_ENEMY_BUDGET[2].initialEnemyCount);
  assert.ok(STAGE_ENEMY_BUDGET[2].initialEnemyCount < STAGE_ENEMY_BUDGET[3].initialEnemyCount);

  assert.equal(STAGE_CHEST_BUDGET[1].chestCount, 16);
  assert.equal(STAGE_CHEST_BUDGET[2].chestCount, 17);
  assert.equal(STAGE_CHEST_BUDGET[3].chestCount, 18);

  for (const stage of [1, 2, 3] as const) {
    const budget = STAGE_CHEST_BUDGET[stage];
    assert.ok(budget.chestCount >= 16 && budget.chestCount <= 18, `Stage ${stage} chestCount must be in 16..18`);
    const chunkSum = budget.perChunkCounts.reduce((a, b) => a + b, 0);
    assert.equal(chunkSum, budget.chestCount, `Stage ${stage} perChunkCounts must sum to chestCount`);
  }

  const s1 = generateProceduralStage(1, 'test_seed_1');
  const s2 = generateProceduralStage(2, 'test_seed_2');
  const s3 = generateProceduralStage(3, 'test_seed_3');

  assert.equal(s1.enemies.length, STAGE_ENEMY_BUDGET[1].initialEnemyCount);
  assert.equal(s2.enemies.length, STAGE_ENEMY_BUDGET[2].initialEnemyCount);
  assert.equal(s3.enemies.length, STAGE_ENEMY_BUDGET[3].initialEnemyCount);

  for (const [lvl, expectedChests] of [
    [s1, 16],
    [s2, 17],
    [s3, 18],
  ] as const) {
    const chests = lvl.interactables.filter((i) => i.data.kind === 'chest');
    assert.equal(chests.length, expectedChests);
    assert.ok(
      typeof lvl.requiredChestsForBoss === 'number' &&
        lvl.requiredChestsForBoss >= 10 &&
        lvl.requiredChestsForBoss <= 15 &&
        lvl.requiredChestsForBoss <= chests.length,
      `requiredChestsForBoss (${lvl.requiredChestsForBoss}) must be in 10..15 and <= ${chests.length}`
    );
    for (const c of chests) {
      if (c.data.kind === 'chest') {
        assert.equal(c.data.chest.loot.weaponId, undefined, 'Regular chests must not drop weapons');
        assert.ok((c.data.chest.loot.upgradeCores ?? 0) >= 1, 'Every chest must reward Upgrade Core(s)');
      }
    }
  }

  // Every Boss in every Stage Pool must have a weapon dropPool
  for (const stage of [1, 2, 3] as const) {
    for (const bossId of STAGE_BOSS_POOLS[stage]) {
      const def = BOSSES[bossId];
      assert.ok(
        def.drops?.dropPool && def.drops.dropPool.length > 0,
        `Boss ${bossId} must have a weapon dropPool`
      );
    }
  }
});

test('selectStagePuzzlePool splits Berpikir Komputasional across Stage 1 & Stage 2 and routes Stage 3 to Gerbang Logika', () => {
  const raw = fs.readFileSync(path.resolve(process.cwd(), 'src/data/puzzles.json'), 'utf8');
  const parsed = JSON.parse(raw) as { questions: PuzzleQuestion[] };

  const s1Pool = selectStagePuzzlePool(parsed.questions, 1);
  const s2Pool = selectStagePuzzlePool(parsed.questions, 2);
  const s3Pool = selectStagePuzzlePool(parsed.questions, 3);

  // Stage 1 & Stage 2 both draw from Berpikir Komputasional (bank stage 1), with disjoint primary sets
  assert.ok(s1Pool.primary.length >= 12);
  assert.ok(s1Pool.primary.every((q) => q.stage === 1));
  assert.ok(s2Pool.primary.length >= 10);
  assert.ok(s2Pool.primary.every((q) => q.stage === 1));
  assert.equal(s1Pool.primary.length + s1Pool.fallback.length, 30);
  assert.equal(s2Pool.primary.length + s2Pool.fallback.length, 30);

  const s1PrimaryIds = new Set(s1Pool.primary.map((q) => q.id));
  for (const q of s2Pool.primary) {
    assert.equal(s1PrimaryIds.has(q.id), false, `Stage 2 primary question ${q.id} must not overlap Stage 1 primary`);
  }

  // Stage 3 draws from Gerbang Logika (bank stage 2), Stage 4 from AI (bank stage 4), Stage 5 from Cyber Security (bank stage 5)
  assert.ok(s3Pool.primary.length >= 17);
  assert.ok(s3Pool.primary.every((q) => q.stage === 2));

  const s4Pool = selectStagePuzzlePool(parsed.questions, 4);
  const s5Pool = selectStagePuzzlePool(parsed.questions, 5);
  assert.ok(s4Pool.primary.length >= 18);
  assert.equal(s4Pool.primary.length + s4Pool.fallback.length, 30);
  assert.ok(s4Pool.primary.every((q) => q.stage === 4));
  assert.ok(s5Pool.primary.length >= 18);
  assert.equal(s5Pool.primary.length + s5Pool.fallback.length, 30);
  assert.ok(s5Pool.primary.every((q) => q.stage === 5));
});

test('Fair respawn protects player during live puzzle solving', () => {
  // Outside puzzle: 400px is allowed
  assert.equal(
    canEnemyRespawnNow({
      distToPlayer: 400,
      activeEnemies: 10,
      maxActiveEnemies: 26,
      isPuzzleOpen: false,
    }),
    true
  );
  // During live puzzle: 400px is deferred so cleared chest rooms stay fair
  assert.equal(
    canEnemyRespawnNow({
      distToPlayer: 400,
      activeEnemies: 10,
      maxActiveEnemies: 26,
      isPuzzleOpen: true,
    }),
    false
  );
  // Farther away during puzzle (600px) is allowed
  assert.equal(
    canEnemyRespawnNow({
      distToPlayer: 600,
      activeEnemies: 10,
      maxActiveEnemies: 26,
      isPuzzleOpen: true,
    }),
    true
  );
});
