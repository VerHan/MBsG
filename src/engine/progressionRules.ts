// ============================================================
// RIFTBOUND: SLAYER CORPS — Progression, Anti-Skip & Balancing Rules
// Pure, deterministic ruleset covered by node:test unit tests:
//   - Base Stage 1 HP cap = 150 (+ armor bonus)
//   - Stage 1 starter gear = Short Combat Dagger + Void Repeater (Pistol) only
//   - HP & Energy carry-over across stages (keepGear = true)
//   - Boss Abyssal Seal anti-skip penalty (< 5 chests opened)
//   - Escalating enemy counts per stage & fair puzzle respawn radius
// ============================================================

import type { PuzzleQuestion, StageKey, StageNumber, WeaponInstance } from '../types';

export const BASE_PLAYER_MAX_HP = 150;
export const MAX_WEAPON_LEVEL = 5;
export const MAX_NANO_VIALS = 10;
export const CHEST_VIAL_DROP_CHANCE = 0.5;
export const MIN_RANDOM_BOSS_CHESTS = 10;
export const MAX_RANDOM_BOSS_CHESTS = 15;
export const MIN_CHESTS_FOR_BOSS_WEAKEN = MIN_RANDOM_BOSS_CHESTS;
export const MASTERY_CHESTS_FOR_BOSS_BONUS = MAX_RANDOM_BOSS_CHESTS;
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
 * Capacity of chests per stage (16–18 total) so every random Boss unlock target
 * (10–15 chests per run) is comfortably achievable with spare chests:
 *   - Stage 1 (Dasar / Mudah — Berpikir Komputasional Bag. 1): 16 chests
 *   - Stage 2 (Menengah — Berpikir Komputasional Bag. 2):      17 chests
 *   - Stage 3 (Lanjutan / Sulit — Gerbang Logika Bag. 1):      18 chests
 */
export const STAGE_CHEST_BUDGET: Record<StageNumber, StageChestBudget> = {
  1: {
    chestCount: 16,
    minChestsForBoss: 10,
    masteryChestsForBoss: 15,
    perChunkCounts: [3, 3, 2, 3, 2, 3],
    difficultyLabel: 'Dasar (Mudah)',
    topicPartLabel: 'Berpikir Komputasional · Bagian 1',
  },
  2: {
    chestCount: 17,
    minChestsForBoss: 12,
    masteryChestsForBoss: 16,
    perChunkCounts: [3, 3, 3, 3, 2, 3],
    difficultyLabel: 'Menengah',
    topicPartLabel: 'Berpikir Komputasional · Bagian 2',
  },
  3: {
    chestCount: 18,
    minChestsForBoss: 13,
    masteryChestsForBoss: 17,
    perChunkCounts: [3, 3, 3, 3, 3, 3],
    difficultyLabel: 'Lanjutan (Sulit)',
    topicPartLabel: 'Gerbang Logika & Boolean · Bagian 1',
  },
  4: {
    chestCount: 18,
    minChestsForBoss: 13,
    masteryChestsForBoss: 17,
    perChunkCounts: [3, 3, 3, 3, 3, 3],
    difficultyLabel: 'SMA · Kecerdasan Artifisial',
    topicPartLabel: 'Kecerdasan Artifisial (AI) & Literasi LLM',
  },
  5: {
    chestCount: 18,
    minChestsForBoss: 13,
    masteryChestsForBoss: 17,
    perChunkCounts: [3, 3, 3, 3, 3, 3],
    difficultyLabel: 'SMA · Keamanan Siber',
    topicPartLabel: 'Keamanan Siber (Cyber Security) & Privasi',
  },
};

/** Every opened chest has a 50% chance to grant +1 Nano-Vial (capped at MAX_NANO_VIALS = 10). */
export function rollChestVialDrop(roll01: number): number {
  return roll01 < CHEST_VIAL_DROP_CHANCE ? 1 : 0;
}

/**
 * Rolls the random minimum chest requirement (10–15 inclusive) needed before the
 * Stage Boss can appear, preventing players from rushing straight to the Boss.
 */
export function rollRequiredChestsForBoss(roll01: number, maxAvailableChests?: number): number {
  const clampedRoll = Math.max(0, Math.min(0.999999, roll01));
  const span = MAX_RANDOM_BOSS_CHESTS - MIN_RANDOM_BOSS_CHESTS + 1;
  const rolled = MIN_RANDOM_BOSS_CHESTS + Math.floor(clampedRoll * span);
  if (typeof maxAvailableChests === 'number' && maxAvailableChests > 0) {
    return Math.min(rolled, Math.floor(maxAvailableChests));
  }
  return rolled;
}

