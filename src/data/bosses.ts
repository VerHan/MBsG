// ============================================================
// RIFTBOUND: SLAYER CORPS — Expanded Boss Roster (10 Bosses)
// Includes all 7 specialized Boss Archetypes:
//   - Flying (Zephyr Seraph)
//   - Armored (Obsidian Juggernaut)
//   - Leap Slam (Quake Behemoth)
//   - Bomb / Demolisher (Pyro Demolisher)
//   - Aggressive (Crimson Berserker)
//   - Blocker / Parry Knight (Aegis Warden)
//   - Ranged Artillery (Void Artillery)
// Plus the 3 iconic stage wardens (Mana Colossus, Forge Titan, Aetherion).
// Bosses drop Armor, Shards & Ammo Packs (preserving 1 rare weapon chest/stage).
// ============================================================

import type { BossDef, BossId } from '../types';

export const BOSSES: Record<BossId, BossDef> = {
  // ── 1. CLASSIC GUARDIAN (Stage 1) ─────────────────────────
  mana_colossus: {
    id: 'mana_colossus',
    name: 'Mana Colossus',
    title: 'The Awakened Rubble',
    archetype: 'classic',
    archetypeLabel: 'COLOSSUS',
    maxHp: 420,
    moveSpeed: 38,
    attackCadenceScale: 1.0,
    contactDamage: 15,
    hasRunicPillar: true,
    drops: {
      dropPool: [
        { weaponId: 'sword', weaponTier: 'rare', level: 1 },
        { weaponId: 'spear', weaponTier: 'rare', level: 1 },
        { weaponId: 'needle', weaponTier: 'rare', level: 1 },
        { weaponId: 'bow', weaponTier: 'rare', level: 1 },
      ],
      armorId: 'vanguard',
      shards: 180,
      ammoPacks: 2,
      upgradeCores: 2,
    },
    phases: [
      {
        hpThreshold: 1.0,
        attacks: ['slam_attack', 'boulder_throw'],
      },
      {
        hpThreshold: 0.5,
        attacks: ['slam_attack', 'boulder_throw', 'ground_pound'],
        spawnMinions: ['mana_husk'],
        minionCount: 2,
        minionInterval: 20,
        hasShield: true,
        shieldHp: 110,
      },
    ],
  },

  // ── 2. BOSS LOMPAT SLAM (Leap Slam) ───────────────────────
  quake_behemoth: {
    id: 'quake_behemoth',
    name: 'Quake Behemoth',
    title: 'Seismic Leap Tyrant',
    archetype: 'leap_slam',
    archetypeLabel: 'LOMPAT SLAM',
    maxHp: 480,
    moveSpeed: 54,
    attackCadenceScale: 0.9,
    contactDamage: 18,
    hasRunicPillar: true,
    drops: {
      dropPool: [
        { weaponId: 'axe', weaponTier: 'rare', level: 1 },
        { weaponId: 'sword', weaponTier: 'rare', level: 1 },
        { weaponId: 'spear', weaponTier: 'rare', level: 1 },
        { weaponId: 'shotgun', weaponTier: 'rare', level: 1 },
      ],
      armorId: 'vanguard',
      shards: 220,
      ammoPacks: 2,
      upgradeCores: 2,
    },
    phases: [
      {
        hpThreshold: 1.0,
        attacks: ['leap_slam', 'ground_pound', 'boulder_throw'],
      },
      {
        hpThreshold: 0.55,
        attacks: ['leap_slam', 'seismic_crush', 'ground_pound'],
        spawnMinions: ['void_hopper'],
        minionCount: 2,
        minionInterval: 18,
        hasShield: true,
        shieldHp: 120,
      },
    ],
  },

  // ── 3. BOSS BOMB (Volatile Demolisher) ────────────────────
  pyro_demolisher: {
    id: 'pyro_demolisher',
    name: 'Pyro Demolisher',
    title: 'Volatile Bomb Alchemist',
    archetype: 'bomber',
    archetypeLabel: 'BOMBER',
    maxHp: 460,
    moveSpeed: 58,
    attackCadenceScale: 0.95,
    contactDamage: 16,
    hasRunicPillar: true,
    drops: {
      dropPool: [
        { weaponId: 'shotgun', weaponTier: 'rare', level: 1 },
        { weaponId: 'dual_pistol', weaponTier: 'rare', level: 1 },
        { weaponId: 'bow', weaponTier: 'rare', level: 1 },
        { weaponId: 'needle', weaponTier: 'rare', level: 1 },
      ],
      armorId: 'rift_stalker',
      shards: 230,
      ammoPacks: 3,
      upgradeCores: 2,
    },
    phases: [
      {
        hpThreshold: 1.0,
        attacks: ['bomb_toss', 'cluster_bombs'],
      },
      {
        hpThreshold: 0.55,
        attacks: ['cluster_bombs', 'mine_carpet', 'bomb_toss'],
        spawnMinions: ['mana_wisp'],
        minionCount: 2,
        minionInterval: 19,
        hasShield: true,
        shieldHp: 115,
      },
    ],
  },

  // ── 4. BOSS BLOCK (Bulwark Shield Knight) ─────────────────
  aegis_warden: {
    id: 'aegis_warden',
    name: 'Aegis Warden',
    title: 'Bulwark Parry Knight',
    archetype: 'blocker',
    archetypeLabel: 'BLOCKER',
    maxHp: 520,
    moveSpeed: 48,
    attackCadenceScale: 0.92,
    contactDamage: 17,
    hasRunicPillar: true,
    drops: {
      dropPool: [
        { weaponId: 'spear', weaponTier: 'rare', level: 1 },
        { weaponId: 'sword', weaponTier: 'rare', level: 1 },
        { weaponId: 'katana', weaponTier: 'rare', level: 1 },
        { weaponId: 'bow', weaponTier: 'rare', level: 1 },
      ],
      armorId: 'vanguard',
      shards: 240,
      ammoPacks: 2,
      upgradeCores: 2,
    },
    phases: [
      {
        hpThreshold: 1.0,
        attacks: ['guard_stance', 'shield_bash', 'counter_wave'],
      },
      {
        hpThreshold: 0.5,
        attacks: ['guard_stance', 'shield_bash', 'counter_wave', 'slam_attack'],
        spawnMinions: ['corrupted_sentinel'],
        minionCount: 2,
        minionInterval: 22,
        hasShield: true,
        shieldHp: 135,
      },
    ],
  },

  // ── 5. CLASSIC HEAVY (Stage 2) ────────────────────────────
  forge_titan: {
    id: 'forge_titan',
    name: 'Forge Titan',
    title: 'The Molten Engine',
    archetype: 'armored',
    archetypeLabel: 'ARMORED',
    maxHp: 640,
    armorHp: 160,
    moveSpeed: 42,
    attackCadenceScale: 0.95,
    contactDamage: 20,
    hasRunicPillar: true,
    drops: {
      dropPool: [
        { weaponId: 'axe', weaponTier: 'rare', level: 2 },
        { weaponId: 'hammer', weaponTier: 'rare', level: 1 },
        { weaponId: 'katana', weaponTier: 'rare', level: 2 },
        { weaponId: 'shotgun', weaponTier: 'rare', level: 2 },
      ],
      armorId: 'rift_stalker',
      shards: 280,
      ammoPacks: 3,
      upgradeCores: 2,
    },
    phases: [
      {
        hpThreshold: 1.0,
        attacks: ['flame_sweep', 'piston_slam'],
      },
      {
        hpThreshold: 0.6,
        attacks: ['flame_sweep', 'piston_slam', 'mana_beam_tracking'],
        spawnMinions: ['corrupted_sentinel'],
        minionCount: 2,
        minionInterval: 24,
        hasShield: true,
        shieldHp: 150,
      },
      {
        hpThreshold: 0.25,
        attacks: ['flame_sweep', 'piston_slam', 'mana_beam_tracking'],
      },
    ],
  },

  // ── 6. BOSS MEMILIKI ARMOR (Heavy Armored Juggernaut) ─────
  iron_juggernaut: {
    id: 'iron_juggernaut',
    name: 'Obsidian Juggernaut',
    title: 'Armored Siege Colossus',
    archetype: 'armored',
    archetypeLabel: 'ARMORED',
    maxHp: 580,
    armorHp: 260,
    moveSpeed: 44,
    attackCadenceScale: 0.95,
    contactDamage: 21,
    hasRunicPillar: true,
    drops: {
      dropPool: [
        { weaponId: 'hammer', weaponTier: 'epic', level: 1 },
        { weaponId: 'axe', weaponTier: 'epic', level: 1 },
        { weaponId: 'shotgun', weaponTier: 'rare', level: 2 },
        { weaponId: 'spear', weaponTier: 'epic', level: 1 },
      ],
      armorId: 'aether_praetor',
      shards: 310,
      ammoPacks: 3,
      upgradeCores: 2,
    },
    phases: [
      {
        hpThreshold: 1.0,
        attacks: ['armored_charge', 'piston_slam', 'boulder_throw'],
      },
      {
        hpThreshold: 0.55,
        attacks: ['armored_charge', 'ground_pound', 'piston_slam'],
        spawnMinions: ['rift_lancer'],
        minionCount: 2,
        minionInterval: 21,
        hasShield: true,
        shieldHp: 160,
      },
    ],
  },

  // ── 7. BOSS TERBANG (Flying Sky Boss) ─────────────────────
  sky_seraph: {
    id: 'sky_seraph',
    name: 'Zephyr Seraph',
    title: 'Skyborne Rift Sovereign',
    archetype: 'flying',
    archetypeLabel: 'TERBANG',
    maxHp: 620,
    moveSpeed: 105,
    attackCadenceScale: 0.85,
    contactDamage: 18,
    hasRunicPillar: true,
    drops: {
      dropPool: [
        { weaponId: 'katana', weaponTier: 'epic', level: 1 },
        { weaponId: 'dual_pistol', weaponTier: 'epic', level: 1 },
        { weaponId: 'bow', weaponTier: 'epic', level: 1 },
        { weaponId: 'needle', weaponTier: 'epic', level: 2 },
      ],
      armorId: 'rift_stalker',
      shards: 320,
      ammoPacks: 3,
      upgradeCores: 2,
    },
    phases: [
      {
        hpThreshold: 1.0,
        attacks: ['aerial_barrage', 'sky_dive', 'mana_rain'],
      },
      {
        hpThreshold: 0.55,
        attacks: ['sky_dive', 'aerial_barrage', 'mana_rain', 'homing_salvo'],
        spawnMinions: ['pulse_acolyte'],
        minionCount: 2,
        minionInterval: 19,
        hasShield: true,
        shieldHp: 145,
      },
    ],
  },

  // ── 8. BOSS RANGED (Long-Range Sniper Artillery) ──────────
  void_artillery: {
    id: 'void_artillery',
    name: 'Void Artillery',
    title: 'Long-Range Sniper Core',
    archetype: 'ranged',
    archetypeLabel: 'RANGED',
    maxHp: 560,
    moveSpeed: 96,
    attackCadenceScale: 0.82,
    contactDamage: 16,
    hasRunicPillar: true,
    drops: {
      dropPool: [
        { weaponId: 'rifle', weaponTier: 'epic', level: 1 },
        { weaponId: 'dual_pistol', weaponTier: 'epic', level: 1 },
        { weaponId: 'bow', weaponTier: 'epic', level: 2 },
        { weaponId: 'spear', weaponTier: 'epic', level: 1 },
      ],
      armorId: 'rift_stalker',
      shards: 330,
      ammoPacks: 3,
      upgradeCores: 2,
    },
    phases: [
      {
        hpThreshold: 1.0,
        attacks: ['sniper_laser', 'mana_orb_barrage', 'homing_salvo'],
      },
      {
        hpThreshold: 0.5,
        attacks: ['sniper_laser', 'homing_salvo', 'mana_orb_barrage', 'mana_rain'],
        spawnMinions: ['pulse_acolyte'],
        minionCount: 2,
        minionInterval: 18,
        hasShield: true,
        shieldHp: 140,
      },
    ],
  },

  // ── 9. BOSS AGRESIF (Relentless Berserker) ────────────────
  crimson_berserker: {
    id: 'crimson_berserker',
    name: 'Crimson Berserker',
    title: 'Relentless Bloodblade',
    archetype: 'aggressive',
    archetypeLabel: 'AGRESIF',
    maxHp: 740,
    moveSpeed: 122,
    attackCadenceScale: 0.48,
    contactDamage: 22,
    hasRunicPillar: true,
    drops: {
      dropPool: [
        { weaponId: 'dual_sword', weaponTier: 'epic', level: 2 },
        { weaponId: 'katana', weaponTier: 'epic', level: 2 },
        { weaponId: 'hammer', weaponTier: 'epic', level: 2 },
        { weaponId: 'rifle', weaponTier: 'epic', level: 2 },
      ],
      armorId: 'aether_praetor',
      shards: 440,
      ammoPacks: 3,
      upgradeCores: 3,
    },
    phases: [
      {
        hpThreshold: 1.0,
        attacks: ['frenzy_combo', 'dash_cleave', 'leap_slam'],
      },
      {
        hpThreshold: 0.6,
        attacks: ['frenzy_combo', 'teleport_slash', 'dash_cleave', 'rift_shockwave'],
        spawnMinions: ['rift_lancer'],
        minionCount: 2,
        minionInterval: 18,
        hasShield: true,
        shieldHp: 170,
      },
    ],
  },

  // ── 10. FINAL WARDEN (Stage 3) ────────────────────────────
  aetherion: {
    id: 'aetherion',
    name: 'Aetherion',
    title: 'The Corrupted Warden',
    archetype: 'flying',
    archetypeLabel: 'TERBANG',
    maxHp: 880,
    moveSpeed: 98,
    attackCadenceScale: 0.78,
    contactDamage: 24,
    hasRunicPillar: true,
    drops: {
      dropPool: [
        { weaponId: 'dual_sword', weaponTier: 'epic', level: 2 },
        { weaponId: 'rifle', weaponTier: 'epic', level: 2 },
        { weaponId: 'hammer', weaponTier: 'epic', level: 2 },
        { weaponId: 'katana', weaponTier: 'epic', level: 2 },
      ],
      armorId: 'aether_praetor',
      shards: 500,
      ammoPacks: 3,
      upgradeCores: 3,
    },
    phases: [
      {
        hpThreshold: 1.0,
        attacks: ['dash_cleave', 'mana_orb_barrage', 'aerial_barrage'],
      },
      {
        hpThreshold: 0.7,
        attacks: ['dash_cleave', 'rift_shockwave', 'teleport_slash', 'sky_dive'],
      },
      {
        hpThreshold: 0.4,
        attacks: ['dash_cleave', 'rift_shockwave', 'teleport_slash', 'mana_rain', 'sniper_laser'],
        spawnMinions: ['mana_stalker'],
        minionCount: 2,
        minionInterval: 20,
        hasShield: true,
        shieldHp: 200,
      },
    ],
  },
};

export const STAGE_BOSS_POOLS: Record<1 | 2 | 3 | 4 | 5, readonly BossId[]> = {
  1: ['mana_colossus', 'quake_behemoth', 'pyro_demolisher', 'aegis_warden'],
  2: ['forge_titan', 'iron_juggernaut', 'sky_seraph', 'void_artillery', 'aegis_warden'],
  3: [
    'aetherion',
    'crimson_berserker',
    'sky_seraph',
    'iron_juggernaut',
    'pyro_demolisher',
    'void_artillery',
    'quake_behemoth',
  ],
  4: ['sky_seraph', 'void_artillery', 'forge_titan', 'aetherion', 'aegis_warden'],
  5: ['crimson_berserker', 'aetherion', 'iron_juggernaut', 'quake_behemoth', 'pyro_demolisher'],
};
