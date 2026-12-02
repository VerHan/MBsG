// ============================================================
// MBsG PLATFORM (Mari Belajar sambil Gaming) — Root App Router
// Full-screen routes:
//   - 'platform'    : MBsG Play Store–style Multi-Game Catalog
//   - 'app_info'    : Full-Screen Pre-Game Info (Tujuan, CP, Aturan Bermain)
//   - 'title'       : Full-Screen Riftbound Game Lobby & Per-Stage Guide Hub
//   - 'study_guide' : Full-Screen Multi-Page Interactive Stage Workbook
//   - 'lore'        : Riftbound Story Intro
//   - 'playing'     : Live Gameplay Canvas (with ?autostart=1 support)
// ============================================================

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { GameMode, SavedGearState, StageKey, StudentAnswerLog, StudentProgress } from './types';
import {
  loadTeacherApps,
  PLATFORM_GAMES,
  saveTeacherApps,
  type PlatformGameEntry,
} from './data/platformCatalog';
import {
  fetchMergedTeacherApps,
  saveTeacherAppWithSync,
} from './services/catalogSyncService';
import {
  getActiveStudentLocal,
  isStageUnlocked,
  loadStudiedStagesLocal,
  logoutStudent,
  recordAppVisit,
  recordModeClear,
  recordPuzzleAttempts,
  recordStageStudied,
  syncStudentGear,
} from './services/progressService';
import { MBsGPlatform } from './components/MBsGPlatform';
import { OfflineIndicator } from './components/PWAInstallButton';
import type { PlayableModeKey } from './engine/LevelBuilder';
import { bgmPlayer } from './engine/BgmPlayer';
import { resolveBgmDuckFactor, resolveBgmTrack } from './engine/bgmTracks';

// Code-split game modules & pages on-demand so adding many games keeps MBsG lightweight
const AppProfilePage = lazy(() =>
  import('./components/AppProfileModal').then((m) => ({ default: m.AppProfilePage }))
);
const TitleScreen = lazy(() =>
  import('./components/TitleScreen').then((m) => ({ default: m.TitleScreen }))
);
const LoreIntro = lazy(() =>
  import('./components/LoreIntro').then((m) => ({ default: m.LoreIntro }))
);
const GameCanvas = lazy(() =>
  import('./components/GameCanvas').then((m) => ({ default: m.GameCanvas }))
);
const LearningReportModal = lazy(() =>
  import('./components/LearningReportModal').then((m) => ({ default: m.LearningReportModal }))
);
const StudyGuidePage = lazy(() =>
  import('./components/StudyGuideModal').then((m) => ({ default: m.StudyGuidePage }))
);
const WorldLorePage = lazy(() =>
  import('./components/WorldLoreModal').then((m) => ({ default: m.WorldLorePage }))
);
const AdminDashboardModal = lazy(() =>
  import('./components/AdminDashboardModal').then((m) => ({ default: m.AdminDashboardModal }))
);

function ModuleLoadingFallback() {
  return (
    <div className="flex min-h-[100dvh] w-full items-center justify-center bg-white text-sm font-medium text-slate-500">
      Memuat modul pembelajaran MBsG...
    </div>
  );
}

type Screen =
  | 'platform'
  | 'app_info'
  | 'title'
  | 'study_guide'
  | 'world_lore'
  | 'lore'
  | 'playing';

