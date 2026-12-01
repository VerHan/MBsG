// ============================================================
// RIFTBOUND: SLAYER CORPS — Mobile Legends–Style Touch Controls
// Large ergonomic virtual analog joystick on the left + MLBB
// quarter-circle thumb-arc combat cluster on the right:
//   - Huge bottom-right ATK anchor (98px)
//   - 3 large circular skill buttons fanned in a clean 90° arc:
//       JUMP (68px) · THRUST/SKILL/GUN (70px) · DASH (68px)
//   - Spacious 54px Battle-Spell circles (VIAL, RELOAD, BURST, AKSI)
// Zero cramped mis-clicks in both Portrait Deck & Landscape Overlay.
// ============================================================

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Heart,
  RotateCw,
  Sparkles,
  Sword,
  Wind,
  Zap,
} from 'lucide-react';
import type { InputAction } from '../engine/InputManager';
import type { RightClickSkillKind } from '../engine/combatRules';
import { computeAnalogStickVector, type AnalogStickSample } from '../engine/locomotion';

export interface TouchControlsProps {
  onAction: (action: InputAction, down: boolean, sourceId?: string) => void;
  onAnalogChange: (x: number, y: number, dropDown: boolean) => void;
  layoutMode: 'overlay' | 'deck';
  hasInteractPrompt: boolean;
  interactLabel?: string | null;
  canAdrenaline: boolean;
  canRanged: boolean;
  rightSkillKind: RightClickSkillKind;
  rightSkillLabel: string;
  rightSkillCost: number;
  energy: number;
  nanoVials: number;
  ammoPacks: number;
  isMeleeMode: boolean;
  meleeWeaponName: string;
  rangedWeaponName?: string | null;
  styleRank?: string;
  adrenaline?: number;
  adrenalineActive?: boolean;
  canAirSlam?: boolean;
}

interface TouchBtnProps {
  action?: InputAction;
  sourceId?: string;
  onAction?: (action: InputAction, down: boolean, sourceId?: string) => void;
  onCustomDown?: () => void;
  onCustomUp?: () => void;
  ariaLabel: string;
  testId?: string;
  className?: string;
  children: React.ReactNode;
}

function TouchBtn({
  action,
  sourceId,
  onAction,
  onCustomDown,
  onCustomUp,
  ariaLabel,
  testId,
  className = '',
  children,
}: TouchBtnProps) {
  const [pressed, setPressed] = useState(false);

  const handleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer events without active pointer id
    }
    setPressed(true);
    if (onCustomDown) onCustomDown();
    else if (action && onAction) onAction(action, true, sourceId);
  };

  const handleUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setPressed(false);
    if (onCustomUp) onCustomUp();
    else if (action && onAction) onAction(action, false, sourceId);
  };

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={ariaLabel}
      data-testid={testId}
      onPointerDown={handleDown}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      onLostPointerCapture={() => {
        if (pressed) {
          setPressed(false);
          if (onCustomUp) onCustomUp();
          else if (action && onAction) onAction(action, false, sourceId);
        }
      }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onContextMenu={(e) => e.preventDefault()}
      className={`touch-none select-none flex items-center justify-center border-2 transition-transform duration-75 ${
        pressed ? 'scale-90 brightness-125' : ''
      } ${className}`}
    >
      {children}
    </button>
  );
}

const NEUTRAL_STICK: AnalogStickSample = {
  x: 0,
  y: 0,
  knobX: 0,
  knobY: 0,
  magnitude: 0,
  direction: 'neutral',
  zone: 'neutral',
  jump: false,
  dropDown: false,
  active: false,
};

