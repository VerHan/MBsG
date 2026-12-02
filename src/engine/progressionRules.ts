// ============================================================
// RIFTBOUND: SLAYER CORPS — Progression, Anti-Skip & Balancing Rules
// Pure, deterministic ruleset covered by node:test unit tests:
//   - Base Stage 1 HP cap = 150 (+ armor bonus)
//   - Stage 1 starter gear = Short Combat Dagger + Void Repeater (Pistol) only
//   - HP & Energy carry-over across stages (keepGear = true)
//   - Boss Abyssal Seal anti-skip penalty (< 5 chests opened)
//   - Escalating enemy counts per stage & fair puzzle respawn radius
// ============================================================

import type { PuzzleQuestion, WeaponInstance } from '../types';

export const BASE_PLAYER_MAX_HP = 150;
export const MAX_WEAPON_LEVEL = 5;
export const MIN_CHESTS_FOR_BOSS_WEAKEN = 5;
export const MASTERY_CHESTS_FOR_BOSS_BONUS = 8;
export const MONSTER_HEALTH_ORB_HEAL = 6;
export const NEARBY_ENEMY_DANGER_RADIUS = 165;

export interface StageChestBudget {
  chestCount: number;
  minChestsForBoss: number;
  masteryChestsForBoss: number;
  /** Number of chests selected per procedural chunk (6 chunks total, sum === chestCount) */
  perChunkCounts: readonly [number, number, number, number, number, number];
  difficultyLabel: string;
  topicPartLabel: string;
}

/**
 * Capacity of chests per stage (capped to 10–17) scaling with stage level & difficulty:
 *   - Stage 1 (Dasar / Mudah — Berpikir Komputasional Bag. 1): 12 chests (min. 5 Boss Seal)
 *   - Stage 2 (Menengah — Berpikir Komputasional Bag. 2):      15 chests (min. 6 Boss Seal)
 *   - Stage 3 (Lanjutan / Sulit — Gerbang Logika Bag. 1):      17 chests (min. 7 Boss Seal)
 */
export const STAGE_CHEST_BUDGET: Record<1 | 2 | 3, StageChestBudget> = {
  1: {
    chestCount: 12,
    minChestsForBoss: 5,
    masteryChestsForBoss: 8,
    perChunkCounts: [2, 2, 2, 2, 2, 2],
    difficultyLabel: 'Dasar (Mudah)',
    topicPartLabel: 'Berpikir Komputasional · Bagian 1',
  },
  2: {
    chestCount: 15,
    minChestsForBoss: 6,
    masteryChestsForBoss: 10,
    perChunkCounts: [2, 3, 2, 3, 2, 3],
    difficultyLabel: 'Menengah',
    topicPartLabel: 'Berpikir Komputasional · Bagian 2',
  },
  3: {
    chestCount: 17,
    minChestsForBoss: 7,
    masteryChestsForBoss: 12,
    perChunkCounts: [3, 3, 3, 3, 2, 3],
    difficultyLabel: 'Lanjutan (Sulit)',
    topicPartLabel: 'Gerbang Logika & Boolean · Bagian 1',
  },
};

export interface StageEnemyBudget {
  initialEnemyCount: number;
  maxActiveEnemies: number;
  respawnInterval: number;
  safeRespawnRadius: number;
  puzzleSafeRespawnRadius: number;
}

export const STAGE_ENEMY_BUDGET: Record<1 | 2 | 3, StageEnemyBudget> = {
  1: {
    initialEnemyCount: 22,
    maxActiveEnemies: 26,
    respawnInterval: 28,
    safeRespawnRadius: 380,
    puzzleSafeRespawnRadius: 540,
  },
  2: {
    initialEnemyCount: 36,
    maxActiveEnemies: 42,
    respawnInterval: 24,
    safeRespawnRadius: 380,
    puzzleSafeRespawnRadius: 540,
  },
  3: {
    initialEnemyCount: 52,
    maxActiveEnemies: 58,
    respawnInterval: 20,
    safeRespawnRadius: 380,
    puzzleSafeRespawnRadius: 540,
  },
};

export interface BossChestModifier {
  chestsOpened: number;
  requiredChests: number;
  chestsRemaining: number;
  penaltyActive: boolean;
  masteryActive: boolean;
  /** Multiplier applied to damage the Boss receives (< 1 means Boss is armored/resistant) */
  bossDamageTakenMult: number;
  /** Multiplier applied to damage the Boss deals (> 1 means Boss hits harder) */
  bossAttackDamageMult: number;
  statusLabel: string;
}

export function computeMaxHp(armorHpBonus: number): number {
  return BASE_PLAYER_MAX_HP + Math.max(0, Math.round(armorHpBonus));
}

export function createStage1StarterLoadout(): {
  meleeWeapon: WeaponInstance;
  rangedWeapon: WeaponInstance;
  weaponInventory: WeaponInstance[];
} {
  const dagger: WeaponInstance = { defId: 'dagger', tier: 'common', level: 1 };
  const pistol: WeaponInstance = { defId: 'pistol', tier: 'common', level: 1 };
  return {
    meleeWeapon: { ...dagger },
    rangedWeapon: { ...pistol },
    weaponInventory: [{ ...dagger }, { ...pistol }],
  };
}

