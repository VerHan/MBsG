// ============================================================
// RIFTBOUND: SLAYER CORPS — Shared TypeScript Types & Interfaces
// ============================================================

// ── GAME MODES ──────────────────────────────────────────────
export type GameMode = 'traverse' | 'survival' | 'defense' | 'gauntlet' | 'boss';

export type GameScreen =
  | 'title'
  | 'lore'
  | 'playing'
  | 'paused'
  | 'stage_clear'
  | 'game_over'
  | 'victory';

// ── WEAPONS ─────────────────────────────────────────────────
export type WeaponSlot = 'melee' | 'ranged';
export type WeaponTier = 'common' | 'rare' | 'epic';
export type DamageType = 'slash' | 'pierce' | 'impact';

export type MeleeWeaponId =
  | 'needle'
  | 'dagger'
  | 'sword'
  | 'spear'
  | 'katana'
  | 'axe'
  | 'hammer'
  | 'dual_sword';
export type RangedWeaponId = 'pistol' | 'dual_pistol' | 'shotgun' | 'bow' | 'rifle';
export type WeaponId = MeleeWeaponId | RangedWeaponId;

export interface WeaponDef {
  id: WeaponId;
  name: string;
  slot: WeaponSlot;
  damageType: DamageType;
  baseDamage: number;
  /** Hits per attack (e.g. dual_sword = 2, shotgun = 5) */
  hitsPerAttack: number;
  attackSpeed: 'very_fast' | 'fast' | 'normal' | 'slow';
  /** Frames between attacks at 60fps */
  attackCooldown: number;
  /** Base critical hit chance (0-1) */
  critChance: number;
  /** Reach rating 1-5 for arsenal comparison */
  reachRating: 1 | 2 | 3 | 4 | 5;
  /** Energy cost per shot (ranged only, 0 for melee) */
  energyCost: number;
  specialTrait: string;
  description: string;
}

export interface WeaponInstance {
  defId: WeaponId;
  tier: WeaponTier;
  /** Upgrade level: 1 = Base, 2 = +25%, 3 = +52%, 4 = +82%, 5 = MAX (+115% DMG) */
  level?: number;
}

export const TIER_DAMAGE_MULT: Record<WeaponTier, number> = {
  common: 1.0,
  rare: 1.4,
  epic: 1.8,
};

// ── ARMOR ───────────────────────────────────────────────────
export type ArmorId =
  | 'recruit_mk1'
  | 'moss_warden'
  | 'vanguard'
  | 'rift_stalker'
  | 'needle_dancer'
  | 'aether_praetor';

export interface ArmorDef {
  id: ArmorId;
  name: string;
  archetype: string;
  hpBonus: number;
  defPercent: number;
  speedMult: number;
  dashCdMult: number;
  energyCostMult: number;
  /** Optional combat bonuses */
  critBonus?: number;
  attackSpeedMult?: number;
  parryBonus?: number;
  pogoBonus?: number;
  regenInterval?: number;
  passiveDesc: string;
  /** Pixel color palette overrides for the MC sprite */
  palette: {
    primary: string;
    secondary: string;
    visor: string;
    glow: string;
    cloak?: string;
  };
}

// ── ENEMIES ─────────────────────────────────────────────────
export type EnemyId =
  | 'mana_husk'
  | 'rift_drone'
  | 'corrupted_sentinel'
  | 'void_spitter'
  | 'mana_stalker'
  | 'rift_brute'
  | 'mana_wisp'
  | 'void_hopper'
  | 'pulse_acolyte'
  | 'rift_lancer';

export type EnemyBehavior =
  | 'patrol'
  | 'chase'
  | 'flying_ranged'
  | 'turret'
  | 'agile'
  | 'heavy'
  | 'suicide'
  | 'leap_slammer'
  | 'burst_sniper'
  | 'dash_lancer';

export interface EnemyDef {
  id: EnemyId;
  name: string;
  hp: number;
  damage: number;
  behavior: EnemyBehavior;
  speed: number;
  /** Whether this enemy prioritizes Pylon over Player in defense mode */
  targetsPylon: boolean;
  /** Whether this enemy ignores barricade nodes */
  ignoresBarricade: boolean;
  weakness: string;
  shardDrop: number;
}

// ── BOSSES ──────────────────────────────────────────────────
export type BossId =
  | 'mana_colossus'
  | 'forge_titan'
  | 'aetherion'
  | 'sky_seraph'
  | 'iron_juggernaut'
  | 'quake_behemoth'
  | 'pyro_demolisher'
  | 'crimson_berserker'
  | 'aegis_warden'
  | 'void_artillery';

export type BossArchetype =
  | 'classic'
  | 'flying'
  | 'armored'
  | 'leap_slam'
  | 'bomber'
  | 'aggressive'
  | 'blocker'
  | 'ranged';

