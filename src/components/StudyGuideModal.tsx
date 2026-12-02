// ============================================================
// RIFTBOUND: SLAYER CORPS — Full-Screen Multi-Page Study Book
// Full-width, large-typography digital textbook broken into
// focused pages per Stage (Stage 1: Amber, Stage 2: Sky,
// Stage 3: Violet) + Stage 4-9 Coming Soon roadmap, rich Stage 1
// structured blocks (4 Pillars, Flowchart Table, Pseudocode,
// 3 Control Structures + Trace Table, Bubble Sort 1-Pass,
// Slayer Helm Terminal FlowchartSimulator), and pre-play
// mastery confirmation ("Saya Sudah Paham — Mulai Stage X").
// ============================================================

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Lightbulb,
  Lock,
  Play,
  ShieldAlert,
} from 'lucide-react';
import type { StageKey } from '../types';
import {
  buildStagePages,
  getAdjacentPageTarget,
  STAGE_GUIDE_ORDER,
  STAGE_STUDY_GUIDES,
  STAGE_STUDY_THEMES,
} from '../data/studyGuides';
import { WORLD_STAGE_LORE } from '../data/worldLore';
import { hasStudiedStage } from '../engine/flowchartSimRules';
import { AiPromptLab } from './AiPromptLab';
import { CyberSecurityLab } from './CyberSecurityLab';
import { FlowchartSimulator } from './FlowchartSimulator';
import { StudyVisualDiagram } from './StudyVisualDiagram';

const COMING_SOON_STAGES = WORLD_STAGE_LORE.filter((entry) => !entry.playableNow);

export interface StudyGuidePageProps {
  initialStage: StageKey;
  onClose: () => void;
  /** Optional action to jump directly into the viewed stage */
  onPlayStage?: (stageKey: StageKey) => void;
  /** Lock status helper so disabled stages cannot be launched from the guide */
  isStagePlayable?: (stageKey: StageKey) => boolean;
  /** Stages already marked understood by the student */
  studiedStages?: StageKey[];
  /** Called when the student clicks "Saya Sudah Paham" (optionally launching the stage) */
  onConfirmUnderstood?: (stageKey: StageKey, launchAfter?: boolean) => void;
  /** Shown when redirected here from clicking Play before studying */
  requireConfirmNotice?: boolean;
  /** Label for the top-left Back button */
  closeLabel?: string;
  /** Optional full-screen overlay mode */
  overlay?: boolean;
}

