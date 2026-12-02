// ============================================================
// RIFTBOUND: SLAYER CORPS — Ergonomic Mobile Touch Controls
// Large directional analog joystick on the left + balanced
// 2x2 right-thumb combat cluster:
//   - Top row: Enlarged JUMP & DASH circles (74-78px)
//   - Bottom row (sejajar & sama besar): Enlarged SHOOT/SKILL & ATK (86-96px)
//   - Battle-Spell circles (VIAL, RELOAD, BURST, AKSI)
// Zero cramped mis-clicks in both Portrait Deck & Landscape Overlay.
// ============================================================

import { memo, useCallback, useEffect, useRef, useState } from 'react';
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
      data-touch-btn="true"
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
  size = 172,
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
  const knobSize = Math.round(size * 0.42);
  const innerKnobSize = Math.round(size * 0.19);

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
    const handleGlobalEnd = (ev: PointerEvent) => {
      if (pointerIdRef.current !== null && ev.pointerId === pointerIdRef.current) {
        releaseStick();
      }
    };
    const handleGlobalBlur = () => {
      if (pointerIdRef.current !== null) {
        releaseStick();
      }
    };
    window.addEventListener('pointerup', handleGlobalEnd);
    window.addEventListener('pointercancel', handleGlobalEnd);
    window.addEventListener('blur', handleGlobalBlur);
    return () => {
      window.removeEventListener('pointerup', handleGlobalEnd);
      window.removeEventListener('pointercancel', handleGlobalEnd);
      window.removeEventListener('blur', handleGlobalBlur);
      onAnalogChange(0, 0, false);
      if (prevJumpRef.current) {
        prevJumpRef.current = false;
        onAction('jump', false, 'analog');
      }
    };
  }, [onAction, onAnalogChange, releaseStick]);

  const updateFromClientPos = useCallback(
    (clientX: number, clientY: number) => {
      const el = baseRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        centerRef.current = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        };
      }
      const dx = clientX - centerRef.current.x;
      const dy = clientY - centerRef.current.y;
      const sample = computeAnalogStickVector(dx, dy, maxRadius, 0.16);
      applySample(sample);
    },
    [maxRadius, applySample]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== null && pointerIdRef.current !== e.pointerId) return;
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
          className={`pointer-events-none absolute left-1/2 top-2 flex -translate-x-1/2 flex-col items-center transition-all ${
            isJumpUp ? 'scale-115 text-loot-gold' : 'text-loot-gold/75'
          }`}
        >
          <ArrowUp className="h-4.5 w-4.5 stroke-[2.75]" />
          <span className="-mt-0.5 text-[8px] font-extrabold tracking-tight leading-none">JMP</span>
        </div>

        <ArrowUpLeft
          className={`pointer-events-none absolute left-[16%] top-[16%] h-4.5 w-4.5 transition-all ${
            isJumpLeft ? 'scale-125 text-loot-gold' : 'text-loot-gold/45'
          }`}
        />
        <ArrowUpRight
          className={`pointer-events-none absolute right-[16%] top-[16%] h-4.5 w-4.5 transition-all ${
            isJumpRight ? 'scale-125 text-loot-gold' : 'text-loot-gold/45'
          }`}
        />
        <ChevronLeft
          className={`pointer-events-none absolute left-2 top-1/2 h-6 w-6 -translate-y-1/2 transition-all ${
            stick.zone === 'left' ? 'scale-115 text-mana-cyan' : 'text-slate-400/75'
          }`}
        />
        <ChevronRight
          className={`pointer-events-none absolute right-2 top-1/2 h-6 w-6 -translate-y-1/2 transition-all ${
            stick.zone === 'right' ? 'scale-115 text-mana-cyan' : 'text-slate-400/75'
          }`}
        />
        <ChevronDown
          className={`pointer-events-none absolute bottom-2 left-1/2 h-6 w-6 -translate-x-1/2 transition-all ${
            isDown ? 'scale-115 text-mana-purple' : 'text-slate-500/75'
          }`}
        />

        {/* Large Smooth Thumb Knob scaled proportionally with stick size */}
        <div
          data-testid="mobile-analog-knob"
          style={{
            width: knobSize,
            height: knobSize,
            transform: `translate3d(calc(-50% + ${stick.knobX}px), calc(-50% + ${stick.knobY}px), 0)`,
          }}
          className={`pointer-events-none absolute left-1/2 top-1/2 flex items-center justify-center rounded-full border-2 shadow-xl transition-colors ${
            isAnyJump
              ? 'border-loot-gold bg-loot-gold/30 shadow-[0_0_22px_rgba(250,204,21,0.5)]'
              : isDown
                ? 'border-mana-purple bg-mana-purple/30 shadow-[0_0_20px_rgba(168,85,247,0.45)]'
                : stick.active
                  ? 'border-mana-cyan bg-mana-cyan/30 shadow-[0_0_22px_rgba(0,240,255,0.5)]'
                  : 'border-slate-400/90 bg-slate-800/90'
          }`}
        >
          <div
            style={{ width: innerKnobSize, height: innerKnobSize }}
            className={`rounded-full border-2 ${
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

export const TouchControls = memo(function TouchControls({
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
  const [vw, setVw] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 390
  );
  const [vh, setVh] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerHeight : 844
  );

  useEffect(() => {
    const onResize = () => {
      setVw(window.innerWidth);
      setVh(window.innerHeight);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  // Responsive large ergonomic dimensions (zero overflow on 360px-430px portrait & landscape)
  const analogSize = isDeck
    ? vw < 385
      ? 160
      : vw >= 412
        ? 180
        : 170
    : vh < 360
      ? 166
      : 184;

  // ATK & SHOOT share the EXACT same enlarged size & sit horizontally aligned (sejajar)
  const primarySizeClass = isDeck
    ? vw < 385
      ? 'h-[86px] w-[86px]'
      : vw >= 412
        ? 'h-[94px] w-[94px]'
        : 'h-[90px] w-[90px]'
    : vh < 360
      ? 'h-[88px] w-[88px]'
      : 'h-[96px] w-[96px]';

  // JUMP & DASH enlarged slightly (from 68px -> 74-78px) right above SHOOT & ATK
  const mobilitySizeClass = isDeck
    ? vw < 385
      ? 'h-[74px] w-[74px]'
      : vw >= 412
        ? 'h-[78px] w-[78px]'
        : 'h-[76px] w-[76px]'
    : vh < 360
      ? 'h-[72px] w-[72px]'
      : 'h-[78px] w-[78px]';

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
    ? 'SHOOT'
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
    <div className="pointer-events-auto flex items-center gap-2.5 touch-none">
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

  // Right-Thumb Ergonomic 2x2 Combat Cluster:
  // Top row: Enlarged JUMP & DASH circles (74-78px)
  // Bottom row: Enlarged SHOOT/SKILL & ATK circles — IDENTICAL size & perfectly sejajar!
  const renderCombatCluster = () => (
    <div
      data-testid="mobile-combat-cluster"
      className="pointer-events-auto flex shrink-0 flex-col items-center gap-3 touch-none"
    >
      {/* Top Mobility Row: JUMP & DASH (enlarged, generously spaced) */}
      <div className="flex w-full items-center justify-around gap-3">
        <TouchBtn
          action="jump"
          sourceId="btn"
          onAction={onAction}
          ariaLabel="Lompat dan Double Jump"
          testId="mobile-btn-jump"
          className={`${mobilitySizeClass} flex-col rounded-full border-[3px] border-loot-gold bg-abyss-950/90 text-loot-gold shadow-[0_0_18px_rgba(250,204,21,0.3)] active:bg-loot-gold/35`}
        >
          <ArrowUp className="h-6 w-6 stroke-[2.75]" />
          <span className="text-xs font-extrabold tracking-wide leading-none">JUMP</span>
          <span className="mt-0.5 text-[9px] font-bold opacity-85 leading-none">2X</span>
        </TouchBtn>

        <TouchBtn
          action="dash"
          onAction={onAction}
          ariaLabel="Dash"
          testId="mobile-btn-dash"
          className={`${mobilitySizeClass} flex-col rounded-full border-[3px] border-mana-purple bg-abyss-950/90 text-mana-purple shadow-[0_0_18px_rgba(168,85,247,0.32)] active:bg-mana-purple/35`}
        >
          <Wind className="h-6 w-6" />
          <span className="mt-0.5 text-xs font-extrabold tracking-wide leading-none">DASH</span>
        </TouchBtn>
      </div>

      {/* Bottom Primary Combat Row: SHOOT & ATK — SAME enlarged size, perfectly sejajar */}
      <div className={`flex items-center ${isDeck ? 'gap-2' : 'gap-3.5'}`}>
        <TouchBtn
          action={rightSkillKind === 'dual_combo' ? undefined : 'ranged'}
          onAction={rightSkillKind === 'dual_combo' ? undefined : onAction}
          onCustomDown={rightSkillKind === 'dual_combo' ? handleDualComboDown : undefined}
          onCustomUp={rightSkillKind === 'dual_combo' ? handleDualComboUp : undefined}
          ariaLabel={
            canRanged
              ? 'Shoot Senjata Range'
              : hasActiveRightSkill
                ? `Skill ${rightSkillLabel}`
                : 'Skill Senjata'
          }
          testId="mobile-btn-skill"
          className={`${primarySizeClass} flex-col rounded-full border-[3.5px] shadow-xl ${
            !hasActiveRightSkill
              ? 'border-slate-600/80 bg-abyss-950/85 text-slate-400 active:bg-slate-800/80'
              : !canAffordSkill
                ? 'border-slate-600/85 bg-abyss-950/85 text-slate-500'
                : canRanged
                  ? 'border-mana-cyan bg-gradient-to-b from-mana-cyan/30 to-sky-700/30 text-white shadow-[0_0_24px_rgba(0,240,255,0.4)] active:from-mana-cyan/55 active:to-sky-600/50'
                  : rightSkillKind === 'ground_slam'
                    ? 'border-amber-400 bg-gradient-to-b from-amber-500/30 to-amber-700/30 text-amber-100 shadow-[0_0_22px_rgba(245,158,11,0.38)] active:from-amber-500/55'
                    : rightSkillKind === 'dual_combo'
                      ? 'border-purple-400 bg-gradient-to-b from-purple-500/30 to-fuchsia-700/30 text-purple-100 shadow-[0_0_22px_rgba(168,85,247,0.4)] active:from-purple-500/55'
                      : 'border-rose-400 bg-gradient-to-b from-rose-500/30 to-red-700/30 text-rose-100 shadow-[0_0_22px_rgba(244,63,94,0.4)] active:from-rose-500/55'
          }`}
        >
          {canRanged ? (
            <Crosshair className="h-7 w-7 text-cyan-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />
          ) : (
            <Zap className="h-7 w-7 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />
          )}
          <span className="mt-0.5 text-[13px] font-black tracking-wider leading-none">
            {rightButtonLabel}
          </span>
          <span className="mt-0.5 text-[9px] font-bold leading-none opacity-90 tabular-nums">
            {rightButtonSubLabel}
          </span>
        </TouchBtn>

        <TouchBtn
          action="melee"
          onAction={onAction}
          ariaLabel="Serang dan Blok"
          testId="mobile-btn-attack"
          className={`${primarySizeClass} flex-col rounded-full border-[3.5px] border-slayer-orange bg-gradient-to-b from-slayer-orange/40 to-slayer-red/35 text-white shadow-[0_0_26px_rgba(249,115,22,0.5)] active:from-slayer-orange/65 active:to-slayer-red/55`}
        >
          <Sword className="h-7 w-7 text-amber-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />
          <span className="mt-0.5 text-[13px] font-black tracking-wider leading-none text-white">
            ATK
          </span>
          <span className="mt-0.5 text-[9px] font-bold leading-none text-amber-200/95">
            HOLD BLOK
          </span>
        </TouchBtn>
      </div>
    </div>
  );

  // ── PORTRAIT HANDHELD DECK MODE (100% Unobstructed Canvas Above!) ──
  if (isDeck) {
    return (
      <section
        aria-label="Kontrol Sentuh Mobile"
        data-testid="mobile-control-deck"
        className="flex flex-1 flex-col justify-between border-t-2 border-ancient-stone bg-abyss-950 px-2.5 pt-2.5 pb-[max(0.95rem,env(safe-area-inset-bottom))] select-none touch-none"
      >
        {/* Top Compact Loadout + Live Combat Telemetry */}
        <div className="flex items-center justify-between gap-2 border-b border-ancient-stone/70 pb-2">
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-white">
              {rangedWeaponName ? `${rangedWeaponName} · ${meleeWeaponName}` : meleeWeaponName}
            </div>
            <div className="text-[10px] font-semibold text-mana-cyan">
              {canRanged
                ? `SHOOT (${rightSkillCost} EN)`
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

        {/* Lower Ergonomic Thumb Zone: Battle-Spell Row directly above Large Analog + 2x2 Combat Cluster */}
        <div className="mt-auto space-y-5 pb-1">
          <div className="flex items-center justify-end">{renderBattleSpells()}</div>

          <div className="flex items-end justify-between gap-2">
            <div className="pb-0.5">
              <VirtualAnalogStick
                onAction={onAction}
                onAnalogChange={onAnalogChange}
                size={analogSize}
                showLabel
              />
            </div>
            {renderCombatCluster()}
          </div>
        </div>
      </section>
    );
  }

  // ── LANDSCAPE / TABLET FULL-VIEWPORT OVERLAY MODE ──
  // Large Analog Bottom-Left · Battle Spells Bottom-Center-Right · Enlarged 2x2 SHOOT/ATK + JUMP/DASH Bottom-Right
  return (
    <div
      aria-label="Kontrol Sentuh Mobile Overlay"
      data-testid="mobile-control-overlay"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between px-[max(0.9rem,env(safe-area-inset-left))] pr-[max(0.9rem,env(safe-area-inset-right))] pb-[max(0.75rem,env(safe-area-inset-bottom))] touch-none select-none"
    >
      {/* Left Side: Enlarged Virtual Analog Stick */}
      <div className="pointer-events-auto pb-1 touch-none">
        <VirtualAnalogStick
          onAction={onAction}
          onAnalogChange={onAnalogChange}
          size={analogSize}
          showLabel={false}
        />
      </div>

      {/* Right Side: Battle Spells (Left of Combat Cluster) + 2x2 Combat Cluster */}
      <div className="flex items-end gap-3.5 touch-none">
        <div className="pb-2 touch-none">{renderBattleSpells()}</div>
        {renderCombatCluster()}
      </div>
    </div>
  );
});
