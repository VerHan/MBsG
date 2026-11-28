// ============================================================
// RIFTBOUND: SLAYER CORPS — Boss Entity
// Supports 8 distinct boss archetypes:
//   classic, flying, armored, leap_slam, bomber,
//   aggressive, blocker, ranged
// Includes heavy armor plating, frontal guard/block with backstab
// bypass, parabolic leap slam, aerial hovering, kiting, & Runic Pillar.
// ============================================================

import type { BossArchetype, BossDef, BossId, EnemyId } from '../types';
import { BOSSES } from '../data/bosses';

export type BossAttackState =
  | 'idle'
  | 'telegraph' // wind-up animation before attack
  | 'attacking'
  | 'recovery'  // post-attack cooldown
  | 'stunned'
  | 'shielded'  // energy shield active, can be broken
  | 'dead';

export interface BossInstance {
  def: BossDef;
  archetype: BossArchetype;
  hp: number;
  maxHp: number;
  /** Optional heavy armor plating (Armored bosses take reduced HP dmg until shattered) */
  armorHp: number;
  armorMaxHp: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  facingRight: boolean;

  /** Current phase index (0-based) */
  currentPhase: number;
  /** Current attack state */
  attackState: BossAttackState;
  /** Current attack being executed */
  currentAttack: string | null;
  /** Timer for current state */
  stateTimer: number;
  /** Cooldown between attacks */
  attackCooldown: number;

  /** Phase Shield (broken by Runic Pillar or brute force) */
  shieldActive: boolean;
  shieldHp: number;
  shieldMaxHp: number;

  /** Frontal Guard / Block state (Blocker boss) */
  isBlocking: boolean;
  blockTimer: number;

  /** Airborne leap-slam tracking (Leap Slam / Aggressive bosses) */
  isAirborne: boolean;
  pendingSlamImpact: boolean;

  /** Desired hover Y for flying bosses */
  hoverTargetY: number;

  /** Stun (from Runic Pillar puzzle, shield break, or armor shatter) */
  stunTimer: number;

  /** Minion spawn timer */
  minionTimer: number;

  /** Whether the Runic Pillar is available this phase */
  runicPillarAvailable: boolean;
  /** Whether Runic Pillar has been used this phase */
  runicPillarUsed: boolean;
}

export interface BossDamageOptions {
  /** World X coordinate of attacker/projectile to evaluate frontal block vs flank */
  fromX?: number;
  /** True for Heavy Slam / Armor Break skills */
  isArmorBreak?: boolean;
  /** Weapon damage type — impact shreds armor plating faster */
  damageType?: 'slash' | 'pierce' | 'impact';
}

export interface BossDamageResult {
  killed: boolean;
  finalDamage: number;
  hitShield: boolean;
  hitArmor: boolean;
  armorBroken: boolean;
  blocked: boolean;
  flankedBlock: boolean;
}

const BOSS_SIZE_MAP: Record<BossId, [number, number]> = {
  mana_colossus: [48, 56],
  forge_titan: [56, 64],
  aetherion: [42, 50],
  sky_seraph: [44, 48],
  iron_juggernaut: [58, 64],
  quake_behemoth: [54, 58],
  pyro_demolisher: [44, 52],
  crimson_berserker: [40, 50],
  aegis_warden: [48, 56],
  void_artillery: [46, 52],
};

export function createBoss(bossId: BossId, x: number, y: number): BossInstance {
  const def = BOSSES[bossId];
  if (!def) throw new Error(`Unknown boss: ${bossId}`);

  const [w, h] = BOSS_SIZE_MAP[bossId] ?? [44, 52];
  const isFlying = def.archetype === 'flying';
  const startY = isFlying ? Math.min(y, 210) : y;
  const armorMax = def.armorHp ?? 0;

  return {
    def,
    archetype: def.archetype,
    hp: def.maxHp,
    maxHp: def.maxHp,
    armorHp: armorMax,
    armorMaxHp: armorMax,
    x,
    y: startY,
    vx: 0,
    vy: 0,
    width: w,
    height: h,
    facingRight: false,
    currentPhase: 0,
    attackState: 'idle',
    currentAttack: null,
    stateTimer: def.archetype === 'aggressive' ? 0.9 : 1.6,
    attackCooldown: 0,
    shieldActive: false,
    shieldHp: 0,
    shieldMaxHp: 0,
    isBlocking: false,
    blockTimer: 0,
    isAirborne: false,
    pendingSlamImpact: false,
    hoverTargetY: 195,
    stunTimer: 0,
    minionTimer: 0,
    runicPillarAvailable: def.hasRunicPillar,
    runicPillarUsed: false,
  };
}

