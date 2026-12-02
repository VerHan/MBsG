// ============================================================
// RIFTBOUND: SLAYER CORPS — Pause Menu & Controls Guide
// Enforces sequential Stage 1 -> 2 -> 3 locks inside Pause too.
// ============================================================

import {
  CheckCircle2,
  Compass,
  Home,
  Lock,
  Music,
  Play,
  RotateCcw,
  Shield,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { StageKey } from '../types';
import type { PlayableModeKey } from '../engine/LevelBuilder';

interface PauseMenuProps {
  currentMode: PlayableModeKey;
  completedStages: StageKey[];
  bgmEnabled: boolean;
  bgmVolume: number;
  bgmTrackTitle: string;
  onToggleBgm: () => void;
  onBgmVolumeChange: (v: number) => void;
  onResume: () => void;
  onRestart: () => void;
  onSwitchMode: (mode: PlayableModeKey) => void;
  onExitToTitle: () => void;
}

const MODE_OPTIONS: Array<{
  key: PlayableModeKey;
  label: string;
  icon: 'stage' | 'survival' | 'defense';
}> = [
  { key: 'stage_1', label: 'Stage 1 (Komp. 1)', icon: 'stage' },
  { key: 'stage_2', label: 'Stage 2 (Komp. 2)', icon: 'stage' },
  { key: 'stage_3', label: 'Stage 3 (Logika)', icon: 'stage' },
  { key: 'stage_4', label: 'Stage 4 (AI)', icon: 'stage' },
  { key: 'stage_5', label: 'Stage 5 (Cyber)', icon: 'stage' },
  { key: 'survival', label: 'Survival 45s', icon: 'survival' },
  { key: 'defense', label: 'Hold The Fort', icon: 'defense' },
];

function canOpenMode(key: PlayableModeKey, completedStages: StageKey[]): boolean {
  if (key === 'stage_2') return completedStages.includes('stage_1');
  if (key === 'stage_3') {
    return completedStages.includes('stage_1') && completedStages.includes('stage_2');
  }
  if (key === 'stage_4') {
    return (
      completedStages.includes('stage_1') &&
      completedStages.includes('stage_2') &&
      completedStages.includes('stage_3')
    );
  }
  if (key === 'stage_5') {
    return (
      completedStages.includes('stage_1') &&
      completedStages.includes('stage_2') &&
      completedStages.includes('stage_3') &&
      completedStages.includes('stage_4')
    );
  }
  return true;
}

export function PauseMenu({
  currentMode,
  completedStages,
  bgmEnabled,
  bgmVolume,
  bgmTrackTitle,
  onToggleBgm,
  onBgmVolumeChange,
  onResume,
  onRestart,
  onSwitchMode,
  onExitToTitle,
}: PauseMenuProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-abyss-950/85 p-3 sm:p-4">
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto border-2 border-ancient-stone bg-abyss-900 p-4 sm:p-6 shadow-2xl">
        <h2 className="mb-4 font-pixel text-sm sm:text-base text-mana-cyan">GAME PAUSED</h2>

        <div className="mb-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={onResume}
            className="min-h-[44px] flex items-center justify-center gap-2 border border-loot-green bg-loot-green/15 px-3 py-2 text-xs font-bold text-loot-green hover:bg-loot-green/25"
          >
            <Play className="h-4 w-4" /> Lanjutkan [ESC]
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="min-h-[44px] flex items-center justify-center gap-2 border border-slayer-orange bg-slayer-orange/15 px-3 py-2 text-xs font-bold text-slayer-orange hover:bg-slayer-orange/25"
          >
            <RotateCcw className="h-4 w-4" /> Ulangi Stage/Mode Ini
          </button>
        </div>

        {/* Background Music Controls */}
        <div
          data-testid="pause-bgm-controls"
          className="mb-3 border border-ancient-stone bg-abyss-950/85 p-3 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Music className="h-4 w-4 shrink-0 text-mana-cyan" />
              <div>
                <div className="text-[11px] font-bold text-white">Musik Latar (BGM)</div>
                <div className="text-[10px] text-slate-400">Lagu aktif: {bgmTrackTitle}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleBgm}
              className={`inline-flex min-h-[36px] items-center gap-1.5 border px-3 py-1 text-[11px] font-bold transition whitespace-nowrap ${
                bgmEnabled
                  ? 'border-loot-green bg-loot-green/15 text-loot-green hover:bg-loot-green/25'
                  : 'border-slate-600 bg-abyss-900 text-slate-400 hover:text-white'
              }`}
            >
              {bgmEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5" /> Aktif
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" /> Mati
                </>
              )}
            </button>
          </div>
          <div className="mt-2.5 flex items-center gap-3">
            <label htmlFor="pause-bgm-volume" className="text-[10px] font-semibold text-slate-400 whitespace-nowrap">
              Volume
            </label>
            <input
              id="pause-bgm-volume"
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(bgmVolume * 100)}
              onChange={(e) => onBgmVolumeChange(Number(e.target.value) / 100)}
              aria-label="Volume Musik Latar"
              className="h-2 flex-1 cursor-pointer accent-[#00F0FF]"
            />
            <span className="w-9 text-right font-mono text-[11px] font-bold text-mana-cyan tabular-nums">
              {Math.round(bgmVolume * 100)}%
            </span>
          </div>
        </div>

        <div
          data-testid="pause-study-locked-notice"
          className="mb-4 flex items-start gap-2.5 border border-amber-500/40 bg-abyss-950/90 px-3 py-2.5 text-[11px] leading-relaxed text-amber-200/95"
        >
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span>
            <strong className="text-amber-300">Materi terkunci saat bermain:</strong> Panduan materi
            dan simulasi hanya dapat dibuka dari Lobi sebelum memulai stage agar kamu menjawab
            soal chest berdasarkan pemahaman sendiri.
          </span>
        </div>

        <div className="mb-4 border border-ancient-stone bg-abyss-950/80 p-3">
          <div className="mb-2 text-[10px] font-bold tracking-wider text-slate-400">
            PILIH STAGE (HARUS BERURUTAN) / MODE LATIHAN
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-3">
            {MODE_OPTIONS.map((opt) => {
              const unlocked = canOpenMode(opt.key, completedStages);
              const cleared =
                (opt.key === 'stage_1' ||
                  opt.key === 'stage_2' ||
                  opt.key === 'stage_3' ||
                  opt.key === 'stage_4' ||
                  opt.key === 'stage_5') &&
                completedStages.includes(opt.key);

              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={!unlocked}
                  title={!unlocked ? 'Selesaikan & Save stage sebelumnya dulu' : opt.label}
                  onClick={() => unlocked && onSwitchMode(opt.key)}
                  className={`min-h-[44px] flex items-center justify-center gap-1.5 border p-2 ${
                    !unlocked
                      ? 'cursor-not-allowed border-ancient-stone/40 text-slate-600'
                      : currentMode === opt.key
                        ? 'border-loot-gold bg-loot-gold/15 text-loot-gold font-bold'
                        : 'border-ancient-stone text-slate-300 hover:border-mana-cyan'
                  }`}
                >
                  {!unlocked ? (
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                  ) : cleared ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-loot-green" />
                  ) : opt.icon === 'survival' ? (
                    <Timer className="h-3.5 w-3.5 shrink-0" />
                  ) : opt.icon === 'defense' ? (
                    <Shield className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Compass className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-4 border border-ancient-stone bg-abyss-950/80 p-3 text-[11px]">
          <div className="mb-2 font-bold text-slate-300">KONTROL MOBILE &amp; DESKTOP</div>
          <div className="grid grid-cols-1 gap-x-4 gap-y-1 text-slate-400 sm:grid-cols-2">
            <div><span className="text-white">Analog ◄ ► / A-D</span> : Gerak Kiri &amp; Kanan</div>
            <div><span className="text-white">Analog ▼ / S</span> : Turun Platform</div>
            <div><span className="text-white">Analog ▲ ↖ ↗ / JUMP</span> : Jump Lurus, Jump Maju &amp; Double Flip</div>
            <div><span className="text-white">DASH / Shift</span> : Dash (i-frame)</div>
            <div><span className="text-white">Tap ATK / J</span> : 3-Hit Combo &amp; Air Spin</div>
            <div><span className="text-white">Hold ATK / J</span> : Block &amp; Air Slam</div>
            <div><span className="text-white">THRUST / K</span> : Long Thrust / Ground Slam / Dual X / Gun</div>
            <div><span className="text-white">VIAL / RELOAD</span> : Nano Vial Heal &amp; Isi Energi</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onExitToTitle}
          className="min-h-[44px] flex w-full items-center justify-center gap-2 border border-ancient-stone py-2 text-xs text-slate-300 hover:border-slayer-red hover:text-slayer-red"
        >
          <Home className="h-4 w-4" /> Kembali ke Menu Utama
        </button>
      </div>
    </div>
  );
}
