// ============================================================
// RIFTBOUND: SLAYER CORPS — Procedural BGM Tracks & State Rules
// Pure musical definitions (MIDI note grids, tempo, instrumentation)
// and deterministic track/ducking resolvers (unit-tested).
// ============================================================

import type { PlayableModeKey } from './LevelBuilder';

export type BgmTrackId = 'lobby' | 'stage_1' | 'stage_2' | 'stage_3' | 'arena' | 'boss';

export interface BgmTrackDef {
  id: BgmTrackId;
  title: string;
  subtitle: string;
  /** Beats per minute (16th-note step = 60 / bpm / 4 seconds) */
  bpm: number;
  /** Total 16th-note steps in the loop (32 = 2 bars, 64 = 4 bars) */
  steps: number;
  /** Lead melody MIDI notes (null = rest) */
  lead: Array<number | null>;
  /** Shimmer arpeggio MIDI notes (null = rest) */
  arp: Array<number | null>;
  /** Bass MIDI notes (null = rest) */
  bass: Array<number | null>;
  /** Ambient pad chord MIDI notes triggered every 16 steps (1 bar) */
  padChords: number[][];
  /** Kick drum hits (1 = hit, 0 = rest) */
  kick: number[];
  /** Snare drum hits (1 = hit, 0 = rest) */
  snare: number[];
  /** Hi-hat hits (1 = soft, 2 = accent, 0 = rest) */
  hat: number[];
  /** Synthesis character */
  leadWave: OscillatorType;
  leadCutoffHz: number;
  bassCutoffHz: number;
  gainBalance: {
    lead: number;
    arp: number;
    bass: number;
    pad: number;
    drums: number;
  };
}

/** Convert MIDI note number (e.g. 69 = A4) to frequency in Hz */
export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Helper: expand 16-step pattern across 64 steps cleanly
function repeat<T>(arr: T[], times: number): T[] {
  const out: T[] = [];
  for (let i = 0; i < times; i++) out.push(...arr);
  return out;
}

/**
 * Six bespoke dark-fantasy / retro-synth themes for Riftbound: Slayer Corps.
 * Carefully voice-led in minor scales with warm filter cutoffs so they feel
 * immersive and non-fatiguing across long study & gameplay sessions.
 */