export interface BossPhase {
  hpThreshold: number; // e.g. 0.5 = activates when HP drops below 50%
  attacks: string[];
  spawnMinions?: EnemyId[];
  minionCount?: number;
  minionInterval?: number; // seconds
  hasShield?: boolean;
  shieldHp?: number;
}

export interface BossDef {
  id: BossId;
  name: string;
  title: string;
  archetype: BossArchetype;
  archetypeLabel: string;
  maxHp: number;
  /** Optional heavy armor plating that reduces HP damage until shattered */
  armorHp?: number;
  /** Base horizontal patrol/stalk/kite speed (px/s) */
  moveSpeed?: number;
  /** Multiplier on idle delay between attacks (<1 = faster/more aggressive) */
  attackCadenceScale?: number;
  contactDamage: number;
  phases: BossPhase[];
  hasRunicPillar: boolean;
  drops?: {
    weaponId?: WeaponId;
    weaponTier?: WeaponTier;
    /** Pool of candidate weapons — randomly picks 1 (prioritizes unowned!) on kill */
    dropPool?: Array<{ weaponId: WeaponId; weaponTier: WeaponTier; level?: number }>;
    secondaryWeaponId?: WeaponId;
    secondaryWeaponTier?: WeaponTier;
    armorId?: ArmorId;
    shards: number;
    ammoPacks: number;
    upgradeCores?: number;
  };
}

// ── PUZZLES ─────────────────────────────────────────────────
export type PuzzleDifficulty = 'easy' | 'medium' | 'hard';
export type PuzzleTrigger = 'chest' | 'shrine' | 'terminal' | 'gate' | 'pillar' | 'merchant';

export interface PuzzleQuestion {
  id: string;
  stage: 1 | 2 | 3 | 4 | 5;
  difficulty: PuzzleDifficulty;
  category: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  clue?: string;
  usedIn: PuzzleTrigger[];
}

// ── INTERACTABLES ───────────────────────────────────────────
export type InteractableType =
  | 'chest_common'
  | 'chest_rare'
  | 'chest_epic'
  | 'puzzle_shrine'
  | 'merchant'
  | 'checkpoint'
  | 'emergency_terminal'
  | 'repair_terminal'
  | 'quick_decrypt_gate'
  | 'runic_pillar'
  | 'barricade_node'
  | 'exit_gate';

export interface ChestDef {
  tier: 'common' | 'rare' | 'epic';
  questionsRequired: number; // 1 for standard supply, 2 for rare armory, 3 for epic relic
  loot: {
    weaponId?: WeaponId;
    weaponTier?: WeaponTier;
    weaponLevel?: number;
    /** Specifically upgrades an existing weapon (e.g. Dagger Lv.1 -> Lv.2 Glowing!) */
    upgradeWeaponId?: WeaponId;
    armorId?: ArmorId;
    hpRestore?: number;
    energyRestore?: number;
    ammoPacks?: number;
    nanoVials?: number;
    upgradeCores?: number;
    shards: number;
  };
}

// ── STAGE & SEGMENTS ────────────────────────────────────────
export interface WaveConfig {
  enemies: Array<{ id: EnemyId; count: number }>;
  spawnDelay: number; // seconds between spawns within wave
}

export interface SegmentConfig {
  id: string;
  mode: GameMode;
  name: string;

  // TRAVERSE
  /** Width in tiles for traverse segments */
  width?: number;
  /** Platform layout defined in stage data */

  // SURVIVAL
  survivalDuration?: number; // seconds
  survivalWaves?: WaveConfig[];

  // DEFENSE
  pylonHp?: number;
  defenseWaves?: WaveConfig[];
  repairTerminalCount?: number;
  barricadeNodeCount?: number;

  // GAUNTLET
  gauntletDuration?: number; // seconds
  scrollSpeed?: number; // pixels per second
  quickDecryptGateCount?: number;

  // BOSS
  bossId?: BossId;

  // Shared
  chests?: ChestDef[];
  hasMerchant?: boolean;
  hasPuzzleShrine?: boolean;
}

export interface StageDef {
  id: string;
  name: string;
  subtitle: string;
  segments: SegmentConfig[];
  parallaxTheme: 'ruins' | 'foundry' | 'rift_scar';
}

// ── PLAYER STATE ────────────────────────────────────────────
export type StyleRank = 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export interface PlayerState {
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  ammoPacks: number;
  maxAmmoPacks: number;
  shards: number;
  upgradeCores: number;
  nanoVials: number;
  maxNanoVials: number;
  meleeWeapon: WeaponInstance;
  /** Nullable: only 1H Dagger/Sword can pair with a Ranged gun; 2H weapons carry off-hand shield/sheath */
  rangedWeapon: WeaponInstance | null;
  armorId: ArmorId;
  styleRank: StyleRank;
  stylePoints: number;
  adrenaline: number; // 0-100
  /** Inventory of all obtained weapons */
  weaponInventory: WeaponInstance[];
  /** Inventory of all obtained armors */
  armorInventory: ArmorId[];
}