/**
 * Update boss AI, archetype locomotion (flying, aggressive chase, ranged kiting,
 * blocker guard stance), phase transitions, and attack state machine.
 */
export function updateBoss(
  boss: BossInstance,
  dt: number,
  playerX: number,
  playerY: number,
  onAttack?: (attack: string) => void,
  onSpawnMinion?: (enemyId: EnemyId, count: number) => void
): void {
  if (boss.hp <= 0) {
    boss.attackState = 'dead';
    boss.isBlocking = false;
    return;
  }

  const cx = boss.x + boss.width / 2;
  const dx = playerX - cx;
  const absDx = Math.abs(dx);

  // Face player except mid-lunge/mid-block lock
  if (!boss.isBlocking && !(boss.attackState === 'attacking' && boss.isAirborne)) {
    boss.facingRight = dx >= 0;
  }

  // Check phase transition
  _checkPhaseTransition(boss);

  // Stun overrides everything & drops block
  if (boss.stunTimer > 0) {
    boss.stunTimer -= dt;
    boss.attackState = 'stunned';
    boss.isBlocking = false;
    boss.blockTimer = 0;
    return;
  }

  // Active frontal guard timer (Blocker boss)
  if (boss.isBlocking) {
    boss.blockTimer -= dt;
    if (boss.blockTimer <= 0) {
      boss.isBlocking = false;
      boss.blockTimer = 0;
    }
  }

  // Phase energy shield
  if (boss.shieldActive) {
    boss.attackState = 'shielded';
  }

  // Minion spawning
  const phase = boss.def.phases[boss.currentPhase];
  if (phase?.spawnMinions && phase.minionInterval) {
    boss.minionTimer -= dt;
    if (boss.minionTimer <= 0) {
      onSpawnMinion?.(phase.spawnMinions[0], phase.minionCount ?? 1);
      boss.minionTimer = phase.minionInterval;
    }
  }

  // Archetype ambient positioning during idle / recovery (when not airborne or stunned)
  const moveSpeed = boss.def.moveSpeed ?? 45;
  if (
    (boss.attackState === 'idle' || boss.attackState === 'recovery') &&
    !boss.isAirborne &&
    !boss.shieldActive
  ) {
    if (boss.archetype === 'flying') {
      // Hover above player at comfortable aerial strafing offset
      const desiredX = playerX + (cx > playerX ? 115 : -115);
      const desiredY = Math.max(135, Math.min(245, playerY - 115));
      boss.hoverTargetY = desiredY;
      const toX = desiredX - cx;
      const toY = desiredY - (boss.y + boss.height / 2);
      boss.vx = Math.sign(toX) * Math.min(Math.abs(toX) * 2.2, moveSpeed);
      boss.vy = Math.sign(toY) * Math.min(Math.abs(toY) * 2.5, moveSpeed * 0.8);
    } else if (boss.archetype === 'aggressive') {
      // Relentlessly close distance onto player
      if (absDx > 38) {
        boss.vx = Math.sign(dx) * moveSpeed;
      }
    } else if (boss.archetype === 'ranged') {
      // Actively kite to keep long-range sniper spacing (~225px)
      if (absDx < 175) {
        boss.vx = -Math.sign(dx || 1) * moveSpeed;
      } else if (absDx > 290) {
        boss.vx = Math.sign(dx) * (moveSpeed * 0.7);
      }
    } else if (boss.archetype === 'bomber') {
      // Maintain medium grenade-arc range (~160px)
      if (absDx < 115) {
        boss.vx = -Math.sign(dx || 1) * moveSpeed;
      } else if (absDx > 220) {
        boss.vx = Math.sign(dx) * moveSpeed;
      }
    } else if (boss.archetype === 'blocker') {
      // Slow steady march when not blocking
      if (!boss.isBlocking && absDx > 68) {
        boss.vx = Math.sign(dx) * moveSpeed;
      }
    } else {
      // armored / leap_slam / classic: steady menacing advance
      if (absDx > 85) {
        boss.vx = Math.sign(dx) * moveSpeed;
      }
    }
  }

  // Attack state machine
  boss.stateTimer -= dt;
  const cadence = boss.def.attackCadenceScale ?? 1.0;

  switch (boss.attackState) {
    case 'idle':
      if (boss.stateTimer <= 0) {
        const attacks = phase?.attacks ?? [];
        if (attacks.length > 0) {
          boss.currentAttack = attacks[Math.floor(Math.random() * attacks.length)];
          boss.attackState = 'telegraph';
          // Telegraph length tailored to attack readability
          boss.stateTimer =
            boss.currentAttack === 'sniper_laser'
              ? 0.72
              : boss.currentAttack === 'leap_slam' || boss.currentAttack === 'seismic_crush'
                ? 0.58
                : boss.archetype === 'aggressive'
                  ? 0.38
                  : 0.52;
        }
      }
      break;

    case 'telegraph':
      if (boss.stateTimer <= 0) {
        boss.attackState = 'attacking';
        boss.stateTimer =
          boss.currentAttack === 'guard_stance'
            ? 1.5
            : boss.currentAttack === 'leap_slam' || boss.currentAttack === 'seismic_crush'
              ? 1.15
              : boss.archetype === 'aggressive'
                ? 0.55
                : 0.8;
        onAttack?.(boss.currentAttack!);
      }
      break;

    case 'attacking':
      if (boss.stateTimer <= 0) {
        boss.attackState = 'recovery';
        boss.stateTimer = Math.max(0.25, 0.5 * cadence);
      }
      break;

    case 'recovery':
      if (boss.stateTimer <= 0) {
        boss.attackState = 'idle';
        boss.stateTimer = Math.max(0.35, (1.35 + Math.random() * 0.85) * cadence);
      }
      break;

    case 'stunned':
      if (boss.stunTimer <= 0) {
        boss.attackState = 'idle';
        boss.stateTimer = 0.9;
      }
      break;

    case 'shielded':
      if (!boss.shieldActive) {
        boss.attackState = 'stunned';
        boss.stunTimer = 2.0;
      }
      break;
  }
}

