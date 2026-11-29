// ============================================================
// MBsG PLATFORM (Mari Belajar sambil Gaming) — Root App Router
// Routes cleanly between:
//   - 'platform' : Outer Steam-style MBsG Multi-Game Hub
//   - 'title'    : Riftbound: Slayer Corps Detailed Entry Lobby
//   - 'lore'     : Riftbound Story Intro
//   - 'playing'  : Live Gameplay Canvas (with ?autostart=1 support)
// ============================================================

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { GameMode, SavedGearState, StageKey, StudentAnswerLog, StudentProgress } from './types';
import {
  getActiveStudentLocal,
  isStageUnlocked,
  logoutStudent,
  recordAppVisit,
  recordModeClear,
  recordPuzzleAttempts,
  syncStudentGear,
} from './services/progressService';
import { MBsGPlatform } from './components/MBsGPlatform';
import { OfflineIndicator } from './components/PWAInstallButton';
import type { PlayableModeKey } from './engine/LevelBuilder';

// Code-split game modules & modals on-demand so adding many games keeps MBsG lightweight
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
const StudyGuideModal = lazy(() =>
  import('./components/StudyGuideModal').then((m) => ({ default: m.StudyGuideModal }))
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

type Screen = 'platform' | 'title' | 'lore' | 'playing';

export default function App() {
  const [screen, setScreen] = useState<Screen>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'playing';
      if (params.get('game') === 'riftbound') return 'title';
    }
    return 'platform';
  });
  const [selectedMode, setSelectedMode] = useState<PlayableModeKey>('stage_1');
  const [student, setStudent] = useState<StudentProgress | null>(() => getActiveStudentLocal());
  const [showReport, setShowReport] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [studyGuideStage, setStudyGuideStage] = useState<StageKey | null>(null);
  const [, setConfigTick] = useState(0);

  useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  const studentRef = useRef<StudentProgress | null>(student);
  useEffect(() => {
    studentRef.current = student;
  }, [student]);

  const handleRecordPuzzleLogs = useCallback(async (logs: StudentAnswerLog[]) => {
    const current = studentRef.current;
    if (!current || logs.length === 0) return;
    const { profile } = await recordPuzzleAttempts(current, logs);
    studentRef.current = profile;
    setStudent(profile);
  }, []);

  const handleRecordModeClear = useCallback(
    async (
      mode: GameMode,
      kills: number,
      shards: number,
      stageKey?: StageKey | null,
      gear?: SavedGearState
    ): Promise<{ synced: boolean; error?: string }> => {
      const current = studentRef.current;
      if (!current) return { synced: false };
      const { profile, synced, error } = await recordModeClear(
        current,
        mode,
        kills,
        shards,
        stageKey,
        gear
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
    if (mode === 'stage_2' || mode === 'stage_3') {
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

  return (
    <>
      {screen === 'platform' && (
        <MBsGPlatform
          student={student}
          onStudentUpdate={setStudent}
          onStudentLogout={handleLogout}
          onRecordAppVisit={handleRecordAppVisit}
          onOpenRiftbound={() => setScreen('title')}
          onOpenStudyGuide={(stage) => setStudyGuideStage(stage)}
          onOpenReport={() => setShowReport(true)}
          onOpenAdmin={() => setShowAdmin(true)}
        />
      )}

      <Suspense fallback={<ModuleLoadingFallback />}>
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
            onStudentUpdate={setStudent}
            onOpenReport={() => setShowReport(true)}
            onOpenStudyGuide={(stage) => setStudyGuideStage(stage)}
            onBackToPlatform={() => setScreen('platform')}
            onStartWithLore={() => setScreen('lore')}
            onStartMode={handleStartMode}
          />
        )}
      </Suspense>

      <Suspense fallback={null}>
        {studyGuideStage && (
          <StudyGuideModal
            initialStage={studyGuideStage}
            onClose={() => setStudyGuideStage(null)}
            onPlayStage={
              screen === 'title'
                ? (stageKey) => {
                    setStudyGuideStage(null);
                    handleStartMode(stageKey);
                  }
                : undefined
            }
            isStagePlayable={(stageKey) => isStageUnlocked(student, stageKey)}
          />
        )}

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
