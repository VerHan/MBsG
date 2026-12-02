// ============================================================
// RIFTBOUND: SLAYER CORPS — GameCanvas (React <-> GameEngine Bridge)
// Handles Firestore stage-clear sync + sequential Next Stage unlock
// and per-student gear synchronization.
// ============================================================

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  Cloud,
  CloudOff,
  Home,
  RotateCcw,
  SkipForward,
  Trophy,
} from 'lucide-react';
import type {
  ArmorId,
  GameMode,
  PlayerState,
  PuzzleQuestion,
  SavedGearState,
  StageKey,
  StageNumber,
  StudentAnswerLog,
  StudentProgress,
  WeaponId,
  WeaponInstance,
} from '../types';
import puzzleBank from '../data/puzzles.json';
import { WEAPONS } from '../data/weapons';
import { ARMOR_ORDER } from '../data/armors';
import {
  GameEngine,
  GAME_HEIGHT,
  GAME_WIDTH,
  type HudSnapshot,
  type PuzzleRequest,
} from '../engine/GameEngine';
import type { InputAction } from '../engine/InputManager';
import type { PlayableModeKey } from '../engine/LevelBuilder';
import { getNextStageKey } from '../engine/progressionRules';
import {
  IN_GAME_VIEWPORT_CONTENT,
  evaluateInGameTouchEnd,
  isGameSurfaceOrTouchControl,
  isInsideInGameScrollable,
  isNativeDomClickButton,
} from '../engine/inGameZoomGuard';
import {
  createPuzzleSessionStore,
  getOrCreatePuzzleSession,
  resolvePuzzleSession,
  savePuzzleSessionProgress,
  type LockedPuzzleSession,
  type PuzzleSessionStore,
} from '../engine/chestPuzzleSession';
import { STAGE_CLEAR_LORE } from '../data/worldLore';
import { bgmPlayer, type BgmSnapshot } from '../engine/BgmPlayer';
import { resolveBgmDuckFactor, resolveBgmTrack } from '../engine/bgmTracks';
import { HUD } from './HUD';
import { PuzzleModal } from './PuzzleModal';
import { InventoryModal } from './InventoryModal';
import { PauseMenu } from './PauseMenu';
import { TouchControls } from './TouchControls';

interface GameCanvasProps {
  initialMode: PlayableModeKey;
  student: StudentProgress | null;
  onRecordPuzzleLogs: (
    logs: StudentAnswerLog[],
    stageKey?: StageKey | null,
    killsDelta?: number,
    runKillsSnapshot?: number
  ) => void;
  onRecordModeClear: (
    mode: GameMode,
    kills: number,
    shards: number,
    stageKey?: StageKey | null,
    gear?: SavedGearState,
    unsyncedKillsDelta?: number
  ) => Promise<{ synced: boolean; error?: string }>;
  onGearChange: (gear: SavedGearState) => void;
  onOpenReport: () => void;
  onExitToTitle: () => void;
}

const NEXT_STAGE_MAP: Partial<Record<PlayableModeKey, { next: PlayableModeKey; label: string }>> = {
  stage_1: { next: 'stage_2', label: 'Masuk Goa: Turun ke STAGE 2 (Terowongan Bawah Tanah)' },
  stage_2: { next: 'stage_3', label: 'Turun Lebih Dalam: STAGE 3 (Gua Kristal Abyssal)' },
  stage_3: { next: 'stage_4', label: 'Lanjut ke STAGE 4 (Aqueduct Mana Beku · AI)' },
  stage_4: { next: 'stage_5', label: 'Lanjut ke STAGE 5 (Bengkel Core · Cyber Security)' },
  survival: { next: 'defense', label: 'Lanjut ke HOLD THE FORT' },
  defense: { next: 'stage_1', label: 'Kembali ke STAGE 1' },
};

function toStageKey(k: PlayableModeKey): StageKey | null {
  if (
    k === 'stage_1' ||
    k === 'stage_2' ||
    k === 'stage_3' ||
    k === 'stage_4' ||
    k === 'stage_5'
  ) {
    return k;
  }
  return null;
}

const EMPTY_PUZZLE_IDS: readonly string[] = [];