export const BGM_TRACKS: Record<BgmTrackId, BgmTrackDef> = {
  // ── 1. LOBBY / STUDY GUIDE: Warm Citadel Synth-Harp (D Minor, 96 BPM) ──
  lobby: {
    id: 'lobby',
    title: 'Citadel Dawn',
    subtitle: 'Tema Lobi & Persiapan Materi',
    bpm: 96,
    steps: 64,
    // Gentle atmospheric melody over Dm -> Bb -> F -> C
    lead: [
      62, null, null, null, 65, null, 69, null, 67, null, null, null, 65, null, 64, null,
      62, null, null, null, 65, null, 70, null, 69, null, null, null, null, null, 65, null,
      69, null, null, null, 72, null, 74, null, 72, null, null, null, 69, null, 67, null,
      64, null, null, null, 67, null, 69, null, 67, null, 64, null, 62, null, null, null,
    ],
    arp: [
      50, null, 57, null, 62, null, 57, null, 50, null, 57, null, 62, null, 57, null,
      46, null, 53, null, 58, null, 53, null, 46, null, 53, null, 58, null, 53, null,
      53, null, 57, null, 60, null, 57, null, 53, null, 57, null, 60, null, 57, null,
      48, null, 55, null, 60, null, 55, null, 48, null, 55, null, 60, null, 55, null,
    ],
    bass: [
      38, null, null, null, null, null, null, null, 38, null, null, null, 41, null, null, null,
      34, null, null, null, null, null, null, null, 34, null, null, null, 38, null, null, null,
      41, null, null, null, null, null, null, null, 41, null, null, null, 40, null, null, null,
      36, null, null, null, null, null, null, null, 36, null, null, null, 40, null, null, null,
    ],
    padChords: [
      [50, 57, 62], // Dm
      [46, 53, 58], // Bb
      [48, 53, 57], // F/C
      [48, 55, 60], // C
    ],
    kick: repeat([1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], 4),
    snare: repeat([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 4),
    hat: repeat([0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0], 4),
    leadWave: 'triangle',
    leadCutoffHz: 1500,
    bassCutoffHz: 280,
    gainBalance: { lead: 0.17, arp: 0.11, bass: 0.18, pad: 0.13, drums: 0.08 },
  },

  // ── 2. STAGE 1: Permukaan Tercemar (E Minor, 124 BPM — Heroic Dark Action) ──
  stage_1: {
    id: 'stage_1',
    title: 'Rift Surface March',
    subtitle: 'Stage 1 · Permukaan Tercemar',
    bpm: 124,
    steps: 64,
    // Driving Em -> C -> D -> Bm adventure theme
    lead: [
      64, null, 67, null, 71, null, 67, null, 72, null, 71, null, 67, null, 64, null,
      67, null, 71, null, 74, null, 72, null, 71, null, null, null, 67, null, null, null,
      71, null, 74, null, 76, null, 74, null, 72, null, 71, null, 69, null, 67, null,
      66, null, 69, null, 71, null, 69, null, 64, null, null, null, null, null, 62, null,
    ],
    arp: [
      52, 59, 64, 59, 52, 59, 64, 59, 52, 59, 64, 59, 52, 59, 64, 59,
      48, 55, 60, 55, 48, 55, 60, 55, 48, 55, 60, 55, 48, 55, 60, 55,
      50, 57, 62, 57, 50, 57, 62, 57, 50, 57, 62, 57, 50, 57, 62, 57,
      47, 54, 59, 54, 47, 54, 59, 54, 47, 54, 59, 54, 50, 54, 59, 54,
    ],
    bass: [
      40, null, 40, null, 40, null, 43, null, 40, null, 40, null, 47, null, 43, null,
      36, null, 36, null, 36, null, 40, null, 36, null, 36, null, 43, null, 40, null,
      38, null, 38, null, 38, null, 42, null, 38, null, 38, null, 45, null, 42, null,
      35, null, 35, null, 35, null, 38, null, 35, null, 38, null, 42, null, 38, null,
    ],
    padChords: [
      [52, 55, 59], // Em
      [48, 52, 55], // C
      [50, 54, 57], // D
      [47, 50, 54], // Bm
    ],
    kick: repeat([1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0], 4),
    snare: repeat([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], 4),
    hat: repeat([2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 1], 4),
    leadWave: 'sawtooth',
    leadCutoffHz: 1800,
    bassCutoffHz: 340,
    gainBalance: { lead: 0.16, arp: 0.08, bass: 0.22, pad: 0.1, drums: 0.17 },
  },

  // ── 3. STAGE 2: Terowongan Bawah Tanah (C Minor, 130 BPM — Cavern Pulse) ──
  stage_2: {
    id: 'stage_2',
    title: 'Subterranean Logic',
    subtitle: 'Stage 2 · Terowongan Bawah Tanah',
    bpm: 130,
    steps: 64,
    lead: [
      60, null, null, 63, 67, null, 65, null, 63, null, 62, null, 60, null, null, null,
      67, null, null, 68, 70, null, 68, null, 67, null, 65, null, 63, null, 62, null,
      60, null, 63, null, 67, null, 72, null, 70, null, 68, null, 67, null, null, null,
      65, null, 63, null, 62, null, 58, null, 60, null, null, null, null, null, null, null,
    ],
    arp: [
      48, 55, 60, 63, 48, 55, 60, 63, 48, 55, 60, 63, 48, 55, 60, 63,
      44, 51, 56, 60, 44, 51, 56, 60, 44, 51, 56, 60, 44, 51, 56, 60,
      46, 53, 58, 62, 46, 53, 58, 62, 46, 53, 58, 62, 46, 53, 58, 62,
      43, 50, 55, 59, 43, 50, 55, 59, 43, 50, 55, 58, 43, 50, 55, 58,
    ],
    bass: [
      36, null, 36, 48, null, 36, 43, null, 36, null, 36, 48, null, 36, 41, null,
      32, null, 32, 44, null, 32, 39, null, 32, null, 32, 44, null, 32, 39, null,
      34, null, 34, 46, null, 34, 41, null, 34, null, 34, 46, null, 34, 41, null,
      31, null, 31, 43, null, 31, 38, null, 31, null, 34, null, 36, null, 31, null,
    ],
    padChords: [
      [48, 51, 55], // Cm
      [44, 48, 51], // Ab
      [46, 50, 53], // Bb
      [43, 47, 50], // G
    ],
    kick: repeat([1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0], 4),
    snare: repeat([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], 4),
    hat: repeat([2, 1, 1, 0, 2, 1, 1, 0, 2, 1, 1, 0, 2, 1, 1, 1], 4),
    leadWave: 'triangle',
    leadCutoffHz: 2100,
    bassCutoffHz: 320,
    gainBalance: { lead: 0.18, arp: 0.09, bass: 0.23, pad: 0.1, drums: 0.18 },
  },

  // ── 4. STAGE 3: Gua Kristal Abyssal (F# Minor, 138 BPM — Cyber Crystal) ──
  stage_3: {
    id: 'stage_3',
    title: 'Abyssal Crystal Pulse',
    subtitle: 'Stage 3 · Gua Kristal Abyssal',
    bpm: 138,
    steps: 64,
    lead: [
      66, null, 69, null, 73, null, 76, null, 74, null, 73, null, 69, null, 66, null,
      69, null, 73, null, 78, null, 76, null, 74, null, null, null, 73, null, null, null,
      78, null, 76, null, 74, null, 73, null, 71, null, 69, null, 68, null, 66, null,
      68, null, 71, null, 73, null, 71, null, 66, null, null, null, null, null, 64, null,
    ],
    arp: [
      54, 61, 66, 69, 73, 69, 66, 61, 54, 61, 66, 69, 73, 69, 66, 61,
      50, 57, 62, 66, 69, 66, 62, 57, 50, 57, 62, 66, 69, 66, 62, 57,
      52, 59, 64, 68, 71, 68, 64, 59, 52, 59, 64, 68, 71, 68, 64, 59,
      49, 56, 61, 65, 68, 65, 61, 56, 49, 56, 61, 65, 68, 65, 61, 56,
    ],
    bass: [
      42, 42, null, 42, 49, null, 42, null, 42, 42, null, 42, 45, null, 42, null,
      38, 38, null, 38, 45, null, 38, null, 38, 38, null, 38, 42, null, 38, null,
      40, 40, null, 40, 47, null, 40, null, 40, 40, null, 40, 44, null, 40, null,
      37, 37, null, 37, 44, null, 37, null, 37, 37, null, 40, 42, null, 37, null,
    ],
    padChords: [
      [54, 57, 61], // F#m
      [50, 54, 57], // D
      [52, 56, 59], // E
      [49, 53, 56], // C#
    ],
    kick: repeat([1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0], 4),
    snare: repeat([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], 4),
    hat: repeat([2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1], 4),
    leadWave: 'sawtooth',
    leadCutoffHz: 2200,
    bassCutoffHz: 360,
    gainBalance: { lead: 0.16, arp: 0.1, bass: 0.22, pad: 0.09, drums: 0.19 },
  },

  // ── 5. ARENA (Survival / Hold The Fort — A Minor, 142 BPM Tactical Rush) ──
  arena: {
    id: 'arena',
    title: 'Vanguard Arena',
    subtitle: 'Mode Latihan · Survival & Hold The Fort',
    bpm: 142,
    steps: 64,
    lead: [
      69, null, 72, null, 76, null, 72, null, 74, null, 72, null, 69, null, 67, null,
      65, null, 69, null, 72, null, 74, null, 76, null, null, null, 72, null, null, null,
      79, null, 76, null, 74, null, 72, null, 74, null, 72, null, 69, null, 67, null,
      64, null, 67, null, 71, null, 76, null, 69, null, null, null, null, null, 67, null,
    ],
    arp: [
      57, 60, 64, 69, 57, 60, 64, 69, 57, 60, 64, 69, 57, 60, 64, 69,
      53, 57, 60, 65, 53, 57, 60, 65, 53, 57, 60, 65, 53, 57, 60, 65,
      55, 59, 62, 67, 55, 59, 62, 67, 55, 59, 62, 67, 55, 59, 62, 67,
      52, 56, 59, 64, 52, 56, 59, 64, 52, 56, 59, 64, 52, 56, 59, 64,
    ],
    bass: [
      45, 45, null, 45, 45, null, 48, null, 45, 45, null, 45, 52, null, 48, null,
      41, 41, null, 41, 41, null, 45, null, 41, 41, null, 41, 48, null, 45, null,
      43, 43, null, 43, 43, null, 47, null, 43, 43, null, 43, 50, null, 47, null,
      40, 40, null, 40, 40, null, 44, null, 40, 40, null, 43, 45, null, 40, null,
    ],
    padChords: [
      [57, 60, 64], // Am
      [53, 57, 60], // F
      [55, 59, 62], // G
      [52, 56, 59], // E
    ],
    kick: repeat([1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0], 4),
    snare: repeat([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], 4),
    hat: repeat([2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1], 4),
    leadWave: 'sawtooth',
    leadCutoffHz: 2100,
    bassCutoffHz: 380,
    gainBalance: { lead: 0.16, arp: 0.08, bass: 0.22, pad: 0.09, drums: 0.2 },
  },

  // ── 6. BOSS BATTLE: Rift Guardian (D Minor, 154 BPM — High-Stakes Clash) ──
  boss: {
    id: 'boss',
    title: 'Wrath of the Rift Guardian',
    subtitle: 'Pertarungan Boss Penjaga Stage',
    bpm: 154,
    steps: 64,
    lead: [
      62, null, 62, 65, 69, null, 68, null, 67, null, 65, null, 64, null, 62, null,
      74, null, 74, 72, 70, null, 69, null, 67, null, 65, null, 69, null, null, null,
      70, null, 70, 69, 67, null, 65, null, 64, null, 67, null, 70, null, 72, null,
      73, null, 73, 74, 76, null, 73, null, 74, null, null, null, 69, null, 62, null,
    ],
    arp: [
      50, 57, 62, 65, 62, 57, 50, 57, 50, 57, 62, 65, 62, 57, 50, 57,
      46, 53, 58, 62, 58, 53, 46, 53, 46, 53, 58, 62, 58, 53, 46, 53,
      43, 50, 55, 58, 55, 50, 43, 50, 43, 50, 55, 58, 55, 50, 43, 50,
      45, 52, 57, 61, 57, 52, 45, 52, 45, 52, 57, 61, 64, 61, 57, 52,
    ],
    bass: [
      38, 38, 50, 38, 38, 38, 45, 38, 38, 38, 50, 38, 41, 38, 40, 38,
      34, 34, 46, 34, 34, 34, 41, 34, 34, 34, 46, 34, 38, 34, 41, 34,
      31, 31, 43, 31, 31, 31, 38, 31, 31, 31, 43, 31, 34, 31, 38, 31,
      33, 33, 45, 33, 33, 33, 40, 33, 33, 33, 45, 33, 37, 33, 40, 33,
    ],
    padChords: [
      [50, 53, 57], // Dm
      [46, 50, 53], // Bb
      [43, 46, 50], // Gm
      [45, 49, 52], // A
    ],
    kick: repeat([1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0], 4),
    snare: repeat([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0], 4),
    hat: repeat([2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 2], 4),
    leadWave: 'sawtooth',
    leadCutoffHz: 2500,
    bassCutoffHz: 420,
    gainBalance: { lead: 0.17, arp: 0.09, bass: 0.24, pad: 0.1, drums: 0.22 },
  },
};

export interface BgmContextState {
  screen: 'platform' | 'app_info' | 'title' | 'study_guide' | 'world_lore' | 'lore' | 'playing';
  modeKey?: PlayableModeKey;
  bossActive?: boolean;
  puzzleOpen?: boolean;
  paused?: boolean;
  inventoryOpen?: boolean;
  stageClear?: boolean;
  gameOver?: boolean;
}

/** Deterministically choose which BGM track should play for the current screen/battle state */
export function resolveBgmTrack(ctx: BgmContextState): BgmTrackId | null {
  if (ctx.screen === 'platform') return null; // Keep catalog hub quiet until entering Riftbound
  if (ctx.screen !== 'playing') return 'lobby';
  if (ctx.bossActive) return 'boss';
  switch (ctx.modeKey) {
    case 'stage_1':
      return 'stage_1';
    case 'stage_2':
    case 'stage_4':
      return 'stage_2';
    case 'stage_3':
    case 'stage_5':
      return 'stage_3';
    case 'survival':
    case 'defense':
      return 'arena';
    default:
      return 'stage_1';
  }
}

/** Smoothly duck BGM volume when reading study guides, answering chest puzzles, or paused */
export function resolveBgmDuckFactor(ctx: BgmContextState): number {
  if (ctx.gameOver || ctx.stageClear) return 0.32;
  if (ctx.puzzleOpen || ctx.paused || ctx.inventoryOpen) return 0.42;
  if (ctx.screen === 'study_guide' || ctx.screen === 'world_lore') return 0.55;
  return 1.0;
}
