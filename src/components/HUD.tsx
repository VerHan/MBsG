// ============================================================
// RIFTBOUND: SLAYER CORPS — Lightweight Essential-Only HUD
// Displays only critical gameplay vitals, chest-to-boss progress,
// and compact action buttons (>90% unobstructed canvas).
// ============================================================

import { memo } from 'react';
import {
  Crosshair,
  Gamepad2,
  Heart,
  Lock,
  Package,
  Pause,
  Shield,
  Sparkles,
  Sword,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import type { HudSnapshot } from '../engine/GameEngine';
import { WEAPONS } from '../data/weapons';

interface HUDProps {
  hud: HudSnapshot;
  toast: string | null;
  areaBanner: { name: string; subtitle: string } | null;
  showTouchControls: boolean;
  bgmEnabled: boolean;
  compactMobile?: boolean;
  onToggleBgm: () => void;
  onToggleTouchControls: () => void;
  onOpenInventory: () => void;
  onPause: () => void;
}

export const HUD = memo(function HUD({
  hud,
  toast,
  areaBanner,
  showTouchControls,
  bgmEnabled,
  compactMobile = false,
  onToggleBgm,
  onToggleTouchControls,
  onOpenInventory,
  onPause,
}: HUDProps) {
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const enPct = Math.max(0, Math.min(100, (hud.energy / Math.max(1, hud.maxEnergy)) * 100));
  const pylonPct =
    hud.pylonMaxHp > 0 ? Math.max(0, Math.min(100, (hud.pylonHp / hud.pylonMaxHp) * 100)) : 0;

  const meleeDef = WEAPONS[hud.meleeWeapon.defId];
  const rangedDef = hud.rangedWeapon ? WEAPONS[hud.rangedWeapon.defId] : null;
  const hideBottomStrip = showTouchControls || compactMobile || hud.introActive;

  return (
    <div
      className={`pointer-events-none absolute inset-0 flex flex-col justify-between select-none ${
        compactMobile ? 'p-1.5 text-[11px]' : 'p-2.5 text-xs'
      }`}
    >
      {/* ── TOP ROW: 3 Lightweight Essential Clusters ── */}
      <div className="flex items-start justify-between gap-1.5 sm:gap-2">
        {/* Top-Left: HP, Energy, Vials/Ammo & Shards */}
        <div
          className={`border border-ancient-stone/80 bg-abyss-950/88 ${
            compactMobile ? 'w-[132px] px-2 py-1' : 'w-48 px-2.5 py-1.5'
          }`}
        >
          {/* HP */}
          <div className="mb-1">
            <div className="mb-0.5 flex justify-between text-[9px] tabular-nums leading-none">
              <span className="flex items-center gap-0.5 font-bold text-slayer-red">
                <Heart className="h-2.5 w-2.5" /> HP
              </span>
              <span className="font-semibold text-slate-100">
                {Math.round(hud.hp)}/{Math.round(hud.maxHp)}
              </span>
            </div>
            <div className="h-1.5 w-full bg-abyss-900">
              <div className="h-full bg-slayer-red" style={{ width: `${hpPct}%` }} />
            </div>
          </div>

          {/* Energy */}
          <div>
            <div className="mb-0.5 flex justify-between text-[9px] tabular-nums leading-none">
              <span className="flex items-center gap-0.5 font-bold text-mana-cyan">
                <Zap className="h-2.5 w-2.5" /> EN
              </span>
              <span className="font-semibold text-slate-200">
                {Math.round(hud.energy)}/{Math.round(hud.maxEnergy)}
              </span>
            </div>
            <div className="h-1.5 w-full bg-abyss-900">
              <div className="h-full bg-mana-cyan" style={{ width: `${enPct}%` }} />
            </div>
          </div>

          {/* Compact Resource Row */}
          <div className="mt-1 flex items-center justify-between gap-1.5 text-[9px] tabular-nums">
            <span data-testid="hud-vial-count" className="font-semibold text-loot-green">
              {hideBottomStrip ? 'Vial' : '[Q] Vial'} {hud.nanoVials}/{hud.maxNanoVials}
            </span>
            <span className="font-semibold text-loot-gold">{hud.shards}◈</span>
          </div>

          {!hideBottomStrip && (
            <div className="mt-0.5 flex items-center justify-between text-[9px] text-slate-300 tabular-nums">
              <span>
                {hud.isMeleeMode ? '[R] EN' : '[R] Ammo'} {hud.ammoPacks}/{hud.maxAmmoPacks}
              </span>
              {(hud.adrenaline >= 100 || hud.adrenalineActive) && (
                <span className="font-bold text-slayer-orange">
                  {hud.adrenalineActive ? 'ADR ON' : '[F] ADR!'}
                </span>
              )}
            </div>
          )}

          {hud.manaShieldTimer > 0 && (
            <div className="mt-0.5 text-[9px] font-bold text-mana-cyan tabular-nums">
              SHIELD {hud.manaShieldTimer.toFixed(1)}s
            </div>
          )}
        </div>

        {/* Top-Center: Stage, Chest-to-Boss Unlock Progress, & Boss HP */}
        <div
          className={`flex min-w-0 flex-1 flex-col items-center gap-1 ${
            compactMobile ? 'max-w-[156px]' : 'max-w-[260px]'
          }`}
        >
          <div className="w-full border border-ancient-stone/80 bg-abyss-950/88 px-2 py-1 text-center">
            <div className="flex items-center justify-between gap-1 text-[9px] font-bold tabular-nums">
              <span className="text-loot-gold">STG {hud.stageNumber}</span>
              {hud.mode === 'traverse' && (
                <span
                  data-testid="hud-chest-progress"
                  className={`flex items-center gap-1 truncate ${
                    hud.bossSealActive ? 'text-amber-300' : 'text-loot-green'
                  }`}
                >
                  {hud.bossSealActive && <Lock className="h-2.5 w-2.5 shrink-0" />}
                  CHEST {hud.chestsOpened}/{hud.chestsRequiredForBoss}
                  {!compactMobile && (
                    <span>· {hud.bossSealActive ? 'Boss Terkunci' : 'Boss Siap'}</span>
                  )}
                </span>
              )}
              {hud.mode === 'survival' && (
                <span
                  className={`font-pixel text-[10px] ${
                    hud.timer <= 15 ? 'text-slayer-red' : 'text-loot-gold'
                  }`}
                >
                  {Math.ceil(hud.timer)}s
                </span>
              )}
              {hud.mode === 'defense' && (
                <span className="text-mana-cyan">
                  W{hud.currentWave}/{hud.totalWaves} · {hud.enemiesRemaining} Musuh
                </span>
              )}
            </div>

            {hud.mode === 'defense' && (
              <div className="mt-1">
                <div className="mb-0.5 flex justify-between text-[8px] font-bold text-mana-cyan tabular-nums">
                  <span className="flex items-center gap-0.5">
                    <Shield className="h-2.5 w-2.5" /> PYLON
                  </span>
                  <span>
                    {hud.pylonHp}/{hud.pylonMaxHp}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-abyss-900">
                  <div
                    className={`h-full ${pylonPct < 30 ? 'bg-slayer-red' : 'bg-mana-cyan'}`}
                    style={{ width: `${pylonPct}%` }}
                  />
                </div>
              </div>
            )}

            {hud.mode === 'traverse' && (
              <div className="mt-1 w-full">
                {hud.minimap ? (
                  <div className="relative h-2 w-full overflow-hidden bg-abyss-900">
                    <div
                      className="absolute inset-y-0 left-0 bg-mana-cyan/25"
                      style={{ width: `${hud.progressPct}%` }}
                    />
                    {hud.minimap.markers.map((m, idx) => {
                      const leftPct = Math.max(
                        1,
                        Math.min(99, (m.x / Math.max(1, hud.minimap!.worldWidth)) * 100)
                      );
                      const cls =
                        m.kind === 'boss'
                          ? 'h-1.5 w-1.5 bg-slayer-red rotate-45'
                          : m.kind === 'exit'
                            ? 'h-2 w-1 bg-loot-gold'
                            : m.kind === 'chest_open'
                              ? 'h-1 w-1 bg-loot-green/50'
                              : m.kind === 'chest'
                                ? 'h-1.5 w-1 bg-loot-gold'
                                : 'h-1 w-1 bg-mana-purple';
                      return (
                        <span
                          key={idx}
                          className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 ${cls}`}
                          style={{ left: `${leftPct}%` }}
                        />
                      );
                    })}
                    <span
                      className="absolute top-1/2 h-2 w-1 -translate-x-1/2 -translate-y-1/2 bg-white"
                      style={{
                        left: `${Math.max(
                          1,
                          Math.min(
                            99,
                            (hud.minimap.playerX / Math.max(1, hud.minimap.worldWidth)) * 100
                          )
                        )}%`,
                      }}
                    />
                  </div>
                ) : (
                  <div className="h-1.5 w-full bg-abyss-900">
                    <div className="h-full bg-loot-gold" style={{ width: `${hud.progressPct}%` }} />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Boss HP Bar (only while Boss is active) */}
          {hud.boss && (
            <div
              data-testid="hud-boss-bar"
              className="w-[210px] sm:w-72 border border-slayer-red/85 bg-abyss-950/92 px-2.5 py-1"
            >
              <div className="mb-0.5 flex items-center justify-between gap-1 text-[9px] font-bold tabular-nums">
                <span className="truncate text-slayer-red uppercase">
                  {hud.boss.name}
                  {hud.boss.stunned ? ' [STUN]' : hud.boss.isBlocking ? ' [GUARD]' : ''}
                </span>
                <span className="shrink-0 text-slate-200">
                  {hud.boss.hp}/{hud.boss.maxHp}
                </span>
              </div>
              <div className="h-1.5 w-full bg-abyss-900">
                <div
                  className="h-full bg-slayer-red"
                  style={{ width: `${Math.max(0, (hud.boss.hp / Math.max(1, hud.boss.maxHp)) * 100)}%` }}
                />
              </div>
              {hud.boss.armorMaxHp > 0 && hud.boss.armorHp > 0 && (
                <div className="mt-0.5 h-1 w-full bg-abyss-900">
                  <div
                    className="h-full bg-amber-400"
                    style={{
                      width: `${Math.max(0, (hud.boss.armorHp / Math.max(1, hud.boss.armorMaxHp)) * 100)}%`,
                    }}
                  />
                </div>
              )}
              {hud.boss.shieldActive && (
                <div className="mt-0.5 h-1 w-full bg-abyss-900">
                  <div
                    className="h-full bg-mana-cyan"
                    style={{
                      width: `${Math.max(0, (hud.boss.shieldHp / Math.max(1, hud.boss.shieldMaxHp)) * 100)}%`,
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {areaBanner && (
            <div className="border-y border-mana-cyan/80 bg-abyss-950/88 px-3 py-0.5 text-center">
              <div className="font-pixel text-[9px] text-mana-cyan">{areaBanner.name}</div>
            </div>
          )}

          {toast && (
            <div className="max-w-[240px] sm:max-w-sm border border-loot-gold/70 bg-abyss-950/92 px-2.5 py-0.5 text-center text-[10px] font-semibold text-loot-gold">
              {toast}
            </div>
          )}
        </div>

        {/* Top-Right: Compact Essential Controls */}
        <div className="pointer-events-auto flex items-center gap-1 font-mono touch-manipulation">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Buka Gear dan Senjata"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenInventory();
            }}
            className={`touch-manipulation relative flex items-center justify-center gap-1 border bg-abyss-950/90 text-[10px] font-bold hover:border-loot-gold active:scale-95 ${
              hud.upgradeCores > 0
                ? 'border-loot-green text-loot-green'
                : 'border-ancient-stone text-loot-gold'
            } ${compactMobile ? 'h-9 w-9' : 'h-9 px-2.5'}`}
          >
            <Package className="h-4 w-4" />
            {!compactMobile && <span>GEAR</span>}
            {hud.upgradeCores > 0 && (
              <span className="text-[9px] font-bold text-loot-green tabular-nums">
                +{hud.upgradeCores}
              </span>
            )}
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label={showTouchControls ? 'Sembunyikan Kontrol Sentuh' : 'Tampilkan Kontrol Sentuh'}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleTouchControls();
            }}
            className={`touch-manipulation flex items-center justify-center border active:scale-95 h-9 w-9 ${
              showTouchControls
                ? 'border-mana-cyan bg-mana-cyan/20 text-mana-cyan'
                : 'border-ancient-stone bg-abyss-950/90 text-slate-400 hover:text-white'
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-bgm-toggle"
            aria-label={bgmEnabled ? 'Matikan Musik Latar' : 'Nyalakan Musik Latar'}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleBgm();
            }}
            className={`touch-manipulation flex items-center justify-center border active:scale-95 h-9 w-9 ${
              bgmEnabled
                ? 'border-loot-green/80 bg-loot-green/15 text-loot-green'
                : 'border-ancient-stone bg-abyss-950/90 text-slate-500 hover:text-white'
            }`}
          >
            {bgmEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Jeda Permainan"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            className="touch-manipulation flex h-9 w-9 items-center justify-center border border-ancient-stone bg-abyss-950/90 text-slate-200 hover:border-mana-cyan active:scale-95"
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ── BOTTOM ROW: Minimal Active Gear & Interact Prompt (Desktop Only) ── */}
      {!hideBottomStrip && (
        <div className="flex items-end justify-between gap-2">
          <div className="flex items-center gap-2 border border-ancient-stone/75 bg-abyss-950/88 px-2.5 py-1 text-[10px] text-slate-200">
            <span className="flex items-center gap-1 font-semibold text-white">
              <Sword className="h-3 w-3 text-slayer-orange" />
              {meleeDef?.name} <span className="text-slate-400">Lv.{hud.meleeWeapon.level ?? 1}</span>
            </span>
            <span className="text-slate-600">·</span>
            {hud.rangedWeapon && rangedDef ? (
              <span className="flex items-center gap-1 font-semibold text-mana-cyan">
                <Crosshair className="h-3 w-3" />
                {rangedDef.name} <span className="text-slate-400">Lv.{hud.rangedWeapon.level ?? 1}</span>
              </span>
            ) : (
              <span className="font-semibold text-slayer-orange">
                {hud.rightSkillKind !== 'none' ? hud.rightSkillLabel : 'Melee Murni'}
              </span>
            )}
          </div>

          {hud.interactPrompt && (
            <div className="flex items-center gap-1.5 border border-loot-gold bg-abyss-950/95 px-3.5 py-1 text-xs font-bold text-loot-gold">
              <Sparkles className="h-3.5 w-3.5" />
              {hud.interactPrompt}
            </div>
          )}
        </div>
      )}
    </div>
  );
});
