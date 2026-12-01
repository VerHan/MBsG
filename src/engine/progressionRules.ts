// ============================================================
// RIFTBOUND: SLAYER CORPS — Progression, Anti-Skip & Balancing Rules
// Pure, deterministic ruleset covered by node:test unit tests:
//   - Base Stage 1 HP cap = 150 (+ armor bonus)
//   - Stage 1 starter gear = Short Combat Dagger + Void Repeater (Pistol) only
//   - HP & Energy carry-over across stages (keepGear = true)
//   - Boss Abyssal Seal anti-skip penalty (< 5 chests opened)
//   - Escalating enemy counts per stage & fair puzzle respawn radius
// ============================================================

import type { WeaponInstance } from '../types';

export const BASE_PLAYER_MAX_HP = 150;
export const MAX_WEAPON_LEVEL = 5;
export const MIN_CHESTS_FOR_BOSS_WEAKEN = 5;
export const MASTERY_CHESTS_FOR_BOSS_BONUS = 8;
export const MONSTER_HEALTH_ORB_HEAL = 6;
export const NEARBY_ENEMY_DANGER_RADIUS = 165;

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

export function computeBossChestModifier(chestsOpened: number): BossChestModifier {
  const opened = Math.max(0, Math.floor(chestsOpened));
  const required = MIN_CHESTS_FOR_BOSS_WEAKEN;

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

  if (opened >= MASTERY_CHESTS_FOR_BOSS_BONUS) {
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