/** Returns true only when the player has opened at least the required number of chests to summon the Boss. */
export function canSpawnBossNow(chestsOpened: number, requiredChests: number): boolean {
  const req = Math.max(1, Math.floor(requiredChests));
  return Math.max(0, Math.floor(chestsOpened)) >= req;
}

export interface StageEnemyBudget {
  initialEnemyCount: number;
  maxActiveEnemies: number;
  respawnInterval: number;
  safeRespawnRadius: number;
  puzzleSafeRespawnRadius: number;
}

export const STAGE_ENEMY_BUDGET: Record<StageNumber, StageEnemyBudget> = {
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
  4: {
    initialEnemyCount: 54,
    maxActiveEnemies: 60,
    respawnInterval: 19,
    safeRespawnRadius: 380,
    puzzleSafeRespawnRadius: 540,
  },
  5: {
    initialEnemyCount: 56,
    maxActiveEnemies: 62,
    respawnInterval: 18,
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

export function getNextStageKey(stageKey?: StageKey | null): StageKey | null {
  if (stageKey === 'stage_1') return 'stage_2';
  if (stageKey === 'stage_2') return 'stage_3';
  if (stageKey === 'stage_3') return 'stage_4';
  if (stageKey === 'stage_4') return 'stage_5';
  return null;
}

export function computeStageEntryVitals(params: {
  keepGear: boolean;
  prevHp: number;
  prevEnergy: number;
  maxHp: number;
  maxEnergy: number;
  checkpointHp?: number;
  checkpointEnergy?: number;
}): { hp: number; energy: number } {
  const safeMaxHp = Math.max(1, Math.round(params.maxHp));
  const safeMaxEnergy = Math.max(1, Math.round(params.maxEnergy));

  if (params.keepGear) {
    return {
      hp: Math.max(1, Math.min(safeMaxHp, Math.round(params.prevHp))),
      energy: Math.max(0, Math.min(safeMaxEnergy, Math.round(params.prevEnergy))),
    };
  }

  if (
    typeof params.checkpointHp === 'number' ||
    typeof params.checkpointEnergy === 'number'
  ) {
    const targetHp =
      typeof params.checkpointHp === 'number' ? params.checkpointHp : safeMaxHp;
    const targetEnergy =
      typeof params.checkpointEnergy === 'number' ? params.checkpointEnergy : safeMaxEnergy;
    return {
      hp: Math.max(1, Math.min(safeMaxHp, Math.round(targetHp))),
      energy: Math.max(0, Math.min(safeMaxEnergy, Math.round(targetEnergy))),
    };
  }

  return { hp: safeMaxHp, energy: safeMaxEnergy };
}

export function computeBossChestModifier(
  chestsOpened: number,
  stageNumber: StageNumber = 1,
  customRequiredChests?: number
): BossChestModifier {
  const opened = Math.max(0, Math.floor(chestsOpened));
  const budget = STAGE_CHEST_BUDGET[stageNumber] ?? STAGE_CHEST_BUDGET[1];
  const required =
    typeof customRequiredChests === 'number' && customRequiredChests > 0
      ? Math.floor(customRequiredChests)
      : budget.minChestsForBoss;
  const mastery = Math.max(required + 2, budget.masteryChestsForBoss);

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
      statusLabel: 'BOSS TERKUNCI',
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
    statusLabel: 'BOSS TERBUKA',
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
  stageNumber: StageNumber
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

  if (stageNumber === 4) {
    // Stage 4: Kecerdasan Artifisial (AI) & Literasi LLM (bank stage 4)
    const aiBank = allQuestions.filter((q) => q.stage === 4);
    const easy = aiBank.filter((q) => q.difficulty === 'easy');
    const medium = aiBank.filter((q) => q.difficulty === 'medium');
    const hard = aiBank.filter((q) => q.difficulty === 'hard');
    return {
      primary: [...easy, ...medium],
      fallback: [...hard],
    };
  }

  if (stageNumber === 5) {
    // Stage 5: Keamanan Siber (Cyber Security) & Privasi Digital (bank stage 5)
    const cyberBank = allQuestions.filter((q) => q.stage === 5);
    const easy = cyberBank.filter((q) => q.difficulty === 'easy');
    const medium = cyberBank.filter((q) => q.difficulty === 'medium');
    const hard = cyberBank.filter((q) => q.difficulty === 'hard');
    return {
      primary: [...easy, ...medium],
      fallback: [...hard],
    };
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