/**
 * Detailed damage calculation supporting:
 * 1) Phase Energy Shield
 * 2) Frontal Guard / Block (Blocker boss — bypassed by flanking behind or Armor Break!)
 * 3) Heavy Armor Plating (Armored boss — reduces HP damage by 55% while intact;
 *    Impact / Armor Break shreds armor 1.6x faster and stuns on shatter!)
 */
export function damageBossDetailed(
  boss: BossInstance,
  amount: number,
  options?: BossDamageOptions
): BossDamageResult {
  if (boss.hp <= 0) {
    return {
      killed: false,
      finalDamage: 0,
      hitShield: false,
      hitArmor: false,
      armorBroken: false,
      blocked: false,
      flankedBlock: false,
    };
  }

  // 1. Phase Energy Shield
  if (boss.shieldActive) {
    const shieldDmg = Math.max(1, Math.round(amount));
    boss.shieldHp -= shieldDmg;
    if (boss.shieldHp <= 0) {
      boss.shieldActive = false;
      boss.shieldHp = 0;
    }
    return {
      killed: false,
      finalDamage: shieldDmg,
      hitShield: true,
      hitArmor: false,
      armorBroken: false,
      blocked: false,
      flankedBlock: false,
    };
  }

  // 2. Frontal Guard / Block check (Blocker boss)
  let flankedBlock = false;
  if (boss.isBlocking && boss.stunTimer <= 0) {
    const bossCenterX = boss.x + boss.width / 2;
    const attackerInFront =
      options?.fromX === undefined
        ? true
        : boss.facingRight
          ? options.fromX >= bossCenterX
          : options.fromX <= bossCenterX;

    if (attackerInFront && !options?.isArmorBreak) {
      // Blocked frontal hit: 85% damage mitigation!
      const chip = Math.max(1, Math.round(amount * 0.15));
      boss.hp = Math.max(0, boss.hp - chip);
      return {
        killed: boss.hp <= 0,
        finalDamage: chip,
        hitShield: false,
        hitArmor: false,
        armorBroken: false,
        blocked: true,
        flankedBlock: false,
      };
    }

    if (options?.isArmorBreak) {
      // Armor Break shatters frontal guard & briefly staggers boss!
      boss.isBlocking = false;
      boss.blockTimer = 0;
      boss.stunTimer = Math.max(boss.stunTimer, 1.4);
    } else {
      flankedBlock = true; // Attacked from behind while guarding!
    }
  }

  // 3. Heavy Armor Plating (Armored boss)
  if (boss.armorHp > 0) {
    const armorMult =
      options?.isArmorBreak || options?.damageType === 'impact'
        ? 1.6
        : options?.damageType === 'pierce'
          ? 1.2
          : 1.0;
    const armorLoss = Math.max(1, Math.round(amount * armorMult));
    boss.armorHp = Math.max(0, boss.armorHp - armorLoss);
    const armorBroken = boss.armorHp <= 0;

    // While armor holds, HP takes reduced 45% bleed damage (65% for pierce)
    const hpRatio = options?.damageType === 'pierce' ? 0.65 : 0.45;
    const hpDmg = Math.max(1, Math.round(amount * hpRatio));
    boss.hp = Math.max(0, boss.hp - hpDmg);

    if (armorBroken && boss.hp > 0) {
      boss.stunTimer = Math.max(boss.stunTimer, 2.4);
      boss.attackState = 'stunned';
    }

    return {
      killed: boss.hp <= 0,
      finalDamage: hpDmg,
      hitShield: false,
      hitArmor: true,
      armorBroken,
      blocked: false,
      flankedBlock,
    };
  }

  const finalDamage = Math.max(1, Math.round(flankedBlock ? amount * 1.25 : amount));
  boss.hp = Math.max(0, boss.hp - finalDamage);
  return {
    killed: boss.hp <= 0,
    finalDamage,
    hitShield: false,
    hitArmor: false,
    armorBroken: false,
    blocked: false,
    flankedBlock,
  };
}