// ── STAGE RESULTS & GRADING ─────────────────────────────────
export type StageGrade = 'F' | 'D' | 'C' | 'B' | 'A' | 'S';

export interface StageResult {
  stageId: string;
  grade: StageGrade;
  combatScore: number;
  killCount: number;
  avgStyleRank: StyleRank;
  puzzleAttempted: number;
  puzzleCorrect: number;
  puzzleAccuracy: number; // 0-1
  timeTaken: number; // seconds
  hpRemaining: number;
  pylonHpRemaining?: number;
  aetherShardsEarned: number;
}

// ── SAVE DATA ───────────────────────────────────────────────
export interface StudentAnswerLog {
  questionId: string;
  category: string;
  difficulty: PuzzleDifficulty;
  correct: boolean;
  stageKey?: StageKey;
  timestamp: number;
}

export interface StageStatsRecord {
  stageKey: StageKey;
  puzzlesAttempted: number;
  puzzlesCorrect: number;
  kills: number;
  bestKills: number;
  cleared: boolean;
  lastPlayedAt: number;
}

export type StageNumber = 1 | 2 | 3 | 4 | 5;

export type StageKey = 'stage_1' | 'stage_2' | 'stage_3' | 'stage_4' | 'stage_5';

export interface SavedGearState {
  hp?: number;
  energy?: number;
  ammoPacks: number;
  nanoVials: number;
  shards: number;
  upgradeCores?: number;
  meleeWeapon: WeaponInstance;
  /** Nullable: only 1H Dagger/Sword can pair with a Ranged gun; 2H weapons carry off-hand shield/sheath */
  rangedWeapon: WeaponInstance | null;
  armorId: ArmorId;
  weaponInventory: WeaponInstance[];
  armorInventory: ArmorId[];
}

export interface GameProgressRecord {
  appId: string;
  appTitle: string;
  subject: string;
  score: number;
  stagesCompleted: number;
  totalStages: number;
  puzzlesCorrect: number;
  puzzlesAttempted: number;
  lastStageLabel: string;
  lastPlayedAt: number;
}

export interface StudentProgress {
  username: string;
  usernameKey: string;
  className: string;
  totalKills: number;
  totalShards: number;
  puzzlesAttempted: number;
  puzzlesCorrect: number;
  answeredPuzzleIds: string[];
  modesCleared: GameMode[];
  completedStages: StageKey[];
  /** Stages whose study material the student has read and confirmed understood before entering */
  studiedStages?: StageKey[];
  stageBestKills?: Record<string, number>;
  stageBestShards?: Record<string, number>;
  /** Per-stage chest accuracy & kill breakdown for Admin grading */
  stageStats?: Partial<Record<StageKey, StageStatsRecord>>;
  savedGear?: SavedGearState;
  /** Snapshot of player HP, Energy, Vials & Gear carried into Stage 2 (from Stage 1 clear) and Stage 3 (from Stage 2 clear) */
  stageCheckpoints?: Partial<Record<StageKey, SavedGearState>>;
  recentAnswers: StudentAnswerLog[];
  gameRecords?: Record<string, GameProgressRecord>;
  createdAt?: number;
  updatedAt: number;
}

export interface SaveData {
  currentStageIndex: number;
  currentSegmentIndex: number;
  player: PlayerState;
  stageResults: StageResult[];
  /** All puzzle IDs the player has answered correctly (no repeat) */
  answeredPuzzleIds: string[];
  totalPlayTime: number; // seconds
  newGamePlus: boolean;
}

// ── SOUND IDS ───────────────────────────────────────────────
export type SoundId =
  | 'sword_slash'
  | 'dual_slash'
  | 'combo_spin'
  | 'combo_finisher'
  | 'spear_thrust'
  | 'hammer_slam'
  | 'block_clang'
  | 'parry_flash'
  | 'axe_hit'
  | 'pistol_fire'
  | 'dual_pistol_fire'
  | 'shotgun_blast'
  | 'rifle_beam'
  | 'dash'
  | 'jump'
  | 'double_jump'
  | 'wall_slide'
  | 'pogo_bounce'
  | 'player_hit'
  | 'player_heal'
  | 'enemy_hit'
  | 'enemy_die'
  | 'chest_open'
  | 'puzzle_correct'
  | 'puzzle_wrong'
  | 'style_rank_up'
  | 'adrenaline_burst'
  | 'pylon_hit'
  | 'pylon_repair'
  | 'turret_spawn'
  | 'barricade_activate'
  | 'gate_open'
  | 'boss_roar'
  | 'boss_shield'
  | 'boss_stun'
  | 'stage_clear'
  | 'game_over'
  | 'menu_select'
  | 'menu_confirm'
  | 'pod_descend'
  | 'pod_impact'
  | 'pod_open';
