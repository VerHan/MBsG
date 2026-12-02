// ============================================================
// RIFTBOUND: SLAYER CORPS — Procedural Web Audio BGM Synthesizer
// Zero external MP3/OGG dependencies: plays warm multi-layered
// dark-fantasy synth soundtracks with 16th-note lookahead scheduling,
// smooth ducking, autoplay-gesture unlock, and localStorage prefs.
// ============================================================

import { BGM_TRACKS, midiToFreq, type BgmTrackDef, type BgmTrackId } from './bgmTracks';

const BGM_PREFS_KEY = 'riftbound_bgm_prefs_v1';

export interface BgmSnapshot {
  enabled: boolean;
  volume: number;
  trackId: BgmTrackId | null;
  trackTitle: string;
  isPlaying: boolean;
}

type Listener = (snap: BgmSnapshot) => void;

class BgmPlayer {
  private _ctx: AudioContext | null = null;
  private _masterGain: GainNode | null = null;
  private _noiseBuffer: AudioBuffer | null = null;

  private _enabled = true;
  private _volume = 0.45;
  private _duckFactor = 1.0;

  private _trackId: BgmTrackId | null = null;
  private _stepIndex = 0;
  private _nextNoteTime = 0;
  private _schedulerTimer: number | null = null;
  private _unlocked = false;
  private _gestureBound = false;
  private _listeners = new Set<Listener>();

  constructor() {
    this._loadPrefs();
    this._bindUnlockGesture();
  }