export function GameCanvas({
  initialMode,
  student,
  onRecordPuzzleLogs,
  onRecordModeClear,
  onGearChange,
  onOpenReport,
  onExitToTitle,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [modeKey, setModeKey] = useState<PlayableModeKey>(initialMode);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [areaBanner, setAreaBanner] = useState<{ name: string; subtitle: string } | null>(null);
  const [showTouchControls, setShowTouchControls] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth < 1024
    );
  });
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() =>
    typeof window !== 'undefined'
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 1280, h: 720 }
  );
  const [activePuzzle, setActivePuzzle] = useState<{
    request: PuzzleRequest;
    session: LockedPuzzleSession;
  } | null>(null);
  const [showInventory, setShowInventory] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [clearSummary, setClearSummary] = useState<{
    kills: number;
    shards: number;
    puzzleAttempted: number;
    puzzleCorrect: number;
    saveStatus: 'saving' | 'cloud' | 'local' | 'guest' | 'error';
    saveError?: string;
  } | null>(null);
  const [gameOverReason, setGameOverReason] = useState<string | null>(null);
  const [playerSnapshot, setPlayerSnapshot] = useState<PlayerState | null>(null);
  const [bgmState, setBgmState] = useState<BgmSnapshot>(() => bgmPlayer.getSnapshot());

  useEffect(() => bgmPlayer.subscribe(setBgmState), []);

  const bossActive = Boolean(hud?.boss);
  const puzzleOpen = Boolean(activePuzzle);
  const stageClearOpen = Boolean(clearSummary);
  const gameOverOpen = Boolean(gameOverReason);

  useEffect(() => {
    const ctx = {
      screen: 'playing' as const,
      modeKey,
      bossActive,
      puzzleOpen,
      paused: isPaused,
      inventoryOpen: showInventory,
      stageClear: stageClearOpen,
      gameOver: gameOverOpen,
    };
    bgmPlayer.setTrack(resolveBgmTrack(ctx));
    bgmPlayer.setDuckFactor(resolveBgmDuckFactor(ctx));
  }, [modeKey, bossActive, puzzleOpen, isPaused, showInventory, stageClearOpen, gameOverOpen]);

  const userToggledTouchRef = useRef(false);

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setViewport({ w, h });
      if (!userToggledTouchRef.current && (w < 1024 || h < 500)) {
        setShowTouchControls(true);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Disable mobile pinch-zoom & double-tap zoom strictly while in-game, then restore on exit
  useEffect(() => {
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    htmlEl.classList.add('riftbound-in-game');
    bodyEl.classList.add('riftbound-in-game');

    const metaViewport = document.querySelector('meta[name="viewport"]');
    const originalViewportContent = metaViewport?.getAttribute('content') ?? null;
    if (metaViewport) {
      metaViewport.setAttribute('content', IN_GAME_VIEWPORT_CONTENT);
    }

    let lastTouchEndMs = 0;

    const handleGesture = (e: Event) => {
      e.preventDefault();
    };

    const handleDblClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target && target.closest('input, textarea')) return;
      e.preventDefault();
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 1 || !isInsideInGameScrollable(e.target)) {
        e.preventDefault();
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const res = evaluateInGameTouchEnd({
        touchCount: e.touches.length,
        nowMs: performance.now(),
        lastTouchEndMs,
        isTouchControlOrCanvas: isGameSurfaceOrTouchControl(e.target),
        isNativeClickButton: isNativeDomClickButton(e.target),
        isInsideScrollable: isInsideInGameScrollable(e.target),
      });
      lastTouchEndMs = res.nextLastTouchEndMs;
      if (res.preventDefault) {
        e.preventDefault();
      }
    };

    document.addEventListener('gesturestart', handleGesture, { passive: false });
    document.addEventListener('gesturechange', handleGesture, { passive: false });
    document.addEventListener('gestureend', handleGesture, { passive: false });
    document.addEventListener('dblclick', handleDblClick, { passive: false });
    document.addEventListener('touchstart', handleTouchStart, { passive: false });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleTouchEnd, { passive: false });

    return () => {
      htmlEl.classList.remove('riftbound-in-game');
      bodyEl.classList.remove('riftbound-in-game');
      if (metaViewport && originalViewportContent !== null) {
        metaViewport.setAttribute('content', originalViewportContent);
      }
      document.removeEventListener('gesturestart', handleGesture);
      document.removeEventListener('gesturechange', handleGesture);
      document.removeEventListener('gestureend', handleGesture);
      document.removeEventListener('dblclick', handleDblClick);
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  const isPortraitMobile = viewport.w < 768 && viewport.h > viewport.w;
  const isCompactMobile = viewport.w < 920 || viewport.h < 500;

  const puzzleStatsRef = useRef({ attempted: 0, correct: 0 });
  const puzzleSessionsRef = useRef<PuzzleSessionStore>(createPuzzleSessionStore());
  const latestStageNumberRef = useRef<StageNumber>(1);
  const latestRunKillsRef = useRef(0);
  const syncedRunKillsRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);
  const areaTimerRef = useRef<number | null>(null);
  const modeKeyRef = useRef<PlayableModeKey>(initialMode);
  modeKeyRef.current = modeKey;

  const studentRef = useRef(student);
  studentRef.current = student;
  const onGearChangeRef = useRef(onGearChange);
  onGearChangeRef.current = onGearChange;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3500);
  }, []);

  const showAreaBanner = useCallback((name: string, subtitle: string) => {
    setAreaBanner({ name, subtitle });
    if (areaTimerRef.current) window.clearTimeout(areaTimerRef.current);
    areaTimerRef.current = window.setTimeout(() => setAreaBanner(null), 3200);
  }, []);

  useEffect(() => {
    if (gameOverReason) document.body.dataset.state = 'gameover';
    else if (clearSummary) document.body.dataset.state = 'clear';
    else if (isPaused || showInventory) document.body.dataset.state = 'paused';
    else document.body.dataset.state = 'playing';
  }, [gameOverReason, clearSummary, isPaused, showInventory]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas);
    engineRef.current = engine;

    const curStudent = studentRef.current;
    engine.setStudentKey(curStudent?.usernameKey ?? null);

    puzzleSessionsRef.current = createPuzzleSessionStore();

    engine.onHudUpdate = (snap) => {
      latestRunKillsRef.current = snap.kills;
      latestStageNumberRef.current = snap.stageNumber;
      setHud(snap);
    };
    engine.onToast = showToast;
    engine.onAreaChange = showAreaBanner;
    engine.onGearChange = (gear) => onGearChangeRef.current(gear);
    engine.onPause = () => setIsPaused(true);
    engine.onToggleInventory = () => {
      setPlayerSnapshot({ ...engine.player.state });
      setShowInventory(true);
    };
    engine.onPuzzleTrigger = (req) => {
      const { store, session } = getOrCreatePuzzleSession(puzzleSessionsRef.current, {
        interactableId: req.interactableId,
        trigger: req.trigger,
        stageNumber: latestStageNumberRef.current,
        questionsRequired: req.questionsRequired,
        allQuestions: (puzzleBank.questions ?? []) as PuzzleQuestion[],
        answeredPuzzleIds: studentRef.current?.answeredPuzzleIds ?? EMPTY_PUZZLE_IDS,
      });
      puzzleSessionsRef.current = store;
      setActivePuzzle({ request: req, session });
    };
    engine.onSegmentComplete = async (_segId, kills, shards) => {
      engine.pauseForModal();
      const k = modeKeyRef.current;
      const recordedMode: GameMode =
        k === 'survival' ? 'survival' : k === 'defense' ? 'defense' : 'traverse';
      const stageKey = toStageKey(k);
      const gear = engine.player.exportSavedGear();
      engine.saveGear();
      const nextStageKey = getNextStageKey(stageKey);
      if (nextStageKey) {
        engine.saveStageCheckpoint(nextStageKey, gear);
      }

      const unsyncedKillsDelta = Math.max(0, kills - syncedRunKillsRef.current);
      syncedRunKillsRef.current = Math.max(syncedRunKillsRef.current, kills);

      if (!studentRef.current) {
        setClearSummary({
          kills,
          shards,
          puzzleAttempted: puzzleStatsRef.current.attempted,
          puzzleCorrect: puzzleStatsRef.current.correct,
          saveStatus: 'guest',
        });
        return;
      }

      setClearSummary({
        kills,
        shards,
        puzzleAttempted: puzzleStatsRef.current.attempted,
        puzzleCorrect: puzzleStatsRef.current.correct,
        saveStatus: 'saving',
      });

      const res = await onRecordModeClear(
        recordedMode,
        kills,
        shards,
        stageKey,
        gear,
        unsyncedKillsDelta
      );
      setClearSummary((prev) =>
        prev
          ? {
              ...prev,
              saveStatus: res.synced ? 'cloud' : res.error ? 'error' : 'local',
              saveError: res.error,
            }
          : null
      );
    };
    engine.onGameOver = (reason) => {
      engine.pauseForModal();
      setActivePuzzle(null);
      setGameOverReason(reason);
    };

    const initialSeed = `${curStudent?.usernameKey ?? 'guest'}_${initialMode}_${Date.now()}`;
    const initialEntryGear =
      initialMode === 'stage_1'
        ? null
        : initialMode === 'stage_2' ||
            initialMode === 'stage_3' ||
            initialMode === 'stage_4' ||
            initialMode === 'stage_5'
          ? curStudent?.stageCheckpoints?.[initialMode] ?? curStudent?.savedGear ?? null
          : curStudent?.savedGear ?? null;
    engine.loadPlayableMode(initialMode, false, initialEntryGear, initialSeed);
    engine.start();

    return () => {
      engine.stop();
      engineRef.current = null;
    };
  }, [initialMode, showToast, showAreaBanner, onRecordModeClear]);

  const handleTouchAction = useCallback((action: InputAction, down: boolean, sourceId?: string) => {
    engineRef.current?.input.setVirtualAction(action, down, sourceId);
  }, []);

  const handleAnalogChange = useCallback((x: number, y: number, dropDown: boolean) => {
    engineRef.current?.input.setAnalogAxis(x, y, dropDown);
  }, []);

  const handleToggleBgm = useCallback(() => {
    bgmPlayer.toggleEnabled();
  }, []);

  const handleToggleTouchControls = useCallback(() => {
    userToggledTouchRef.current = true;
    setShowTouchControls((v) => !v);
  }, []);

  const handleOpenInventory = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.pauseForModal();
    setPlayerSnapshot({ ...engine.player.state });
    setShowInventory(true);
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.pause();
  }, []);

  const switchMode = (nextMode: PlayableModeKey, keepGear = false) => {
    const engine = engineRef.current;
    if (!engine) return;
    setModeKey(nextMode);
    setClearSummary(null);
    setGameOverReason(null);
    setIsPaused(false);
    setActivePuzzle(null);
    setShowInventory(false);
    puzzleStatsRef.current = { attempted: 0, correct: 0 };
    puzzleSessionsRef.current = createPuzzleSessionStore();
    latestRunKillsRef.current = 0;
    syncedRunKillsRef.current = 0;
    const runSeed = `${studentRef.current?.usernameKey ?? 'guest'}_${nextMode}_${Date.now()}`;
    const entryGear = keepGear
      ? null
      : nextMode === 'stage_1'
        ? null
        : nextMode === 'stage_2' ||
            nextMode === 'stage_3' ||
            nextMode === 'stage_4' ||
            nextMode === 'stage_5'
          ? studentRef.current?.stageCheckpoints?.[nextMode] ?? studentRef.current?.savedGear ?? null
          : studentRef.current?.savedGear ?? null;
    engine.loadPlayableMode(
      nextMode,
      keepGear,
      entryGear,
      runSeed
    );
    engine.resumeFromModal();
  };

  const handlePuzzleComplete = (
    interactableId: string,
    success: boolean,
    stats: {
      attempted: number;
      correct: number;
      logs: StudentAnswerLog[];
      failedQuestionIds?: string[];
    }
  ) => {
    puzzleStatsRef.current.attempted += stats.attempted;
    puzzleStatsRef.current.correct += stats.correct;
    puzzleSessionsRef.current = resolvePuzzleSession(puzzleSessionsRef.current, interactableId, {
      success,
      failedQuestionIds: stats.failedQuestionIds,
    });
    if (stats.logs.length > 0) {
      const stageKey = toStageKey(modeKeyRef.current);
      const runKills = latestRunKillsRef.current;
      const killsDelta = Math.max(0, runKills - syncedRunKillsRef.current);
      syncedRunKillsRef.current = Math.max(syncedRunKillsRef.current, runKills);
      onRecordPuzzleLogs(stats.logs, stageKey, killsDelta, runKills);
    }
    const engine = engineRef.current;
    setActivePuzzle(null);
    if (engine) {
      engine.resolvePuzzle(interactableId, success);
      engine.exitPuzzleMode();
    }
  };

  const handleEquipWeapon = (w: WeaponInstance) => {
    const engine = engineRef.current;
    if (!engine) return;
    const res = engine.player.equipWeapon(w);
    engine.saveGear();
    setPlayerSnapshot({ ...engine.player.state });
    if (res.notice) showToast(res.notice);
  };

  const handleUnequipRanged = () => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.player.unequipRanged();
    engine.saveGear();
    setPlayerSnapshot({ ...engine.player.state });
    showToast('Gun dilepas (Fokus Melee).');
  };

  const handleUpgradeWeapon = (weaponId: WeaponId) => {
    const engine = engineRef.current;
    if (!engine) return;
    const res = engine.player.upgradeWeaponWithShards(weaponId);
    if (res.ok && res.weapon) {
      engine.saveGear();
      setPlayerSnapshot({ ...engine.player.state });
      const costTag = res.usedCore ? '1 Upgrade Core' : 'Shards';
      showToast(
        `UPGRADE (${costTag})! ${WEAPONS[weaponId]?.name} -> Lv.${res.weapon.level}${
          res.weapon.level === 5 ? ' (MAX RELIC!)' : '!'
        }`
      );
    } else if (res.reason) {
      showToast(res.reason);
    }
  };

  const handleEquipArmor = (id: ArmorId) => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.player.equipArmor(id);
    engine.saveGear();
    setPlayerSnapshot({ ...engine.player.state });
  };

  const handleUnlockAllDemoGear = () => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.player.state.weaponInventory = Object.keys(WEAPONS).map((id) => ({
      defId: id as WeaponInstance['defId'],
      tier: 'epic',
      level: 2,
    }));
    engine.player.state.armorInventory = [...ARMOR_ORDER] as ArmorId[];
    engine.player.state.shards = Math.max(engine.player.state.shards, 200);
    engine.player.state.upgradeCores = Math.max(engine.player.state.upgradeCores ?? 0, 5);
    engine.saveGear();
    setPlayerSnapshot({ ...engine.player.state });
    showToast('Sandbox aktif: 13 Senjata + 5 Upgrade Core + 200 Shards & 6 Armor dibuka!');
  };

  const nextStageInfo = NEXT_STAGE_MAP[modeKey];
  const isFinalVictory = modeKey === 'stage_5';

  const usePortraitDeck = isPortraitMobile && showTouchControls;
  const meleeDefName = hud ? (WEAPONS[hud.meleeWeapon.defId]?.name ?? 'Weapon') : 'Weapon';
  const rangedDefName =
    hud && hud.rangedWeapon ? (WEAPONS[hud.rangedWeapon.defId]?.name ?? null) : null;

  return (
    <div
      className={`relative flex h-[100dvh] w-screen bg-black overflow-hidden touch-none ${
        usePortraitDeck ? 'flex-col justify-between bg-abyss-950' : 'items-center justify-center'
      }`}
    >
      <div
        className={
          usePortraitDeck
            ? 'relative w-full aspect-video shrink-0 border-b border-ancient-stone bg-abyss-950 shadow-2xl mt-[env(safe-area-inset-top)]'
            : 'relative w-[min(100vw,calc(100dvh*16/9),1280px)] h-[min(100dvh,calc(100vw*9/16),720px)] border border-ancient-stone bg-abyss-950 shadow-2xl'
        }
      >
        <canvas
          ref={canvasRef}
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          data-testid="game-canvas"
          className="pixelated h-full w-full block cursor-crosshair touch-none"
        />

        {hud && (
          <HUD
            hud={hud}
            toast={toast}
            areaBanner={areaBanner}
            showTouchControls={showTouchControls}
            bgmEnabled={bgmState.enabled}
            compactMobile={isCompactMobile}
            onToggleBgm={handleToggleBgm}
            onToggleTouchControls={handleToggleTouchControls}
            onOpenInventory={handleOpenInventory}
            onPause={handlePause}
          />
        )}

        {hud?.introActive && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex items-center justify-between gap-2 px-3 sm:bottom-4 sm:px-5">
            <div className="rounded-lg border border-sky-400/40 bg-slate-950/85 px-3 py-1.5 font-mono text-[11px] font-semibold text-sky-200 backdrop-blur-sm">
              DROP POD SLAYER CORPS · PERMUKAAN ({hud.depthLabel})
            </div>
            <button
              type="button"
              data-skip-pod="true"
              onClick={() => engineRef.current?.skipIntroSequence()}
              className="pointer-events-auto inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-400/70 bg-slate-950/90 px-3 py-1.5 text-xs font-bold text-amber-300 shadow-lg transition hover:bg-amber-500/20 whitespace-nowrap"
            >
              <SkipForward className="h-3.5 w-3.5" />
              Lewati Animasi Pod
            </button>
          </div>
        )}
      </div>

      {activePuzzle && (
          <PuzzleModal
            key={`${activePuzzle.request.interactableId}_${activePuzzle.session.questions.map((q) => q.id).join('_')}`}
            request={activePuzzle.request}
            session={activePuzzle.session}
            hp={hud?.hp ?? 150}
            maxHp={hud?.maxHp ?? 150}
            nearbyDanger={hud?.nearbyEnemyDanger ?? false}
            onProgressChange={(interactableId, progress) => {
              puzzleSessionsRef.current = savePuzzleSessionProgress(
                puzzleSessionsRef.current,
                interactableId,
                progress
              );
            }}
            onWrongAnswer={(interactableId, failedQuestionIds) => {
              puzzleSessionsRef.current = resolvePuzzleSession(
                puzzleSessionsRef.current,
                interactableId,
                { success: false, failedQuestionIds }
              );
            }}
            onComplete={handlePuzzleComplete}
            onClose={(progress) => {
              puzzleSessionsRef.current = savePuzzleSessionProgress(
                puzzleSessionsRef.current,
                activePuzzle.request.interactableId,
                progress
              );
              setActivePuzzle(null);
              engineRef.current?.exitPuzzleMode();
            }}
          />
        )}

        {showInventory && playerSnapshot && (
          <InventoryModal
            playerState={playerSnapshot}
            onEquipWeapon={handleEquipWeapon}
            onUnequipRanged={handleUnequipRanged}
            onUpgradeWeapon={handleUpgradeWeapon}
            onEquipArmor={handleEquipArmor}
            onUnlockAllDemoGear={handleUnlockAllDemoGear}
            onClose={() => {
              setShowInventory(false);
              engineRef.current?.resumeFromModal();
            }}
          />
        )}

        {isPaused && !activePuzzle && !showInventory && (
          <PauseMenu
            currentMode={modeKey}
            completedStages={student?.completedStages ?? []}
            bgmEnabled={bgmState.enabled}
            bgmVolume={bgmState.volume}
            bgmTrackTitle={bgmState.trackTitle}
            onToggleBgm={() => bgmPlayer.toggleEnabled()}
            onBgmVolumeChange={(v) => bgmPlayer.setVolume(v)}
            onResume={() => {
              setIsPaused(false);
              engineRef.current?.resume();
            }}
            onRestart={() => switchMode(modeKey)}
            onSwitchMode={(m) => switchMode(m)}
            onExitToTitle={onExitToTitle}
          />
        )}

        {clearSummary && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-abyss-950/90 p-3 sm:p-4">
            <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto border-2 border-loot-gold bg-abyss-900 p-5 sm:p-6 text-center shadow-2xl">
              {isFinalVictory ? (
                <Trophy className="mx-auto mb-2 h-11 w-11 text-loot-gold" />
              ) : (
                <Award className="mx-auto mb-2 h-10 w-10 text-loot-gold" />
              )}
              <h2 className="font-pixel text-base text-loot-gold">
                {isFinalVictory ? 'MISSION ACCOMPLISHED!' : 'STAGE CLEARED!'}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Siswa: <strong className="text-white">{student?.username ?? 'Guest'}</strong> ·{' '}
                <span className="uppercase text-mana-cyan">
                  {hud?.themeTopic ?? modeKey}
                </span>{' '}
                selesai!
              </p>

              {/* Save status pill */}
              <div className="mt-2.5 flex justify-center">
                {clearSummary.saveStatus === 'saving' && (
                  <span className="inline-flex items-center gap-1.5 border border-mana-cyan/50 bg-mana-cyan/10 px-3 py-1 text-[11px] text-mana-cyan">
                    Menyimpan progres ke Firestore...
                  </span>
                )}
                {clearSummary.saveStatus === 'cloud' && (
                  <span className="inline-flex items-center gap-1.5 border border-loot-green/70 bg-loot-green/15 px-3 py-1 text-[11px] font-bold text-loot-green">
                    <Cloud className="h-3.5 w-3.5" /> PROGRES TERSIMPAN KE FIRESTORE ✓
                  </span>
                )}
                {clearSummary.saveStatus === 'local' && (
                  <span className="inline-flex items-center gap-1.5 border border-loot-gold/60 bg-loot-gold/10 px-3 py-1 text-[11px] text-loot-gold">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Tersimpan Lokal (Hubungkan Firestore untuk Cloud)
                  </span>
                )}
                {clearSummary.saveStatus === 'guest' && (
                  <span className="inline-flex items-center gap-1.5 border border-slate-500/70 bg-slate-800/80 px-3 py-1 text-[11px] text-slate-200">
                    Mode Tamu — Progres tidak disimpan (Buat akun untuk simpan skor &amp; buka stage berikutnya)
                  </span>
                )}
                {clearSummary.saveStatus === 'error' && (
                  <span className="inline-flex items-center gap-1.5 border border-slayer-red/60 bg-slayer-red/10 px-3 py-1 text-[11px] text-slayer-red">
                    <CloudOff className="h-3.5 w-3.5" /> Gagal Sync Cloud: {clearSummary.saveError}
                  </span>
                )}
              </div>

              <div className="my-4 grid grid-cols-2 gap-2 border border-ancient-stone bg-abyss-950 p-3 text-xs">
                <div>
                  <div className="text-slate-400">Kills</div>
                  <div className="font-bold text-white">{clearSummary.kills}</div>
                </div>
                <div>
                  <div className="text-slate-400">Aether Shards</div>
                  <div className="font-bold text-loot-gold">{clearSummary.shards}</div>
                </div>
                <div className="col-span-2 border-t border-ancient-stone pt-2">
                  <div className="text-slate-400">Akurasi Puzzle Stage Ini</div>
                  <div className="font-bold text-loot-green">
                    {clearSummary.puzzleAttempted > 0
                      ? `${clearSummary.puzzleCorrect}/${clearSummary.puzzleAttempted} (${Math.round(
                          (clearSummary.puzzleCorrect / clearSummary.puzzleAttempted) * 100
                        )}%)`
                      : 'Belum ada puzzle dicoba'}
                  </div>
                </div>
              </div>

              {(() => {
                const sk = toStageKey(modeKey);
                const note = sk ? STAGE_CLEAR_LORE[sk] : null;
                if (!note) return null;
                return (
                  <div className="mb-4 rounded-lg border border-sky-500/40 bg-slate-950/90 p-3.5 text-left">
                    <div className="font-mono text-[10px] font-bold tracking-wider text-sky-400">
                      {note.badge}
                    </div>
                    <div className="mt-1 text-xs font-bold text-white">{note.title}</div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                      {note.narrative}
                    </p>
                    <p className="mt-1.5 text-[11px] font-semibold text-amber-300">
                      {note.nextObjective}
                    </p>
                  </div>
                );
              })()}

              <div className="flex flex-col gap-2">
                {nextStageInfo && (
                  <button
                    type="button"
                    disabled={clearSummary.saveStatus === 'saving'}
                    onClick={() => switchMode(nextStageInfo.next, true)}
                    className="inline-flex items-center justify-center gap-2 border border-mana-cyan bg-mana-cyan/15 py-2.5 text-xs font-bold text-mana-cyan hover:bg-mana-cyan/25 disabled:opacity-50"
                  >
                    {clearSummary.saveStatus === 'saving' ? 'Menyimpan...' : nextStageInfo.label}{' '}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenReport}
                  className="inline-flex items-center justify-center gap-2 border border-loot-gold/70 bg-loot-gold/10 py-2 text-xs font-bold text-loot-gold hover:bg-loot-gold/20"
                >
                  <BarChart3 className="h-3.5 w-3.5" /> Lihat Catatan Progres &amp; Papan Skor
                </button>
                <button
                  type="button"
                  onClick={() => switchMode(modeKey)}
                  className="inline-flex items-center justify-center gap-2 border border-ancient-stone py-2 text-xs text-slate-300 hover:border-slate-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Main Lagi Stage Ini
                </button>
                <button
                  type="button"
                  onClick={onExitToTitle}
                  className="inline-flex items-center justify-center gap-2 border border-ancient-stone py-2 text-xs text-slate-400 hover:text-white"
                >
                  <Home className="h-3.5 w-3.5" /> Menu Utama
                </button>
              </div>
            </div>
          </div>
        )}

        {gameOverReason && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-abyss-950/90 p-3 sm:p-4">
            <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto border-2 border-slayer-red bg-abyss-900 p-5 sm:p-6 text-center shadow-2xl">
              <h2 className="font-pixel text-base text-slayer-red">SIGNAL LOST</h2>
              <p className="mt-2 text-xs text-slate-300">{gameOverReason}</p>
              {(modeKey === 'stage_2' ||
                modeKey === 'stage_3' ||
                modeKey === 'stage_4' ||
                modeKey === 'stage_5') &&
                (() => {
                  const cp = student?.stageCheckpoints?.[modeKey];
                  const prevLabel =
                    modeKey === 'stage_2'
                      ? 'Stage 1'
                      : modeKey === 'stage_3'
                        ? 'Stage 2'
                        : modeKey === 'stage_4'
                          ? 'Stage 3'
                          : 'Stage 4';
                  return (
                    <p className="mt-2 border border-ancient-stone/70 bg-abyss-950/70 px-3 py-1.5 text-[11px] text-amber-200">
                      {cp && typeof cp.hp === 'number' && typeof cp.energy === 'number'
                        ? `Respawn membawa stat akhir ${prevLabel} (HP ${cp.hp} · EN ${cp.energy}).`
                        : `Respawn membawa stat & perlengkapan masuk dari ${prevLabel}.`}
                    </p>
                  );
                })()}
              <div className="mt-5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => switchMode(modeKey)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-slayer-orange bg-slayer-orange/20 py-2.5 text-xs font-bold text-white hover:bg-slayer-orange/35"
                >
                  <RotateCcw className="h-4 w-4" /> Respawn &amp; Coba Lagi
                </button>
                <button
                  type="button"
                  onClick={onExitToTitle}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-ancient-stone py-2 text-xs text-slate-300"
                >
                  <Home className="h-4 w-4" /> Menu Utama
                </button>
              </div>
            </div>
          </div>
        )}

      {/* Dedicated Portrait Handheld Control Deck OR Full-Viewport Landscape Touch Overlay */}
      {showTouchControls &&
        hud &&
        !hud.introActive &&
        !activePuzzle &&
        !showInventory &&
        !isPaused &&
        !clearSummary &&
        !gameOverReason && (
          <TouchControls
            onAction={handleTouchAction}
            onAnalogChange={handleAnalogChange}
            layoutMode={usePortraitDeck ? 'deck' : 'overlay'}
            hasInteractPrompt={Boolean(hud.interactPrompt)}
            interactLabel={hud.interactPrompt}
            canAdrenaline={hud.adrenaline >= 100 && !hud.adrenalineActive}
            canRanged={Boolean(hud.rangedWeapon)}
            rightSkillKind={hud.rightSkillKind}
            rightSkillLabel={hud.rightSkillShortLabel}
            rightSkillCost={hud.rightSkillCost}
            energy={hud.energy}
            nanoVials={hud.nanoVials}
            ammoPacks={hud.ammoPacks}
            isMeleeMode={hud.isMeleeMode}
            meleeWeaponName={meleeDefName}
            rangedWeaponName={rangedDefName}
            styleRank={hud.styleRank}
            adrenaline={hud.adrenaline}
            adrenalineActive={hud.adrenalineActive}
            canAirSlam={hud.canAirSlam}
          />
        )}
    </div>
  );
}