export function computeStageEntryVitals(params: {
  keepGear: boolean;
  prevHp: number;
  prevEnergy: number;
  maxHp: number;
  maxEnergy: number;
}): { hp: number; energy: number } {
  const safeMaxHp = Math.max(1, Math.round(params.maxHp));
  const safeMaxEnergy = Math.max(1, Math.round(params.maxEnergy));

  if (!params.keepGear) {
    return { hp: safeMaxHp, energy: safeMaxEnergy };
  }

  return {
    hp: Math.max(1, Math.min(safeMaxHp, Math.round(params.prevHp))),
    energy: Math.max(0, Math.min(safeMaxEnergy, Math.round(params.prevEnergy))),
  };
}

export function computeBossChestModifier(
  chestsOpened: number,
  stageNumber: 1 | 2 | 3 = 1
): BossChestModifier {
  const opened = Math.max(0, Math.floor(chestsOpened));
  const budget = STAGE_CHEST_BUDGET[stageNumber] ?? STAGE_CHEST_BUDGET[1];
  const required = budget.minChestsForBoss;
  const mastery = budget.masteryChestsForBoss;

  if (opened < required) {
    const deficit = (required - opened) / required;
    return {
      chestsOpened: opened,
      requiredChests: required,
      chestsRemaining: required - opened,
      penaltyActive: true,
      masteryActive: false,
      bossDamageTakenMult: Number((1 - deficit * 0.55).toFixed(2)),
      bossAttackDamageMult: Number((1 + deficit * 0.6).toFixed(2)),
      statusLabel: 'SEGEL ABYSSAL AKTIF',
    };
  }

  if (opened >= mastery) {
    return {
      chestsOpened: opened,
      requiredChests: required,
      chestsRemaining: 0,
      penaltyActive: false,
      masteryActive: true,
      bossDamageTakenMult: 1.15,
      bossAttackDamageMult: 0.92,
      statusLabel: 'SLAYER MASTERY',
    };
  }

  return {
    chestsOpened: opened,
    requiredChests: required,
    chestsRemaining: 0,
    penaltyActive: false,
    masteryActive: false,
    bossDamageTakenMult: 1.0,
    bossAttackDamageMult: 1.0,
    statusLabel: 'SEGEL BOSS TERBUKA',
  };
}

/**
 * Routes each playable stage to its curriculum question pool (1 topic spans 2 stages):
 *   - Stage 1 (Berpikir Komputasional · Bagian 1): Easy + foundational half of Medium from bank stage 1
 *   - Stage 2 (Berpikir Komputasional · Bagian 2): Second half of Medium + Hard from bank stage 1
 *   - Stage 3 (Gerbang Logika & Boolean · Bagian 1): Easy + Medium first from bank stage 2
 *
 * Returns prioritized primary questions followed by fallback questions from the same topic
 * so students never run out of questions even if they open every chest + terminal.
 */
export function selectStagePuzzlePool(
  allQuestions: readonly PuzzleQuestion[],
  stageNumber: 1 | 2 | 3
): { primary: PuzzleQuestion[]; fallback: PuzzleQuestion[] } {
  if (stageNumber === 1 || stageNumber === 2) {
    const compBank = allQuestions.filter((q) => q.stage === 1);
    const easy = compBank.filter((q) => q.difficulty === 'easy');
    const medium = compBank.filter((q) => q.difficulty === 'medium');
    const hard = compBank.filter((q) => q.difficulty === 'hard');
    const medSplit = Math.ceil(medium.length / 2);

    if (stageNumber === 1) {
      const primary = [...easy, ...medium.slice(0, medSplit)];
      const fallback = [...medium.slice(medSplit), ...hard];
      return { primary, fallback };
    }
    // Stage 2: Berpikir Komputasional Bagian 2 (Struktur Kendali, Trace Table, Sorting & Aplikasi)
    const primary = [...medium.slice(medSplit), ...hard];
    const fallback = [...medium.slice(0, medSplit), ...easy];
    return { primary, fallback };
  }

  // Stage 3: Gerbang Logika & Aljabar Boolean Bagian 1 (from bank stage 2)
  const logicBank = allQuestions.filter((q) => q.stage === 2);
  const easy = logicBank.filter((q) => q.difficulty === 'easy');
  const medium = logicBank.filter((q) => q.difficulty === 'medium');
  const hard = logicBank.filter((q) => q.difficulty === 'hard');
  return {
    primary: [...easy, ...medium],
    fallback: [...hard],
  };
}

export function canEnemyRespawnNow(params: {
  distToPlayer: number;
  activeEnemies: number;
  maxActiveEnemies: number;
  isPuzzleOpen: boolean;
  safeRespawnRadius?: number;
  puzzleSafeRespawnRadius?: number;
}): boolean {
  if (params.activeEnemies >= params.maxActiveEnemies) return false;
  if (params.distToPlayer > 1650) return false;
  const minDist = params.isPuzzleOpen
    ? (params.puzzleSafeRespawnRadius ?? 540)
    : (params.safeRespawnRadius ?? 380);
  return params.distToPlayer >= minDist;
}

export type MonsterDropKind = 'health_orb' | 'energy_orb' | 'ammo_pack' | 'none';

/**
 * Regular monsters NEVER drop Nano-Vials — only tiny HP orbs (+6 HP),
 * Energy Orbs, or occasional Ammo Packs so students must solve Chest puzzles
 * for major healing, Nano-Vials, and Weapon Upgrade Cores.
 */
export function rollRegularMonsterDrop(roll01: number): MonsterDropKind {
  if (roll01 < 0.26) return 'health_orb';
  if (roll01 < 0.50) return 'energy_orb';
  if (roll01 < 0.60) return 'ammo_pack';
  return 'none';
}