function VirtualAnalogStick({
  onAction,
  onAnalogChange,
  size = 152,
  showLabel = true,
}: {
  onAction: (action: InputAction, down: boolean, sourceId?: string) => void;
  onAnalogChange: (x: number, y: number, dropDown: boolean) => void;
  size?: number;
  showLabel?: boolean;
}) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const centerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const prevJumpRef = useRef<boolean>(false);
  const [stick, setStick] = useState<AnalogStickSample>(NEUTRAL_STICK);

  const maxRadius = Math.round(size * 0.36);

  const applySample = useCallback(
    (sample: AnalogStickSample) => {
      setStick(sample);
      onAnalogChange(sample.x, sample.y, sample.dropDown);
      if (sample.jump !== prevJumpRef.current) {
        prevJumpRef.current = sample.jump;
        onAction('jump', sample.jump, 'analog');
      }
    },
    [onAction, onAnalogChange]
  );

  const releaseStick = useCallback(() => {
    pointerIdRef.current = null;
    applySample(NEUTRAL_STICK);
  }, [applySample]);

  useEffect(() => {
    return () => {
      onAnalogChange(0, 0, false);
      if (prevJumpRef.current) {
        prevJumpRef.current = false;
        onAction('jump', false, 'analog');
      }
    };
  }, [onAction, onAnalogChange]);

  const updateFromClientPos = useCallback(
    (clientX: number, clientY: number) => {
      const dx = clientX - centerRef.current.x;
      const dy = clientY - centerRef.current.y;
      const sample = computeAnalogStickVector(dx, dy, maxRadius, 0.16);
      applySample(sample);
    },
    [maxRadius, applySample]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== null) return;
    e.preventDefault();
    e.stopPropagation();
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    centerRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    pointerIdRef.current = e.pointerId;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events
    }
    updateFromClientPos(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updateFromClientPos(e.clientX, e.clientY);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    releaseStick();
  };

  const isJumpUp = stick.zone === 'jump_up';
  const isJumpLeft = stick.zone === 'jump_left';
  const isJumpRight = stick.zone === 'jump_right';
  const isAnyJump = stick.jump;
  const isLeft = stick.zone === 'left' || isJumpLeft;
  const isRight = stick.zone === 'right' || isJumpRight;
  const isDown = stick.zone === 'down';

  const zoneLabel = isJumpUp
    ? '▲ JUMP LURUS'
    : isJumpRight
      ? '↗ JUMP KANAN'
      : isJumpLeft
        ? '↖ JUMP KIRI'
        : stick.zone === 'left'
          ? '◄ KIRI'
          : stick.zone === 'right'
            ? 'KANAN ►'
            : isDown
              ? '▼ TURUN'
              : 'ANALOG GERAK';

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        ref={baseRef}
        role="slider"
        aria-label="Analog 6-Fungsi Gerak dan Jump"
        aria-valuemin={-100}
        aria-valuemax={100}
        aria-valuenow={Math.round(stick.x * 100)}
        data-testid="mobile-analog-stick"
        data-direction={stick.direction}
        data-zone={stick.zone}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={releaseStick}
        onContextMenu={(e) => e.preventDefault()}
        style={{ width: size, height: size }}
        className={`relative touch-none select-none rounded-full border-[3px] bg-abyss-950/75 shadow-[inset_0_0_28px_rgba(0,0,0,0.85)] transition-colors ${
          isAnyJump
            ? 'border-loot-gold/90'
            : stick.active
              ? 'border-mana-cyan/90'
              : 'border-slate-500/70'
        }`}
      >
        {/* MLBB-style Outer Track & Upper Jump Arc Guide */}
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <path
            d="M 10.6 32.5 A 43 43 0 0 1 89.4 32.5"
            fill="none"
            stroke={isAnyJump ? 'rgba(250, 204, 21, 0.78)' : 'rgba(250, 204, 21, 0.28)'}
            strokeWidth={isAnyJump ? '4.5' : '2.5'}
            strokeLinecap="round"
          />
          <circle
            cx="50"
            cy="50"
            r="35"
            fill="none"
            stroke="rgba(148, 163, 184, 0.3)"
            strokeWidth="1.2"
          />
        </svg>

        {isLeft && !isAnyJump && (
          <div className="pointer-events-none absolute inset-0 rounded-full border-l-4 border-l-mana-cyan" />
        )}
        {isRight && !isAnyJump && (
          <div className="pointer-events-none absolute inset-0 rounded-full border-r-4 border-r-mana-cyan" />
        )}
        {isDown && (
          <div className="pointer-events-none absolute inset-0 rounded-full border-b-4 border-b-mana-purple" />
        )}

        {/* Top Jump */}
        <div
          className={`pointer-events-none absolute left-1/2 top-1.5 flex -translate-x-1/2 flex-col items-center transition-all ${
            isJumpUp ? 'scale-115 text-loot-gold' : 'text-loot-gold/75'
          }`}
        >
          <ArrowUp className="h-4 w-4 stroke-[2.75]" />
          <span className="-mt-0.5 text-[7px] font-extrabold tracking-tight leading-none">JMP</span>
        </div>

        <ArrowUpLeft
          className={`pointer-events-none absolute left-[16%] top-[16%] h-4 w-4 transition-all ${
            isJumpLeft ? 'scale-125 text-loot-gold' : 'text-loot-gold/45'
          }`}
        />
        <ArrowUpRight
          className={`pointer-events-none absolute right-[16%] top-[16%] h-4 w-4 transition-all ${
            isJumpRight ? 'scale-125 text-loot-gold' : 'text-loot-gold/45'
          }`}
        />
        <ChevronLeft
          className={`pointer-events-none absolute left-2 top-1/2 h-5 w-5 -translate-y-1/2 transition-all ${
            stick.zone === 'left' ? 'scale-115 text-mana-cyan' : 'text-slate-400/75'
          }`}
        />
        <ChevronRight
          className={`pointer-events-none absolute right-2 top-1/2 h-5 w-5 -translate-y-1/2 transition-all ${
            stick.zone === 'right' ? 'scale-115 text-mana-cyan' : 'text-slate-400/75'
          }`}
        />
        <ChevronDown
          className={`pointer-events-none absolute bottom-1.5 left-1/2 h-5 w-5 -translate-x-1/2 transition-all ${
            isDown ? 'scale-115 text-mana-purple' : 'text-slate-500/75'
          }`}
        />

        {/* Large Smooth MLBB Thumb Knob (62px) */}
        <div
          data-testid="mobile-analog-knob"
          style={{
            transform: `translate3d(calc(-50% + ${stick.knobX}px), calc(-50% + ${stick.knobY}px), 0)`,
          }}
          className={`pointer-events-none absolute left-1/2 top-1/2 flex h-[62px] w-[62px] items-center justify-center rounded-full border-2 shadow-xl transition-colors ${
            isAnyJump
              ? 'border-loot-gold bg-loot-gold/30 shadow-[0_0_20px_rgba(250,204,21,0.5)]'
              : isDown
                ? 'border-mana-purple bg-mana-purple/30 shadow-[0_0_18px_rgba(168,85,247,0.45)]'
                : stick.active
                  ? 'border-mana-cyan bg-mana-cyan/30 shadow-[0_0_20px_rgba(0,240,255,0.5)]'
                  : 'border-slate-400/90 bg-slate-800/90'
          }`}
        >
          <div
            className={`h-7 w-7 rounded-full border-2 ${
              isAnyJump
                ? 'border-white/90 bg-loot-gold/75'
                : isDown
                  ? 'border-white/80 bg-mana-purple/70'
                  : stick.active
                    ? 'border-white/90 bg-mana-cyan/70'
                    : 'border-slate-500 bg-slate-700/90'
            }`}
          />
        </div>
      </div>

      {showLabel && (
        <span
          className={`text-[10px] font-bold tracking-wider tabular-nums ${
            isAnyJump ? 'text-loot-gold' : stick.active ? 'text-mana-cyan' : 'text-slate-400'
          }`}
        >
          {zoneLabel}
        </span>
      )}
    </div>
  );
}

