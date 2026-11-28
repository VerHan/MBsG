import assert from 'node:assert/strict';
import test from 'node:test';
import { BOSSES, STAGE_BOSS_POOLS } from '../data/bosses';
import {
  breakShieldViaRunicPillar,
  createBoss,
  damageBossDetailed,
  updateBoss,
} from './Boss';
import { generateProceduralStage } from '../engine/ProceduralStageGenerator';
import type { BossArchetype } from '../types';

test('boss roster contains 10 bosses covering all 7 requested specialized archetypes', () => {
  const allBosses = Object.values(BOSSES);
  assert.equal(allBosses.length, 10, 'Expected 10 total bosses in BOSSES');

  const requiredArchetypes: BossArchetype[] = [
    'flying',
    'armored',
    'leap_slam',
    'bomber',
    'aggressive',
    'blocker',
    'ranged',
  ];

  const presentArchetypes = new Set(allBosses.map((b) => b.archetype));
  for (const archetype of requiredArchetypes) {
    assert.ok(
      presentArchetypes.has(archetype),
      `Missing boss archetype: ${archetype}`
    );
  }

  // Every boss in STAGE_BOSS_POOLS must be valid and preserve the 1-rare-weapon-chest-per-stage rule
  const pooledIds = new Set([
    ...STAGE_BOSS_POOLS[1],
    ...STAGE_BOSS_POOLS[2],
    ...STAGE_BOSS_POOLS[3],
  ]);
  for (const id of pooledIds) {
    const def = BOSSES[id];
    assert.ok(def, `Pooled boss ${id} must exist in BOSSES`);
    assert.equal(def.drops?.weaponId, undefined, `${id} should not drop weapons directly`);
    assert.equal(def.drops?.dropPool, undefined, `${id} should not have a weapon dropPool`);
  }
  assert.equal(pooledIds.size, 10, 'All 10 bosses should appear across Stage 1–3 pools');
});

test('armored boss mitigates HP damage while armor holds, shreds faster on impact, and stuns on armor break', () => {
  const boss = createBoss('iron_juggernaut', 4000, 340);
  assert.equal(boss.archetype, 'armored');
  assert.ok(boss.armorHp > 0 && boss.armorHp === boss.armorMaxHp);

  const startHp = boss.hp;
  const startArmor = boss.armorHp;

  // Normal slash deals 45% HP bleed and 1.0x armor damage
  const r1 = damageBossDetailed(boss, 40, { damageType: 'slash' });
  assert.equal(r1.hitArmor, true);
  assert.equal(r1.armorBroken, false);
  assert.equal(r1.finalDamage, 18); // 40 * 0.45
  assert.equal(boss.hp, startHp - 18);
  assert.equal(boss.armorHp, startArmor - 40);

  // Impact / Armor Break shreds armor at 1.6x rate and shatters remaining armor
  const remainingArmor = boss.armorHp;
  const r2 = damageBossDetailed(boss, Math.ceil(remainingArmor / 1.6) + 10, {
    damageType: 'impact',
    isArmorBreak: true,
  });
  assert.equal(r2.armorBroken, true);
  assert.equal(boss.armorHp, 0);
  assert.ok(boss.stunTimer >= 2.4, 'Armor shatter should stun boss for >= 2.4s');
  assert.equal(boss.attackState, 'stunned');
});

test('blocker boss blocks 85% frontal damage, takes 1.25x flank backstab, and breaks guard on Armor Break', () => {
  const boss = createBoss('aegis_warden', 4000, 344);
  boss.facingRight = false; // facing left (toward x < bossCenter)
  boss.isBlocking = true;
  boss.blockTimer = 2.4;

  const bossCenter = boss.x + boss.width / 2;

  // Frontal attack (from left while facing left) -> blocked (85% mitigation)
  const frontHit = damageBossDetailed(boss, 100, { fromX: bossCenter - 60 });
  assert.equal(frontHit.blocked, true);
  assert.equal(frontHit.finalDamage, 15);
  assert.equal(boss.isBlocking, true);

  // Flank attack from behind (from right while facing left) -> 1.25x backstab crit!
  const flankHit = damageBossDetailed(boss, 100, { fromX: bossCenter + 60 });
  assert.equal(flankHit.blocked, false);
  assert.equal(flankHit.flankedBlock, true);
  assert.equal(flankHit.finalDamage, 125);

  // Frontal Armor Break shatters guard & staggers boss
  const breakHit = damageBossDetailed(boss, 50, {
    fromX: bossCenter - 50,
    isArmorBreak: true,
  });
  assert.equal(breakHit.blocked, false);
  assert.equal(boss.isBlocking, false);
  assert.ok(boss.stunTimer >= 1.4, 'Armor Break should stagger blocking boss');
});

test('flying, aggressive, and ranged boss archetypes exhibit distinct locomotion', () => {
  // 1. Flying boss spawns elevated and hovers above player
  const flying = createBoss('sky_seraph', 4200, 344);
  assert.ok(flying.y <= 210, 'Flying boss should start elevated in mid-air');
  updateBoss(flying, 0.05, 4050, 370);
  assert.ok(flying.hoverTargetY <= 255, 'Flying boss targets elevated hover altitude');

  // 2. Aggressive boss chases player much faster than classic boss
  const aggressive = createBoss('crimson_berserker', 4200, 350);
  const classic = createBoss('mana_colossus', 4200, 344);
  updateBoss(aggressive, 0.05, 4000, 370);
  updateBoss(classic, 0.05, 4000, 370);
  assert.ok(aggressive.vx < 0, 'Aggressive boss chases player to the left');
  assert.ok(
    Math.abs(aggressive.vx) > Math.abs(classic.vx) * 2,
    'Aggressive boss should move dramatically faster than classic boss'
  );
  assert.ok(
    (aggressive.def.attackCadenceScale ?? 1) < 0.6,
    'Aggressive boss should have rapid attack cadence'
  );

  // 3. Ranged boss actively kites away when player approaches closely
  const ranged = createBoss('void_artillery', 4150, 348);
  updateBoss(ranged, 0.05, 4080, 370); // player is 70px to the left
  assert.ok(ranged.vx > 0, 'Ranged boss should backpedal right when player closes in from left');
});

test('Runic Pillar breaks phase shield, drops frontal guard, and halves remaining armor', () => {
  const boss = createBoss('iron_juggernaut', 4000, 336);
  boss.shieldActive = true;
  boss.shieldHp = 120;
  boss.isBlocking = true;
  const armorBefore = boss.armorHp;

  breakShieldViaRunicPillar(boss);
  assert.equal(boss.shieldActive, false);
  assert.equal(boss.isBlocking, false);
  assert.equal(boss.armorHp, Math.round(armorBefore * 0.5));
  assert.equal(boss.stunTimer, 4);
});

test('procedural stage generator selects varied bosses from each stage pool across seeds', () => {
  for (const stage of [1, 2, 3] as const) {
    const seen = new Set<string>();
    for (let s = 1; s <= 40; s++) {
      const built = generateProceduralStage(stage, `boss_variety_seed_${stage}_${s}`);
      assert.ok(built.bossSpawn, `Stage ${stage} must have a bossSpawn`);
      assert.ok(
        STAGE_BOSS_POOLS[stage].includes(built.bossSpawn.id),
        `Boss ${built.bossSpawn.id} must belong to Stage ${stage} pool`
      );
      seen.add(built.bossSpawn.id);
    }
    assert.ok(
      seen.size >= 3,
      `Stage ${stage} should produce at least 3 distinct bosses across seeds (got ${seen.size})`
    );
  }
});