/**
 * Backwards-compatible wrapper returning boolean killed.
 */
export function damageBoss(boss: BossInstance, amount: number): boolean {
  return damageBossDetailed(boss, amount).killed;
}

/**
 * Break boss shield (and guard/armor) via Runic Pillar puzzle answer.
 * Also stuns the boss for 4 seconds.
 */
export function breakShieldViaRunicPillar(boss: BossInstance) {
  boss.shieldActive = false;
  boss.shieldHp = 0;
  boss.isBlocking = false;
  boss.blockTimer = 0;
  if (boss.armorHp > 0) {
    boss.armorHp = Math.max(0, Math.round(boss.armorHp * 0.5));
  }
  boss.stunTimer = 4;
  boss.runicPillarUsed = true;
  boss.attackState = 'stunned';
}

// ── Internal ──────────────────────────────────────────────

function _checkPhaseTransition(boss: BossInstance) {
  const hpPercent = boss.hp / boss.maxHp;
  const phases = boss.def.phases;

  let targetPhase = 0;
  for (let i = phases.length - 1; i >= 0; i--) {
    if (hpPercent <= phases[i].hpThreshold) {
      targetPhase = i;
    }
  }

  if (targetPhase > boss.currentPhase) {
    boss.currentPhase = targetPhase;
    const phase = phases[targetPhase];

    if (phase.hasShield) {
      boss.shieldActive = true;
      boss.shieldMaxHp = phase.shieldHp ?? 100;
      boss.shieldHp = boss.shieldMaxHp;
      boss.runicPillarUsed = false;
    }

    if (phase.spawnMinions && phase.minionInterval) {
      boss.minionTimer = phase.minionInterval;
    }
  }
}