export default function App() {
  const [screen, setScreen] = useState<Screen>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'playing';
      if (params.get('game') === 'riftbound') return 'title';
      if (params.get('info') === 'riftbound') return 'app_info';
      if (params.get('guide') === '1') return 'study_guide';
      if (params.get('lore_map') === '1') return 'world_lore';
    }
    return 'platform';
  });
  const [selectedApp, setSelectedApp] = useState<PlatformGameEntry>(() => PLATFORM_GAMES[0]);
  const [teacherApps, setTeacherApps] = useState<PlatformGameEntry[]>(() => loadTeacherApps());
  const [selectedMode, setSelectedMode] = useState<PlayableModeKey>('stage_1');
  const [student, setStudent] = useState<StudentProgress | null>(() => getActiveStudentLocal());
  const [showReport, setShowReport] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [studyGuideStage, setStudyGuideStage] = useState<StageKey>('stage_1');
  const [studyReturnScreen, setStudyReturnScreen] = useState<'platform' | 'title'>('platform');
  const [studyRequireConfirmNotice, setStudyRequireConfirmNotice] = useState(false);
  const [pendingPlayAfterStudy, setPendingPlayAfterStudy] = useState<{
    stageKey: StageKey;
    withLore: boolean;
  } | null>(null);
  const [studiedStages, setStudiedStages] = useState<StageKey[]>(() => {
    const active = getActiveStudentLocal();
    const local = loadStudiedStagesLocal();
    return Array.from(new Set([...local, ...(active?.studiedStages ?? [])]));
  });
  const [, setConfigTick] = useState(0);

  useEffect(() => {
    if (student?.studiedStages && student.studiedStages.length > 0) {
      setStudiedStages((prev) =>
        Array.from(new Set([...prev, ...(student.studiedStages ?? [])]))
      );
    }
  }, [student?.studiedStages]);

  useEffect(() => {
    document.body.dataset.state = screen;
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    if (screen !== 'playing') {
      bgmPlayer.setTrack(resolveBgmTrack({ screen }));
      bgmPlayer.setDuckFactor(resolveBgmDuckFactor({ screen }));
    }
  }, [screen]);

  useEffect(() => {
    let cancelled = false;
    fetchMergedTeacherApps().then((merged) => {
      if (!cancelled) setTeacherApps(merged);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const studentRef = useRef<StudentProgress | null>(student);
  useEffect(() => {
    studentRef.current = student;
  }, [student]);

  const handleRecordPuzzleLogs = useCallback(
    async (
      logs: StudentAnswerLog[],
      stageKey?: StageKey | null,
      killsDelta = 0,
      runKillsSnapshot = 0
    ) => {
      const current = studentRef.current;
      if (!current || logs.length === 0) return;
      const { profile } = await recordPuzzleAttempts(
        current,
        logs,
        stageKey,
        killsDelta,
        runKillsSnapshot
      );
      studentRef.current = profile;
      setStudent(profile);
    },
    []
  );

  const handleRecordModeClear = useCallback(
    async (
      mode: GameMode,
      kills: number,
      shards: number,
      stageKey?: StageKey | null,
      gear?: SavedGearState,
      unsyncedKillsDelta?: number
    ): Promise<{ synced: boolean; error?: string }> => {
      const current = studentRef.current;
      if (!current) return { synced: false };
      const { profile, synced, error } = await recordModeClear(
        current,
        mode,
        kills,
        shards,
        stageKey,
        gear,
        unsyncedKillsDelta
      );
      studentRef.current = profile;
      setStudent(profile);
      return { synced, error };
    },
    []
  );

  const handleGearChange = useCallback(async (gear: SavedGearState) => {
    const current = studentRef.current;
    if (!current) return;
    const { profile } = await syncStudentGear(current, gear);
    studentRef.current = profile;
    setStudent(profile);
  }, []);

  const handleStartMode = useCallback((mode: PlayableModeKey) => {
    if (
      mode === 'stage_2' ||
      mode === 'stage_3' ||
      mode === 'stage_4' ||
      mode === 'stage_5'
    ) {
      if (!isStageUnlocked(studentRef.current, mode)) {
        return;
      }
    }
    setSelectedMode(mode);
    setScreen('playing');
  }, []);

  const handleLogout = useCallback(() => {
    logoutStudent();
    studentRef.current = null;
    setStudent(null);
  }, []);

  const handleRecordAppVisit = useCallback(
    async (app: { appId: string; appTitle: string; subject: string; totalStages: number }) => {
      const current = studentRef.current;
      if (!current) return;
      const updated = await recordAppVisit(current, app);
      studentRef.current = updated;
      setStudent(updated);
    },
    []
  );

  const handleSelectApp = useCallback((game: PlatformGameEntry) => {
    setSelectedApp(game);
    setScreen('app_info');
  }, []);

  const handlePublishTeacherApp = useCallback((entry: PlatformGameEntry) => {
    setTeacherApps((prev) => [entry, ...prev]);
    void saveTeacherAppWithSync(entry);
    setSelectedApp(entry);
    setScreen('app_info');
  }, []);

  const handleDeleteTeacherApp = useCallback((id: string) => {
    setTeacherApps((prev) => {
      const next = prev.filter((a) => a.id !== id);
      saveTeacherApps(next);
      return next;
    });
    setSelectedApp(PLATFORM_GAMES[0]);
    setScreen('platform');
  }, []);

  const handleEnterRiftboundLobby = useCallback(() => {
    void handleRecordAppVisit({
      appId: 'riftbound',
      appTitle: 'Riftbound: Slayer Corps',
      subject: 'Informatika',
      totalStages: 5,
    });
    setScreen('title');
  }, [handleRecordAppVisit]);

  const handleOpenStudyGuidePage = useCallback(
    (stage: StageKey, from: 'platform' | 'title', requireConfirm = false) => {
      setStudyGuideStage(stage);
      setStudyReturnScreen(from);
      setStudyRequireConfirmNotice(requireConfirm);
      if (!requireConfirm) {
        setPendingPlayAfterStudy(null);
      }
      setScreen('study_guide');
    },
    []
  );

  const handleRequestStudyBeforePlay = useCallback((stage: StageKey, withLore = false) => {
    setPendingPlayAfterStudy({ stageKey: stage, withLore });
    handleOpenStudyGuidePage(stage, 'title', true);
  }, [handleOpenStudyGuidePage]);

  const handleConfirmStageUnderstood = useCallback(
    async (stageKey: StageKey, launchAfter = false) => {
      const { profile, studiedStages: nextStudied } = await recordStageStudied(
        studentRef.current,
        stageKey
      );
      if (profile) {
        studentRef.current = profile;
        setStudent(profile);
      }
      setStudiedStages(nextStudied);
      setStudyRequireConfirmNotice(false);

      if (launchAfter) {
        const pending = pendingPlayAfterStudy;
        setPendingPlayAfterStudy(null);
        if (pending && pending.stageKey === stageKey && pending.withLore && stageKey === 'stage_1') {
          setScreen('lore');
        } else {
          handleStartMode(stageKey);
        }
      }
    },
    [pendingPlayAfterStudy, handleStartMode]
  );

  return (
    <>
      {screen === 'platform' && (
        <MBsGPlatform
          student={student}
          teacherApps={teacherApps}
          onStudentUpdate={setStudent}
          onStudentLogout={handleLogout}
          onSelectApp={handleSelectApp}
          onPublishTeacherApp={handlePublishTeacherApp}
          onOpenStudyGuide={(stage) => handleOpenStudyGuidePage(stage, 'platform')}
          onOpenReport={() => setShowReport(true)}
          onOpenAdmin={() => setShowAdmin(true)}
        />
      )}

      <Suspense fallback={<ModuleLoadingFallback />}>
        {screen === 'app_info' && (
          <AppProfilePage
            game={selectedApp}
            onBackToCatalog={() => setScreen('platform')}
            onEnterGameLobby={handleEnterRiftboundLobby}
            onDeleteTeacherApp={handleDeleteTeacherApp}
          />
        )}

        {screen === 'study_guide' && (
          <StudyGuidePage
            initialStage={studyGuideStage}
            studiedStages={studiedStages}
            requireConfirmNotice={studyRequireConfirmNotice}
            closeLabel={
              studyReturnScreen === 'title'
                ? 'Kembali ke Riftbound'
                : 'Kembali ke MBsG'
            }
            onClose={() => {
              setStudyRequireConfirmNotice(false);
              setPendingPlayAfterStudy(null);
              setScreen(studyReturnScreen);
            }}
            onConfirmUnderstood={(stageKey, launchAfter) => {
              void handleConfirmStageUnderstood(stageKey, launchAfter);
            }}
            onPlayStage={(stageKey) => {
              void handleConfirmStageUnderstood(stageKey, true);
            }}
            isStagePlayable={(stageKey) => isStageUnlocked(student, stageKey)}
          />
        )}

        {screen === 'world_lore' && (
          <WorldLorePage
            completedStages={student?.completedStages ?? []}
            isStagePlayable={(stageKey) => isStageUnlocked(student, stageKey)}
            onBack={() => setScreen('title')}
            onOpenStudyGuide={(stage) => handleOpenStudyGuidePage(stage, 'title')}
            onPlayStage={(stageKey) => handleStartMode(stageKey)}
          />
        )}

        {screen === 'lore' && (
          <LoreIntro
            onFinish={() => {
              setSelectedMode('stage_1');
              setScreen('playing');
            }}
          />
        )}

        {screen === 'playing' && (
          <GameCanvas
            initialMode={selectedMode}
            student={student}
            onRecordPuzzleLogs={handleRecordPuzzleLogs}
            onRecordModeClear={handleRecordModeClear}
            onGearChange={handleGearChange}
            onOpenReport={() => setShowReport(true)}
            onExitToTitle={() => setScreen('title')}
          />
        )}

        {screen === 'title' && (
          <TitleScreen
            student={student}
            studiedStages={studiedStages}
            onStudentUpdate={setStudent}
            onOpenReport={() => setShowReport(true)}
            onOpenStudyGuide={(stage, requireConfirm) =>
              handleOpenStudyGuidePage(stage, 'title', requireConfirm)
            }
            onRequestStudyBeforePlay={handleRequestStudyBeforePlay}
            onOpenWorldLore={() => setScreen('world_lore')}
            onBackToAppInfo={() => {
              setSelectedApp(PLATFORM_GAMES[0]);
              setScreen('app_info');
            }}
            onBackToPlatform={() => setScreen('platform')}
            onStartWithLore={() => setScreen('lore')}
            onStartMode={handleStartMode}
          />
        )}
      </Suspense>

      <Suspense fallback={null}>
        {showReport && (
          <LearningReportModal
            student={student}
            onClose={() => setShowReport(false)}
            onFirebaseConfigChanged={() => setConfigTick((t) => t + 1)}
          />
        )}

        {showAdmin && (
          <AdminDashboardModal
            activeStudent={student}
            onClose={() => setShowAdmin(false)}
            onActiveStudentDeleted={handleLogout}
          />
        )}
      </Suspense>

      <OfflineIndicator />
    </>
  );
}