export function TouchControls({
  onAction,
  onAnalogChange,
  layoutMode,
  hasInteractPrompt,
  interactLabel,
  canAdrenaline,
  canRanged,
  rightSkillKind,
  rightSkillLabel,
  rightSkillCost,
  energy,
  nanoVials,
  ammoPacks,
  meleeWeaponName,
  rangedWeaponName,
  styleRank = 'D',
  adrenaline = 0,
  adrenalineActive = false,
  canAirSlam = true,
}: TouchControlsProps) {
  const isDeck = layoutMode === 'deck';
  const hasActiveRightSkill = canRanged || rightSkillKind !== 'none';
  const canAffordSkill = hasActiveRightSkill && energy >= rightSkillCost;

  const handleDualComboDown = () => {
    onAction('ranged', true);
    onAction('melee', true);
  };
  const handleDualComboUp = () => {
    onAction('melee', false);
    onAction('ranged', false);
  };

  const rightButtonLabel = canRanged
    ? 'GUN'
    : rightSkillKind === 'dash_thrust'
      ? 'THRUST'
      : rightSkillKind === 'ground_slam'
        ? 'G-SLAM'
        : rightSkillKind === 'dual_combo'
          ? 'DUAL X'
          : 'SKILL';

  const rightButtonSubLabel = !hasActiveRightSkill
    ? 'RMB'
    : rightSkillKind === 'ground_slam'
      ? `HOLD ${rightSkillCost}`
      : rightSkillCost > 0
        ? `${rightSkillCost} EN`
        : 'READY';

  // Mobile Legends–style Battle Spells (Circular 54px buttons with spacious gap)
  const renderBattleSpells = () => (
    <div className="pointer-events-auto flex items-center gap-2.5">
      {hasInteractPrompt && (
        <TouchBtn
          action="interact"
          onAction={onAction}
          ariaLabel="Interaksi"
          testId="mobile-btn-interact"
          className="h-[54px] rounded-full border-loot-gold bg-loot-gold/25 px-4 text-xs font-extrabold text-loot-gold shadow-[0_0_18px_rgba(250,204,21,0.35)] animate-pulse whitespace-nowrap"
        >
          <Sparkles className="mr-1.5 h-4 w-4 shrink-0" />
          <span>{interactLabel ? 'BUKA / AKSI' : 'AKSI [E]'}</span>
        </TouchBtn>
      )}

      {canAdrenaline && (
        <TouchBtn
          action="adrenaline"
          onAction={onAction}
          ariaLabel="Aktifkan Adrenaline Burst"
          testId="mobile-btn-adrenaline"
          className="h-[54px] w-[54px] flex-col rounded-full border-slayer-orange bg-slayer-orange/35 text-loot-gold shadow-[0_0_16px_rgba(249,115,22,0.5)] animate-pulse"
        >
          <Zap className="h-4 w-4" />
          <span className="mt-0.5 text-[9px] font-extrabold leading-none">BURST</span>
        </TouchBtn>
      )}

      <TouchBtn
        action="heal"
        onAction={onAction}
        ariaLabel="Gunakan Vial Heal"
        testId="mobile-btn-heal"
        className={`relative h-[54px] w-[54px] flex-col rounded-full shadow-lg ${
          nanoVials > 0
            ? 'border-loot-green bg-abyss-950/90 text-loot-green active:bg-loot-green/30'
            : 'border-slate-700/80 bg-abyss-950/75 text-slate-500'
        }`}
      >
        <Heart className="h-4 w-4" />
        <span className="mt-0.5 text-[9px] font-extrabold leading-none">VIAL</span>
        <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full border border-slate-900 bg-slate-900 px-1 text-[10px] font-extrabold tabular-nums text-white">
          {nanoVials}
        </span>
      </TouchBtn>

      <TouchBtn
        action="use_ammo"
        onAction={onAction}
        ariaLabel="Reload Energi atau Ammo"
        testId="mobile-btn-ammo"
        className={`relative h-[54px] w-[54px] flex-col rounded-full shadow-lg ${
          ammoPacks > 0
            ? 'border-mana-cyan bg-abyss-950/90 text-mana-cyan active:bg-mana-cyan/30'
            : 'border-slate-700/80 bg-abyss-950/75 text-slate-500'
        }`}
      >
        <RotateCw className="h-4 w-4" />
        <span className="mt-0.5 text-[9px] font-extrabold leading-none">RELOAD</span>
        <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full border border-slate-900 bg-slate-900 px-1 text-[10px] font-extrabold tabular-nums text-white">
          {ammoPacks}
        </span>
      </TouchBtn>
    </div>
  );

  // Mobile Legends–style Right-Thumb Quarter-Circle Skill Arc
  // Bottom-right anchor = Huge 98px ATK button; 3 large 68–70px circular buttons
  // fanned around it with >= 14px edge-to-edge clearance so thumbs never mis-click.
  const renderMlbbSkillArc = () => (
    <div className="pointer-events-auto relative h-[188px] w-[192px] shrink-0">
      {/* Subtle quarter-circle radial guide connecting the 3 skill buttons */}
      <svg
        viewBox="0 0 192 188"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M 38 150 A 106 106 0 0 1 154 34"
          fill="none"
          stroke="rgba(148, 163, 184, 0.22)"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
      </svg>

      {/* SKILL 3 (Top of Arc, 90° above ATK): DASH (68×68px) */}
      <TouchBtn
        action="dash"
        onAction={onAction}
        ariaLabel="Dash"
        testId="mobile-btn-dash"
        className="absolute bottom-[116px] right-[10px] h-[68px] w-[68px] flex-col rounded-full border-[3px] border-mana-purple bg-abyss-950/90 text-mana-purple shadow-[0_0_16px_rgba(168,85,247,0.3)] active:bg-mana-purple/35"
      >
        <Wind className="h-6 w-6" />
        <span className="mt-0.5 text-[10px] font-extrabold tracking-wide leading-none">DASH</span>
      </TouchBtn>

      {/* SKILL 2 (Diagonal 135° Upper-Left of ATK): THRUST / GUN / G-SLAM / DUAL X (70×70px) */}
      <TouchBtn
        action={rightSkillKind === 'dual_combo' ? undefined : 'ranged'}
        onAction={rightSkillKind === 'dual_combo' ? undefined : onAction}
        onCustomDown={rightSkillKind === 'dual_combo' ? handleDualComboDown : undefined}
        onCustomUp={rightSkillKind === 'dual_combo' ? handleDualComboUp : undefined}
        ariaLabel={
          canRanged
            ? 'Tembak Senjata Range'
            : hasActiveRightSkill
              ? `Skill ${rightSkillLabel}`
              : 'Skill Senjata'
        }
        testId="mobile-btn-skill"
        className={`absolute bottom-[86px] right-[96px] h-[70px] w-[70px] flex-col rounded-full border-[3px] shadow-lg ${
          !hasActiveRightSkill
            ? 'border-slate-600/80 bg-abyss-950/85 text-slate-400 active:bg-slate-800/80'
            : !canAffordSkill
              ? 'border-slate-600/85 bg-abyss-950/85 text-slate-500'
              : canRanged
                ? 'border-mana-cyan bg-mana-cyan/20 text-mana-cyan shadow-[0_0_18px_rgba(0,240,255,0.3)] active:bg-mana-cyan/40'
                : rightSkillKind === 'ground_slam'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200 shadow-[0_0_18px_rgba(245,158,11,0.3)] active:bg-amber-500/40'
                  : rightSkillKind === 'dual_combo'
                    ? 'border-purple-400 bg-purple-500/25 text-purple-100 shadow-[0_0_18px_rgba(168,85,247,0.35)] active:bg-purple-500/45'
                    : 'border-rose-400 bg-rose-500/25 text-rose-100 shadow-[0_0_18px_rgba(244,63,94,0.35)] active:bg-rose-500/45'
        }`}
      >
        {canRanged ? <Crosshair className="h-5 w-5" /> : <Zap className="h-5 w-5" />}
        <span className="mt-0.5 text-[10px] font-extrabold leading-none">{rightButtonLabel}</span>
        <span className="mt-0.5 text-[8px] font-bold leading-none opacity-85 tabular-nums">
          {rightButtonSubLabel}
        </span>
      </TouchBtn>

      {/* SKILL 1 (Left of ATK, 180°): JUMP & 2X FLIP (68×68px) */}
      <TouchBtn
        action="jump"
        sourceId="btn"
        onAction={onAction}
        ariaLabel="Lompat dan Double Jump"
        testId="mobile-btn-jump"
        className="absolute bottom-[4px] right-[114px] h-[68px] w-[68px] flex-col rounded-full border-[3px] border-loot-gold bg-abyss-950/90 text-loot-gold shadow-[0_0_16px_rgba(250,204,21,0.28)] active:bg-loot-gold/35"
      >
        <ArrowUp className="h-5 w-5 stroke-[2.75]" />
        <span className="text-[11px] font-extrabold tracking-wide leading-none">JUMP</span>
        <span className="mt-0.5 text-[8px] font-bold opacity-85 leading-none">2X</span>
      </TouchBtn>

      {/* PRIMARY BASIC ATTACK ANCHOR (Bottom-Right Corner — Huge 98×98px MLBB Attack Button) */}
      <TouchBtn
        action="melee"
        onAction={onAction}
        ariaLabel="Serang dan Blok"
        testId="mobile-btn-attack"
        className="absolute bottom-0 right-0 h-[98px] w-[98px] flex-col rounded-full border-[4px] border-slayer-orange bg-gradient-to-b from-slayer-orange/40 to-slayer-red/35 text-white shadow-[0_0_28px_rgba(249,115,22,0.5)] active:from-slayer-orange/65 active:to-slayer-red/55"
      >
        <Sword className="h-8 w-8 text-amber-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />
        <span className="mt-0.5 text-sm font-black tracking-wider leading-none text-white">
          ATK
        </span>
        <span className="mt-0.5 text-[8px] font-bold leading-none text-amber-200/95">
          HOLD BLOK
        </span>
      </TouchBtn>
    </div>
  );

  // ── PORTRAIT HANDHELD DECK MODE (100% Unobstructed Canvas Above!) ──
  if (isDeck) {
    return (
      <section
        aria-label="Kontrol Sentuh Mobile"
        data-testid="mobile-control-deck"
        className="flex flex-1 flex-col justify-between border-t-2 border-ancient-stone bg-abyss-950 px-3 pt-2.5 pb-[max(0.9rem,env(safe-area-inset-bottom))] select-none touch-none"
      >
        {/* Top Compact Loadout + Live Combat Telemetry */}
        <div className="flex items-center justify-between gap-2 border-b border-ancient-stone/70 pb-2">
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-white">
              {rangedWeaponName ? `${rangedWeaponName} · ${meleeWeaponName}` : meleeWeaponName}
            </div>
            <div className="text-[10px] font-semibold text-mana-cyan">
              {canRanged
                ? `GUN (${rightSkillCost} EN)`
                : rightSkillKind !== 'none'
                  ? `${rightSkillLabel} (${rightSkillCost} EN)`
                  : canAirSlam
                    ? 'COMBO / AIR SLAM'
                    : 'QUICK COMBO'}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 text-[10px] tabular-nums">
            <div className="text-right">
              <div className="text-[8px] uppercase text-slate-400">Rank</div>
              <div className="font-pixel text-xs text-loot-gold">{styleRank}</div>
            </div>
            <div className="w-20">
              <div className="flex justify-between text-[8px] uppercase text-slate-400">
                <span>ADR</span>
                <span className="text-slayer-orange">
                  {adrenalineActive ? 'ON' : `${adrenaline}%`}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full border border-ancient-stone bg-abyss-900">
                <div
                  className="h-full bg-slayer-orange transition-all duration-100"
                  style={{ width: `${adrenalineActive ? 100 : adrenaline}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Lower Ergonomic MLBB Thumb Zone: Battle-Spell Row directly above Analog + Radial Skill Arc */}
        <div className="mt-auto space-y-4 pb-1">
          <div className="flex items-center justify-end">{renderBattleSpells()}</div>

          <div className="flex items-end justify-between gap-2">
            <div className="pb-1">
              <VirtualAnalogStick
                onAction={onAction}
                onAnalogChange={onAnalogChange}
                size={148}
                showLabel
              />
            </div>
            {renderMlbbSkillArc()}
          </div>
        </div>
      </section>
    );
  }

  // ── LANDSCAPE / TABLET FULL-VIEWPORT OVERLAY MODE ──
  // MLBB Classic Layout: Large Analog Bottom-Left · Battle Spells Bottom-Center-Right · Huge ATK & Skill Arc Bottom-Right
  return (
    <div
      aria-label="Kontrol Sentuh Mobile Overlay"
      data-testid="mobile-control-overlay"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between px-[max(0.85rem,env(safe-area-inset-left))] pr-[max(0.85rem,env(safe-area-inset-right))] pb-[max(0.65rem,env(safe-area-inset-bottom))]"
    >
      {/* Left Side: Large Virtual Analog Stick */}
      <div className="pointer-events-auto pb-1">
        <VirtualAnalogStick
          onAction={onAction}
          onAnalogChange={onAnalogChange}
          size={144}
          showLabel={false}
        />
      </div>

      {/* Right Side: Battle Spells (Left of Arc, MLBB Recall/Regen style) + Radial Skill Arc */}
      <div className="flex items-end gap-3">
        <div className="pb-2">{renderBattleSpells()}</div>
        {renderMlbbSkillArc()}
      </div>
    </div>
  );
}