export function StudyGuidePage({
  initialStage,
  onClose,
  onPlayStage,
  isStagePlayable,
  studiedStages = [],
  onConfirmUnderstood,
  requireConfirmNotice = false,
  closeLabel = 'Kembali',
  overlay = false,
}: StudyGuidePageProps) {
  const [activeStage, setActiveStage] = useState<StageKey>(initialStage);
  const [pageIndex, setPageIndex] = useState(0);
  const [revealedChecks, setRevealedChecks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveStage(initialStage);
    setPageIndex(0);
  }, [initialStage]);

  const guide = STAGE_STUDY_GUIDES[activeStage];
  const theme = STAGE_STUDY_THEMES[activeStage];
  const pages = useMemo(() => buildStagePages(guide), [guide]);
  const safeIndex = Math.min(pageIndex, pages.length - 1);
  const currentPage = pages[safeIndex];

  const prevTarget = getAdjacentPageTarget(activeStage, safeIndex, 'prev');
  const nextTarget = getAdjacentPageTarget(activeStage, safeIndex, 'next');

  const canPlay = onPlayStage ? (isStagePlayable ? isStagePlayable(activeStage) : true) : false;
  const alreadyUnderstood = hasStudiedStage(studiedStages, activeStage);
  const progressPercent = Math.round(((safeIndex + 1) / pages.length) * 100);

  const goToStage = (stageKey: StageKey, targetIndex = 0) => {
    setActiveStage(stageKey);
    setPageIndex(targetIndex);
    if (!overlay && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goAdjacent = (direction: 'prev' | 'next') => {
    const target = getAdjacentPageTarget(activeStage, safeIndex, direction);
    if (!target) return;
    goToStage(target.stageKey, target.pageIndex);
  };

  const handleConfirmAndPlay = () => {
    if (!canPlay) return;
    if (onConfirmUnderstood) {
      onConfirmUnderstood(activeStage, true);
    } else if (onPlayStage) {
      onPlayStage(activeStage);
    }
  };

  const handleMarkUnderstoodOnly = () => {
    if (onConfirmUnderstood) {
      onConfirmUnderstood(activeStage, false);
    }
  };

  // Keyboard arrow navigation (Left / Right to flip pages)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        const next = getAdjacentPageTarget(activeStage, safeIndex, 'next');
        if (next) {
          setActiveStage(next.stageKey);
          setPageIndex(next.pageIndex);
        }
      } else if (e.key === 'ArrowLeft') {
        const prev = getAdjacentPageTarget(activeStage, safeIndex, 'prev');
        if (prev) {
          setActiveStage(prev.stageKey);
          setPageIndex(prev.pageIndex);
        }
      } else if (e.key === 'Escape' && overlay) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStage, safeIndex, overlay, onClose]);

  const toggleCheck = (key: string) => {
    setRevealedChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const wrapperClass = overlay
    ? 'fixed inset-0 z-50 flex flex-col overflow-y-auto bg-white text-slate-900'
    : 'flex min-h-[100dvh] w-full flex-col bg-white text-slate-900';

  const topic = currentPage.topic;
  const hasRichStage1CustomContent = Boolean(
    topic &&
      (topic.subConcepts ||
        topic.symbolTable ||
        topic.controlStructures ||
        topic.sortWalkthrough ||
        topic.embedFlowchartSimulator ||
        topic.embedAiLab ||
        topic.embedCyberLab)
  );

  return (
    <div
      className={wrapperClass}
      role={overlay ? 'dialog' : undefined}
      aria-modal={overlay ? true : undefined}
      aria-label={`Panduan Materi Riftbound — ${guide.stageTitle}`}
    >
      {/* Full-Width 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 w-full border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="flex w-full items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-8 lg:px-10">
          {/* Zone 1: Back button */}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 sm:px-4 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>{closeLabel}</span>
          </button>

          {/* Zone 2: Per-Stage Book Switcher (Active 1-5 + Coming Soon indicator) */}
          <nav
            role="tablist"
            aria-label="Pilih buku materi per stage"
            className="hidden items-center gap-1 rounded-lg bg-slate-100 p-1 lg:flex"
          >
            {STAGE_GUIDE_ORDER.map((stageKey) => {
              const item = STAGE_STUDY_GUIDES[stageKey];
              const isActive = stageKey === activeStage;
              const isRead = hasStudiedStage(studiedStages, stageKey);
              const shortTabLabel =
                stageKey === 'stage_1'
                  ? 'Komp. 1'
                  : stageKey === 'stage_2'
                    ? 'Komp. 2'
                    : stageKey === 'stage_3'
                      ? 'Logika'
                      : stageKey === 'stage_4'
                        ? 'AI'
                        : 'Cyber';
              return (
                <button
                  key={stageKey}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-testid={`study-stage-tab-${stageKey}`}
                  onClick={() => goToStage(stageKey, 0)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 xl:px-3 xl:text-sm ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>
                    S{item.stageNumber} · {shortTabLabel}
                  </span>
                  {isRead && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                </button>
              );
            })}
            <span className="inline-flex min-h-[38px] items-center gap-1 px-2 text-xs font-semibold text-slate-400 whitespace-nowrap shrink-0">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>6–9 Segera</span>
            </span>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            {onPlayStage ? (
              <button
                type="button"
                disabled={!canPlay}
                data-study-play-btn="true"
                onClick={handleConfirmAndPlay}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold text-white transition whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:px-5 sm:text-sm ${theme.accentBg} ${theme.accentHoverBg}`}
              >
                {canPlay ? (
                  <Play className="h-4 w-4 shrink-0 fill-current" />
                ) : (
                  <Lock className="h-4 w-4 shrink-0" />
                )}
                <span className="sm:hidden">
                  {canPlay ? `Paham & Main S${guide.stageNumber}` : 'Terkunci'}
                </span>
                <span className="hidden sm:inline">
                  {!canPlay
                    ? `Stage ${guide.stageNumber} Terkunci`
                    : alreadyUnderstood
                      ? `Mainkan Stage ${guide.stageNumber}`
                      : `Saya Paham — Mulai Stage ${guide.stageNumber}`}
                </span>
              </button>
            ) : (
              <span className="font-mono text-sm font-semibold text-slate-500 tabular-nums whitespace-nowrap">
                Halaman {currentPage.pageNumber}/{currentPage.totalPages}
              </span>
            )}
          </div>
        </div>

        {/* Tablet & Mobile Stage Tabs (visible below lg) */}
        <div className="border-t border-slate-100 bg-slate-50 px-3 py-2 sm:px-8 lg:hidden">
          <div
            role="tablist"
            aria-label="Pilih buku materi per stage mobile"
            className="flex items-center gap-1.5 overflow-x-auto sm:gap-2"
          >
            {STAGE_GUIDE_ORDER.map((stageKey) => {
              const item = STAGE_STUDY_GUIDES[stageKey];
              const isActive = stageKey === activeStage;
              return (
                <button
                  key={stageKey}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => goToStage(stageKey, 0)}
                  className={`min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 sm:px-3.5 sm:text-sm ${
                    isActive
                      ? `${theme.accentBg} text-white`
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Stage {item.stageNumber}
                </button>
              );
            })}
            <span className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-dashed border-slate-300 px-2.5 text-xs font-semibold text-slate-500 whitespace-nowrap shrink-0">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">6–9 Segera</span>
              <span className="hidden sm:inline">Stage 6–9 Coming Soon</span>
            </span>
          </div>
        </div>
      </header>

      {/* Pre-Play Study Preparation Notice */}
      {requireConfirmNotice && !alreadyUnderstood && (
        <div
          data-testid="preplay-study-notice"
          className="border-b border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-950 sm:px-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 font-semibold">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
              <span>
                Pelajari dan pahami materi Stage {guide.stageNumber} dulu sebelum masuk arena —
                selama permainan berlangsung, akses materi akan dikunci penuh!
              </span>
            </div>
            {canPlay && (
              <button
                type="button"
                onClick={handleConfirmAndPlay}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-amber-700 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-amber-800 whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Saya Sudah Paham — Mulai Stage {guide.stageNumber}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Full-Screen Edge-to-Edge 2-Column Workbook Body */}
      <div className="flex w-full flex-1 flex-col lg:flex-row">
        {/* Left Sidebar — Table of Contents + Coming Soon Roadmap */}
        <aside className="border-b border-slate-200 bg-[#F8FAFC] px-5 py-5 sm:px-8 lg:w-80 lg:shrink-0 lg:border-b-0 lg:border-r lg:px-7 lg:py-8 xl:w-[340px]">
          <div className="flex items-center justify-between gap-2 text-sm font-semibold">
            <span className={theme.accentText}>Buku Materi · Stage {guide.stageNumber}</span>
            <span className="font-mono text-slate-500 tabular-nums">
              {currentPage.pageNumber} / {currentPage.totalPages}
            </span>
          </div>
          <h2 className="mt-1.5 text-lg font-extrabold tracking-tight text-slate-900">
            {guide.subjectTopic}
          </h2>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
            <span>{theme.label}</span>
            <span aria-hidden="true">·</span>
            <span className={alreadyUnderstood ? 'font-semibold text-emerald-700' : 'text-amber-700'}>
              {alreadyUnderstood ? 'Sudah dipahami ✓' : 'Pelajari sebelum main'}
            </span>
          </div>

          {/* Thin Reading Progress Bar */}
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full transition-all duration-200 ${theme.progressBarBg}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Desktop Numbered Page List */}
          <nav
            aria-label={`Daftar halaman Stage ${guide.stageNumber}`}
            className="mt-6 hidden space-y-1.5 lg:block"
          >
            {pages.map((page, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => setPageIndex(idx)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full items-baseline gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm transition ${
                    active
                      ? 'bg-white font-bold text-slate-900 shadow-sm ring-1 ring-slate-200'
                      : 'font-medium text-slate-600 hover:bg-white/70 hover:text-slate-900'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-bold tabular-nums shrink-0 ${
                      active ? theme.accentText : 'text-slate-400'
                    }`}
                  >
                    {String(page.pageNumber).padStart(2, '0')}.
                  </span>
                  <span className="line-clamp-2 leading-snug">{page.shortTitle}</span>
                </button>
              );
            })}
          </nav>

          {/* Mobile Horizontal Page Strip */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden">
            {pages.map((page, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => setPageIndex(idx)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 font-mono text-sm font-semibold transition whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? `${theme.accentBg} border-transparent text-white`
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  Hal {page.pageNumber}
                </button>
              );
            })}
          </div>

          {/* Stage 6–9 Coming Soon Roadmap (Desktop Sidebar) */}
          <div className="mt-8 hidden border-t border-slate-200 pt-5 lg:block">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Stage Lanjutan (Coming Soon)</span>
              <span className="font-mono text-slate-400">6–9</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-slate-500">
              {COMING_SOON_STAGES.map((entry) => (
                <li
                  key={entry.stageNumber}
                  className="flex items-baseline justify-between gap-2 rounded-lg border border-dashed border-slate-200 bg-white/60 px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-700">
                      Stage {entry.stageNumber} · {entry.depthLabel}
                    </div>
                    <div className="truncate text-[11px] text-slate-500">
                      {entry.informaticsTopic}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] font-semibold text-slate-400">
                    Segera
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Right Full-Width Reading Canvas */}
        <main className="flex min-w-0 flex-1 flex-col justify-between bg-white">
          <article
            key={currentPage.id}
            data-study-article="true"
            className="w-full flex-1 px-5 py-8 sm:px-10 sm:py-10 lg:px-14 xl:px-16"
          >
            {/* Clean Unboxed Page Kicker */}
            <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-slate-500">
              <span className={`font-bold ${theme.accentText}`}>
                Stage {guide.stageNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Halaman {currentPage.pageNumber} dari {currentPage.totalPages}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentPage.shortTitle}</span>
            </div>

            <h1
              className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.5rem] lg:leading-[1.15]"
              style={{ textWrap: 'balance' }}
            >
              {currentPage.heading}
            </h1>
            <p className="mt-2 text-base text-slate-600 sm:text-lg">{currentPage.subtitle}</p>

            {/* PAGE TYPE 1: STAGE OVERVIEW */}
            {currentPage.kind === 'overview' && (
              <div className="mt-8 space-y-8">
                <div
                  className={`rounded-2xl border p-6 sm:p-8 ${theme.accentBorder} ${theme.accentSoftBg}`}
                >
                  <p className="text-base leading-relaxed text-slate-800 sm:text-lg lg:text-xl lg:leading-relaxed">
                    {guide.intro}
                  </p>
                  {guide.introSecondary && (
                    <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base lg:text-lg">
                      {guide.introSecondary}
                    </p>
                  )}
                </div>

                {/* Anti-Cheat Pre-Play Reminder */}
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-700 sm:text-base">
                  <Lock className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" />
                  <div>
                    <strong className="text-slate-900">Aturan Fokus Belajar:</strong> Panduan
                    materi ini hanya dapat dibaca di Lobi sebelum bermain. Saat masuk arena Stage{' '}
                    {guide.stageNumber}, buku materi dikunci penuh agar jawaban chest mencerminkan
                    pemahamanmu sendiri.
                  </div>
                </div>

                {/* Full-Width Hairline Mission Summary */}
                <dl className="grid gap-6 border-y border-slate-200 py-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-slate-500">Target Chest Soal</dt>
                    <dd className="mt-1.5 text-base font-bold text-slate-900 sm:text-lg">
                      {guide.chestMission}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-slate-500">Penjaga Boss Stage</dt>
                    <dd className="mt-1.5 text-base font-bold text-slate-900 sm:text-lg">
                      {guide.bossNote}
                    </dd>
                  </div>
                </dl>

                {/* Full-Width 2-Column Clickable Chapter Map */}
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                    Daftar Bagian Materi Stage {guide.stageNumber}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 sm:text-base">
                    Pilih bagian di bawah atau tekan tombol Berikutnya untuk membaca secara
                    berurutan.
                  </p>
                  <ol className="mt-4 grid gap-3 md:grid-cols-2">
                    {pages.slice(1).map((pg, offset) => (
                      <li key={pg.id}>
                        <button
                          type="button"
                          onClick={() => setPageIndex(offset + 1)}
                          className="group flex h-full w-full items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 text-left transition hover:border-slate-300 hover:bg-slate-50"
                        >
                          <div className="flex items-baseline gap-3.5">
                            <span
                              className={`font-mono text-sm font-bold tabular-nums shrink-0 ${theme.accentText}`}
                            >
                              Hal {pg.pageNumber}
                            </span>
                            <span className="text-base font-bold text-slate-800 group-hover:text-slate-950">
                              {pg.shortTitle}
                            </span>
                          </div>
                          <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-700" />
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            {/* PAGE TYPE 2: INDIVIDUAL CONCEPT LESSON */}
            {currentPage.kind === 'lesson' && topic && (
              <div className="mt-8 space-y-8">
                <p className="text-base leading-relaxed text-slate-800 sm:text-lg lg:text-xl lg:leading-relaxed">
                  {topic.summary}
                </p>

                {/* Embedded Interactive Labs (Flowchart / AI / Cyber Security) */}
                {topic.embedFlowchartSimulator && <FlowchartSimulator embedded />}
                {topic.embedAiLab && <AiPromptLab />}
                {topic.embedCyberLab && <CyberSecurityLab />}

                {/* Interactive/Visual Schematic Diagram for lessons without embedded lab */}
                {!topic.embedFlowchartSimulator && !topic.embedAiLab && !topic.embedCyberLab && (
                  <StudyVisualDiagram
                    stageKey={activeStage}
                    lessonIndex={currentPage.lessonIndex ?? 0}
                  />
                )}

                {/* Rich 4-Pillar Structured Cards (Stage 1 Part 1) */}
                {topic.subConcepts && (
                  <div className="grid gap-5 xl:grid-cols-2">
                    {topic.subConcepts.map((card) => (
                      <section
                        key={card.code}
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
                      >
                        <div className="flex items-baseline gap-3">
                          <span
                            className={`font-mono text-base font-extrabold ${theme.accentText}`}
                          >
                            {card.code}.
                          </span>
                          <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                            {card.title}
                          </h2>
                        </div>
                        <dl className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                          <div>
                            <dt className="font-bold text-slate-900">Definisi</dt>
                            <dd className="mt-0.5">{card.definition}</dd>
                          </div>
                          <div>
                            <dt className="font-bold text-slate-900">Mengapa Penting</dt>
                            <dd className="mt-0.5">{card.whyImportant}</dd>
                          </div>
                          {card.extraLabel && card.extraText && (
                            <div>
                              <dt className="font-bold text-amber-900">{card.extraLabel}</dt>
                              <dd className="mt-0.5 text-amber-950">{card.extraText}</dd>
                            </div>
                          )}
                          <div className="border-t border-slate-200/80 pt-3">
                            <dt className="font-bold text-slate-900">Contoh Kehidupan Sehari-hari</dt>
                            <dd className="mt-0.5">{card.dailyExample}</dd>
                          </div>
                          <div>
                            <dt className="font-bold text-sky-900">Contoh Konteks Game</dt>
                            <dd className="mt-0.5 text-slate-800">{card.gameExample}</dd>
                          </div>
                        </dl>
                      </section>
                    ))}
                  </div>
                )}

                {/* Official 5-Symbol Flowchart Table (Stage 1 Part 2A) */}
                {topic.symbolTable && (
                  <section className="space-y-3">
                    <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                      {topic.symbolTable.caption}
                    </h2>
                    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                      <table className="w-full text-left text-sm sm:text-base">
                        <thead className="border-b border-slate-200 bg-slate-50 text-slate-800">
                          <tr>
                            {topic.symbolTable.headers.map((h) => (
                              <th key={h} className="px-4 py-3.5 font-bold whitespace-nowrap">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {topic.symbolTable.rows.map((row) => (
                            <tr key={row.name} className="hover:bg-slate-50/70">
                              <td className={`px-4 py-3.5 font-mono font-bold whitespace-nowrap ${theme.accentText}`}>
                                {row.name}
                              </td>
                              <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                                {row.shape}
                              </td>
                              <td className="px-4 py-3.5 text-slate-700">{row.role}</td>
                              <td className="px-4 py-3.5 font-mono text-slate-800">{row.sample}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* Pseudocode Block (Stage 1 Part 2B) */}
                {topic.codeBlock && (
                  <section className="space-y-3">
                    <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                      {topic.codeBlock.title}
                    </h2>
                    {topic.codeBlock.caption && (
                      <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
                        {topic.codeBlock.caption}
                      </p>
                    )}
                    <pre className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0B0D14] p-5 font-mono text-sm leading-relaxed text-cyan-200 sm:p-6 sm:text-base">
                      <code>{topic.codeBlock.code}</code>
                    </pre>
                  </section>
                )}

                {/* 3 Control Structures + Tracing + Trace Table (Stage 1 Part 3) */}
                {topic.controlStructures && (
                  <div className="space-y-6">
                    {topic.controlStructures.map((ctrl) => (
                      <section
                        key={ctrl.number}
                        className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6"
                      >
                        <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                          {ctrl.number}. {ctrl.title}
                        </h2>
                        <p className="mt-2 text-base leading-relaxed text-slate-700">
                          {ctrl.description}
                        </p>

                        {ctrl.exampleLine && (
                          <div className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 sm:text-base">
                            {ctrl.exampleLine}
                          </div>
                        )}

                        {ctrl.code && (
                          <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-[#0B0D14] p-4 font-mono text-sm leading-relaxed text-cyan-200 sm:text-base">
                            <code>{ctrl.code}</code>
                          </pre>
                        )}

                        {ctrl.traceSteps && (
                          <ol className="mt-4 space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950 sm:text-base">
                            {ctrl.traceSteps.map((step) => (
                              <li key={step} className="leading-relaxed">
                                {step}
                              </li>
                            ))}
                          </ol>
                        )}

                        {ctrl.traceTable && (
                          <div className="mt-4 space-y-3">
                            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                              <table className="w-full text-left text-sm sm:text-base tabular-nums">
                                <thead className="border-b border-slate-200 bg-slate-100 text-slate-800">
                                  <tr>
                                    {ctrl.traceTable.headers.map((h) => (
                                      <th key={h} className="px-4 py-3 font-bold whitespace-nowrap">
                                        {h}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 font-mono">
                                  {ctrl.traceTable.rows.map((row, rIdx) => (
                                    <tr key={rIdx} className="hover:bg-slate-50">
                                      {row.map((cell, cIdx) => (
                                        <td
                                          key={cIdx}
                                          className={`px-4 py-3 ${
                                            cIdx === row.length - 1
                                              ? 'font-extrabold text-amber-700'
                                              : 'text-slate-800'
                                          }`}
                                        >
                                          {cell}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                            <p className="text-sm font-semibold text-slate-800 sm:text-base">
                              {ctrl.traceTable.conclusion}
                            </p>
                          </div>
                        )}
                      </section>
                    ))}
                  </div>
                )}

                {/* Bubble Sort 1-Pass Walkthrough (Stage 1 Part 4) */}
                {topic.sortWalkthrough && (
                  <section className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50/60 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                        {topic.sortWalkthrough.introLabel}
                      </h2>
                      <div className="flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums">
                        <span className="text-slate-500">Awal:</span>
                        {topic.sortWalkthrough.initialArray.map((val, idx) => (
                          <span
                            key={idx}
                            className="inline-flex h-9 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-900"
                          >
                            {val}
                          </span>
                        ))}
                      </div>
                    </div>

                    <ol className="space-y-3">
                      {topic.sortWalkthrough.steps.map((st, idx) => (
                        <li
                          key={st.stepTitle}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 sm:text-base">
                              <span className={`font-mono ${theme.accentText}`}>
                                Langkah {idx + 1}:
                              </span>
                              <span>{st.stepTitle}</span>
                            </div>
                            <p className="mt-1 text-sm text-slate-600 sm:text-base">
                              {st.explanation}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs font-bold ${
                                st.swapped ? 'text-amber-700' : 'text-slate-500'
                              }`}
                            >
                              {st.swapped ? 'Ditukar →' : 'Tetap →'}
                            </span>
                            <div className="flex items-center gap-1.5 font-mono text-sm font-extrabold tabular-nums">
                              {st.resultArray.map((val, vIdx) => (
                                <span
                                  key={vIdx}
                                  className={`inline-flex h-9 w-10 items-center justify-center rounded-lg border ${
                                    idx === topic.sortWalkthrough!.steps.length - 1 &&
                                    vIdx === st.resultArray.length - 1
                                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                                      : 'border-slate-300 bg-slate-50 text-slate-900'
                                  }`}
                                >
                                  {val}
                                </span>
                              ))}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ol>

                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm leading-relaxed text-emerald-950 sm:text-base">
                      {topic.sortWalkthrough.conclusion}
                    </div>
                  </section>
                )}

                {/* Key Points (always shown cleanly; concise summary when rich custom blocks exist) */}
                <section>
                  <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                    {hasRichStage1CustomContent
                      ? 'Intisari Cepat untuk Diingat'
                      : 'Poin Penting untuk Diingat'}
                  </h2>
                  <ul className="mt-4 grid gap-4 xl:grid-cols-2">
                    {topic.keyPoints.map((pt, idx) => (
                      <li
                        key={pt}
                        className="flex items-baseline gap-4 rounded-xl border border-slate-200 bg-slate-50/70 px-5 py-4 text-base leading-relaxed text-slate-800 sm:text-lg sm:leading-relaxed"
                      >
                        <span
                          className={`font-mono text-sm font-bold tabular-nums shrink-0 sm:text-base ${theme.accentText}`}
                        >
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Concrete Example Block */}
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-6 py-5">
                  <div className="text-sm font-bold uppercase tracking-wide text-amber-900">
                    Contoh Penerapan di Soal
                  </div>
                  <p className="mt-2 font-mono text-base leading-relaxed text-amber-950 sm:text-lg sm:leading-relaxed">
                    {topic.example}
                  </p>
                </div>
              </div>
            )}

            {/* PAGE TYPE 3: QUICK REFERENCE TABLE */}
            {currentPage.kind === 'reference' && (
              <div className="mt-8 space-y-6">
                <p className="text-base leading-relaxed text-slate-700 sm:text-lg">
                  Pahami dan ingat ringkasan inti Stage {guide.stageNumber} di bawah ini sebelum
                  memulai—panduan materi tidak dapat dibuka selama permainan berlangsung.
                </p>

                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                  <table className="w-full text-left text-sm sm:text-base lg:text-lg">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-700">
                      <tr>
                        <th className="px-5 py-4 font-bold">{guide.referenceHeaders[0]}</th>
                        <th className="px-5 py-4 font-bold">{guide.referenceHeaders[1]}</th>
                        <th className="px-5 py-4 font-bold">{guide.referenceHeaders[2]}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {guide.referenceRows.map((row) => (
                        <tr key={row.label} className="hover:bg-slate-50/80">
                          <td
                            className={`px-5 py-4 font-mono font-bold whitespace-nowrap ${theme.accentText}`}
                          >
                            {row.label}
                          </td>
                          <td className="px-5 py-4 font-mono font-semibold text-slate-900 tabular-nums">
                            {row.meaning}
                          </td>
                          <td className="px-5 py-4 text-slate-700">{row.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PAGE TYPE 4: QUICK SELF-CHECK FLASHCARDS & READINESS CONFIRMATION */}
            {currentPage.kind === 'practice' && (
              <div className="mt-8 space-y-8">
                <section>
                  <div className="flex items-center gap-2.5 text-lg font-extrabold text-slate-900 sm:text-xl">
                    <BookOpen className={`h-5 w-5 shrink-0 ${theme.accentText}`} />
                    <span>Uji Ingatan 3 Soal Cepat (Klik Pertanyaan untuk Cek Jawaban)</span>
                  </div>
                  <div className="mt-4 space-y-4">
                    {guide.quickChecks.map((chk, idx) => {
                      const key = `${activeStage}_${idx}`;
                      const open = Boolean(revealedChecks[key]);
                      return (
                        <div
                          key={key}
                          className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-slate-300"
                        >
                          <button
                            type="button"
                            aria-expanded={open}
                            onClick={() => toggleCheck(key)}
                            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-bold text-slate-900 sm:px-6 sm:py-5 sm:text-lg"
                          >
                            <span>
                              {idx + 1}. {chk.question}
                            </span>
                            {open ? (
                              <ChevronUp className={`h-5 w-5 shrink-0 ${theme.accentText}`} />
                            ) : (
                              <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                            )}
                          </button>
                          {open && (
                            <div className="border-t border-slate-100 bg-emerald-50/70 px-5 py-4 text-base sm:px-6 sm:py-5 sm:text-lg">
                              <div className="flex items-center gap-2 font-bold text-emerald-800">
                                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                                <span>Jawaban: {chk.answer}</span>
                              </div>
                              <p className="mt-2 leading-relaxed text-slate-700">
                                {chk.explanation}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="rounded-2xl border border-amber-200 bg-amber-50/60 p-6 sm:p-7">
                  <div className="flex items-center gap-2.5 text-lg font-extrabold text-amber-900">
                    <Lightbulb className="h-5 w-5 shrink-0 text-amber-600" />
                    <span>Strategi Membuka Chest &amp; Boss Stage {guide.stageNumber}</span>
                  </div>
                  <ul className="mt-4 space-y-3 text-base leading-relaxed text-amber-950 sm:text-lg">
                    {guide.chestTips.map((tip) => (
                      <li key={tip} className="flex items-start gap-3">
                        <span aria-hidden="true" className="text-amber-600">
                          •
                        </span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {onPlayStage && (
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-5">
                    <div className="min-w-0 flex-1">
                      <div className="text-lg font-extrabold text-slate-900">
                        Siap menguji pemahaman di Stage {guide.stageNumber} tanpa melihat materi?
                      </div>
                      <p className="mt-1 text-sm text-slate-600 sm:text-base">
                        {canPlay
                          ? 'Konfirmasi bahwa kamu sudah memahami materi Stage ini. Selama di dalam arena, buku materi akan dikunci penuh.'
                          : `Selesaikan Stage ${guide.stageNumber - 1} dengan akun tersimpan untuk membuka Stage ini.`}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {!alreadyUnderstood && onConfirmUnderstood && (
                        <button
                          type="button"
                          onClick={handleMarkUnderstoodOnly}
                          className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100 whitespace-nowrap shrink-0"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          Tandai Paham
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={!canPlay}
                        data-confirm-play-stage="true"
                        onClick={handleConfirmAndPlay}
                        className={`inline-flex min-h-[48px] items-center gap-2 rounded-lg px-6 py-3 text-base font-bold text-white transition whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 ${theme.accentBg} ${theme.accentHoverBg}`}
                      >
                        <Play className="h-4 w-4 shrink-0 fill-current" />
                        {!canPlay
                          ? `Stage ${guide.stageNumber} Terkunci`
                          : alreadyUnderstood
                            ? `Mulai Stage ${guide.stageNumber}`
                            : `Saya Sudah Paham — Mulai Stage ${guide.stageNumber}`}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </article>

          {/* Full-Width Bottom Page-Flip Footer Bar */}
          <footer className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 px-5 py-4 backdrop-blur-sm sm:px-10 lg:px-14 xl:px-16">
            <div className="flex w-full items-center justify-between gap-3">
              <button
                type="button"
                disabled={!prevTarget}
                onClick={() => goAdjacent('prev')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 sm:px-5 sm:text-base whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="h-5 w-5 shrink-0" />
                <span>
                  {prevTarget?.changedStage
                    ? `Stage ${STAGE_STUDY_GUIDES[prevTarget.stageKey].stageNumber}`
                    : 'Sebelumnya'}
                </span>
              </button>

              {/* Page Number Indicators */}
              <div
                className="hidden items-center gap-1.5 sm:flex"
                aria-label="Navigasi nomor halaman"
              >
                {pages.map((pg, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => setPageIndex(idx)}
                      aria-label={`Buka halaman ${pg.pageNumber}: ${pg.shortTitle}`}
                      aria-current={active ? 'page' : undefined}
                      className={`h-9 min-w-[38px] rounded-lg px-2.5 font-mono text-sm font-bold transition tabular-nums ${
                        active
                          ? `${theme.accentBg} text-white`
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      {pg.pageNumber}
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-sm font-semibold text-slate-500 tabular-nums sm:hidden">
                {currentPage.pageNumber} / {currentPage.totalPages}
              </span>

              <button
                type="button"
                disabled={!nextTarget}
                onClick={() => goAdjacent('next')}
                className={`inline-flex min-h-[46px] items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:px-5 sm:text-base whitespace-nowrap shrink-0 ${theme.accentBg} ${theme.accentHoverBg}`}
              >
                <span>
                  {nextTarget?.changedStage
                    ? `Lanjut Stage ${STAGE_STUDY_GUIDES[nextTarget.stageKey].stageNumber}`
                    : 'Berikutnya'}
                </span>
                {nextTarget?.changedStage ? (
                  <ArrowRight className="h-5 w-5 shrink-0" />
                ) : (
                  <ChevronRight className="h-5 w-5 shrink-0" />
                )}
              </button>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

/**
 * Full-screen overlay alias kept for non-gameplay contexts if needed.
 */
export function StudyGuideModal(props: StudyGuidePageProps) {
  return <StudyGuidePage {...props} overlay />;
}
