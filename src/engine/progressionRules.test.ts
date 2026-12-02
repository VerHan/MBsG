import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_PLAYER_MAX_HP,
  MAX_WEAPON_LEVEL,
  MIN_CHESTS_FOR_BOSS_WEAKEN,
  MONSTER_HEALTH_ORB_HEAL,
  STAGE_CHEST_BUDGET,
  STAGE_ENEMY_BUDGET,
  canEnemyRespawnNow,
  computeBossChestModifier,
  computeMaxHp,
  computeStageEntryVitals,
  createStage1StarterLoadout,
  rollRegularMonsterDrop,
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

test('Stage-to-stage vitals carry over HP & Energy when keepGear is true and reset on fresh run', () => {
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

  const fresh = computeStageEntryVitals({
    keepGear: false,
    prevHp: 40,
    prevEnergy: 10,
    maxHp: 150,
    maxEnergy: 100,
  });
  assert.deepEqual(fresh, { hp: 150, energy: 100 });
});

test('Anti-skip Boss modifier scales per stage (min 5 -> 6 -> 7 chests) and rewards mastery', () => {
  const zero = computeBossChestModifier(0, 1);
  assert.equal(zero.penaltyActive, true);
  assert.equal(zero.chestsRemaining, MIN_CHESTS_FOR_BOSS_WEAKEN);
  assert.equal(zero.bossDamageTakenMult, 0.45);
  assert.equal(zero.bossAttackDamageMult, 1.6);

  const three = computeBossChestModifier(3, 1);
  assert.equal(three.penaltyActive, true);
  assert.equal(three.chestsRemaining, 2);
  assert.ok(three.bossDamageTakenMult > zero.bossDamageTakenMult);
  assert.ok(three.bossAttackDamageMult < zero.bossAttackDamageMult);

  const five = computeBossChestModifier(5, 1);
  assert.equal(five.penaltyActive, false);
  assert.equal(five.bossDamageTakenMult, 1.0);
  assert.equal(five.bossAttackDamageMult, 1.0);

  const mastery = computeBossChestModifier(8, 1);
  assert.equal(mastery.penaltyActive, false);
  assert.equal(mastery.masteryActive, true);
  assert.ok(mastery.bossDamageTakenMult > 1.0);
  assert.ok(mastery.bossAttackDamageMult < 1.0);

  // Stage 2 requires 6 chests; Stage 3 requires 7 chests
  assert.equal(computeBossChestModifier(5, 2).penaltyActive, true);
  assert.equal(computeBossChestModifier(6, 2).penaltyActive, false);
  assert.equal(computeBossChestModifier(6, 3).penaltyActive, true);
  assert.equal(computeBossChestModifier(7, 3).penaltyActive, false);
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

test('Chest counts stay within 10–17 scaling with stage difficulty (12 -> 15 -> 17) while Bosses drop weapons', () => {
  assert.ok(STAGE_ENEMY_BUDGET[1].initialEnemyCount < STAGE_ENEMY_BUDGET[2].initialEnemyCount);
  assert.ok(STAGE_ENEMY_BUDGET[2].initialEnemyCount < STAGE_ENEMY_BUDGET[3].initialEnemyCount);

  assert.equal(STAGE_CHEST_BUDGET[1].chestCount, 12);
  assert.equal(STAGE_CHEST_BUDGET[2].chestCount, 15);
  assert.equal(STAGE_CHEST_BUDGET[3].chestCount, 17);

  for (const stage of [1, 2, 3] as const) {
    const budget = STAGE_CHEST_BUDGET[stage];
    assert.ok(budget.chestCount >= 10 && budget.chestCount <= 17, `Stage ${stage} chestCount must be in 10..17`);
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
    [s1, 12],
    [s2, 15],
    [s3, 17],
  ] as const) {
    const chests = lvl.interactables.filter((i) => i.data.kind === 'chest');
    assert.equal(chests.length, expectedChests);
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

  // Stage 3 draws from Gerbang Logika (bank stage 2)
  assert.ok(s3Pool.primary.length >= 17);
  assert.ok(s3Pool.primary.every((q) => q.stage === 2));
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