  private _loadPrefs() {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(BGM_PREFS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { enabled?: unknown; volume?: unknown };
      if (typeof parsed.enabled === 'boolean') this._enabled = parsed.enabled;
      if (typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)) {
        this._volume = Math.max(0, Math.min(1, parsed.volume));
      }
    } catch {
      // ignore malformed prefs
    }
  }

  private _savePrefs() {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        BGM_PREFS_KEY,
        JSON.stringify({ enabled: this._enabled, volume: this._volume })
      );
    } catch {
      // ignore storage quota errors
    }
  }

  private _bindUnlockGesture() {
    if (typeof window === 'undefined' || this._gestureBound) return;
    this._gestureBound = true;
    const unlock = () => {
      this._unlocked = true;
      if (this._enabled && this._trackId) {
        this._ensureContextAndStart();
      }
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      window.removeEventListener('touchstart', unlock, true);
    };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
    window.addEventListener('touchstart', unlock, true);
  }

  private _ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this._ctx) {
      this._ctx = new AudioCtx();
      this._masterGain = this._ctx.createGain();
      this._masterGain.gain.setValueAtTime(0.0001, this._ctx.currentTime);
      this._masterGain.connect(this._ctx.destination);
      this._noiseBuffer = this._createNoiseBuffer(this._ctx);
    }
    if (this._ctx.state === 'suspended') {
      void this._ctx.resume().catch(() => {
        // autoplay policy will resume on next user gesture
      });
    }
    return this._ctx;
  }

  private _createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private _updateMasterGain(rampSeconds = 0.25) {
    if (!this._ctx || !this._masterGain) return;
    const now = this._ctx.currentTime;
    const target = this._enabled && this._trackId ? Math.max(0.0001, this._volume * this._duckFactor * 0.65) : 0.0001;
    this._masterGain.gain.cancelScheduledValues(now);
    this._masterGain.gain.setValueAtTime(Math.max(0.0001, this._masterGain.gain.value), now);
    this._masterGain.gain.exponentialRampToValueAtTime(target, now + rampSeconds);
  }

  private _ensureContextAndStart() {
    if (!this._enabled || !this._trackId) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    this._updateMasterGain(0.5);
    if (this._schedulerTimer === null) {
      this._nextNoteTime = ctx.currentTime + 0.06;
      this._schedulerTimer = window.setInterval(() => this._schedulerTick(), 30);
    }
    this._emit();
  }

  private _stopScheduler() {
    if (this._schedulerTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this._schedulerTimer);
      this._schedulerTimer = null;
    }
  }

  private _schedulerTick() {
    if (!this._ctx || !this._enabled || !this._trackId) return;
    if (this._ctx.state !== 'running') return;
    const track = BGM_TRACKS[this._trackId];
    if (!track) return;

    const secondsPer16th = 60 / track.bpm / 4;
    const lookahead = 0.14;

    // Catch up cleanly if browser tab was backgrounded
    if (this._nextNoteTime < this._ctx.currentTime - 0.5) {
      this._nextNoteTime = this._ctx.currentTime + 0.05;
    }

    while (this._nextNoteTime < this._ctx.currentTime + lookahead) {
      this._scheduleStep(track, this._stepIndex, this._nextNoteTime, secondsPer16th);
      this._nextNoteTime += secondsPer16th;
      this._stepIndex = (this._stepIndex + 1) % track.steps;
    }
  }

  private _scheduleStep(track: BgmTrackDef, step: number, time: number, stepDur: number) {
    if (!this._ctx || !this._masterGain) return;
    const ctx = this._ctx;
    const out = this._masterGain;
    const bal = track.gainBalance;

    // 1. Ambient Pad Chord on bar downbeats (every 16 steps)
    if (step % 16 === 0 && bal.pad > 0) {
      const chordIdx = Math.floor(step / 16) % track.padChords.length;
      const chord = track.padChords[chordIdx];
      const padDur = stepDur * 15.5;
      for (const midi of chord) {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(midiToFreq(midi), time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(820, time);

        const peak = bal.pad / chord.length;
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(peak, time + 0.18);
        gain.gain.setValueAtTime(peak * 0.85, time + padDur * 0.65);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + padDur);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(time);
        osc.stop(time + padDur + 0.03);
      }
    }

    // 2. Lead Melody
    const leadNote = track.lead[step];
    if (leadNote !== null && bal.lead > 0) {
      const dur = stepDur * 1.85;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = track.leadWave;
      osc.frequency.setValueAtTime(midiToFreq(leadNote), time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(track.leadCutoffHz, time);
      filter.frequency.exponentialRampToValueAtTime(Math.max(450, track.leadCutoffHz * 0.48), time + dur);
      filter.Q.setValueAtTime(1.2, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(bal.lead, time + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    }

    // 3. Arpeggio Pluck
    const arpNote = track.arp[step];
    if (arpNote !== null && bal.arp > 0) {
      const dur = stepDur * 0.92;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(arpNote), time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(bal.arp, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(gain);
      gain.connect(out);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    }

    // 4. Warm Filtered Synth Bass
    const bassNote = track.bass[step];
    if (bassNote !== null && bal.bass > 0) {
      const dur = stepDur * 1.45;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(midiToFreq(bassNote), time);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(track.bassCutoffHz, time);
      filter.Q.setValueAtTime(2.0, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(bal.bass, time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    }

    // 5. Percussion (Kick, Snare, Hi-Hat)
    if (bal.drums > 0) {
      if (track.kick[step]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(132, time);
        osc.frequency.exponentialRampToValueAtTime(40, time + 0.11);
        gain.gain.setValueAtTime(bal.drums * 1.35, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);
        osc.connect(gain);
        gain.connect(out);
        osc.start(time);
        osc.stop(time + 0.14);
      }

      if (track.snare[step] && this._noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this._noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1650, time);
        filter.Q.setValueAtTime(0.9, time);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(bal.drums * 0.72, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        src.start(time);
        src.stop(time + 0.12);
      }

      const hatLevel = track.hat[step];
      if (hatLevel && this._noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this._noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(6800, time);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(bal.drums * (hatLevel >= 2 ? 0.34 : 0.18), time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        src.start(time);
        src.stop(time + 0.05);
      }
    }
  }

  /** Set desired track (null stops music cleanly) */
  setTrack(trackId: BgmTrackId | null) {
    if (this._trackId === trackId) {
      if (this._enabled && trackId && this._unlocked) {
        this._ensureContextAndStart();
      }
      return;
    }
    this._trackId = trackId;
    this._stepIndex = 0;

    if (!trackId) {
      this._updateMasterGain(0.25);
      this._stopScheduler();
      this._emit();
      return;
    }

    if (this._enabled && this._unlocked) {
      this._ensureContextAndStart();
    } else {
      this._emit();
    }
  }

  /** Adjust ducking multiplier (e.g. 0.42 while solving puzzles or paused) */
  setDuckFactor(factor: number) {
    const clamped = Math.max(0.15, Math.min(1, factor));
    if (Math.abs(clamped - this._duckFactor) < 0.01) return;
    this._duckFactor = clamped;
    this._updateMasterGain(0.3);
  }

  toggleEnabled(): boolean {
    this._unlocked = true;
    this._enabled = !this._enabled;
    this._savePrefs();
    if (this._enabled) {
      if (this._trackId) {
        this._ensureContextAndStart();
      }
    } else {
      this._updateMasterGain(0.15);
      this._stopScheduler();
    }
    this._emit();
    return this._enabled;
  }

  setVolume(volume: number) {
    this._unlocked = true;
    this._volume = Math.max(0, Math.min(1, volume));
    if (this._volume > 0 && !this._enabled) {
      this._enabled = true;
      if (this._trackId) this._ensureContextAndStart();
    }
    this._savePrefs();
    this._updateMasterGain(0.12);
    this._emit();
  }

  getSnapshot(): BgmSnapshot {
    const def = this._trackId ? BGM_TRACKS[this._trackId] : null;
    return {
      enabled: this._enabled,
      volume: this._volume,
      trackId: this._trackId,
      trackTitle: def ? def.title : 'Tidak Aktif',
      isPlaying: Boolean(this._enabled && this._trackId && this._schedulerTimer !== null),
    };
  }

  subscribe(listener: Listener): () => void {
    this._listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this._listeners.delete(listener);
    };
  }

  private _emit() {
    const snap = this.getSnapshot();
    for (const l of this._listeners) {
      l(snap);
    }
  }
}

export const bgmPlayer = new BgmPlayer();
