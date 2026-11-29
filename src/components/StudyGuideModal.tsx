// ============================================================
// RIFTBOUND: SLAYER CORPS — Full-Screen Multi-Page Study Book
// Replaces cramped single-page instructions with a full-screen
// digital textbook broken into focused, bite-sized pages per
// Stage (Stage 1: Amber, Stage 2: Sky, Stage 3: Violet) with
// interactive visual diagrams, reference tables & flashcards.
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
  Lightbulb,
  Lock,
  Play,
} from 'lucide-react';
import type { StageKey } from '../types';
import {
  buildStagePages,
  getAdjacentPageTarget,
  STAGE_GUIDE_ORDER,
  STAGE_STUDY_GUIDES,
  STAGE_STUDY_THEMES,
} from '../data/studyGuides';
import { StudyVisualDiagram } from './StudyVisualDiagram';

export interface StudyGuidePageProps {
  initialStage: StageKey;
  onClose: () => void;
  /** Optional action to jump directly into the viewed stage */
  onPlayStage?: (stageKey: StageKey) => void;
  /** Lock status helper so disabled stages cannot be launched from the guide */
  isStagePlayable?: (stageKey: StageKey) => boolean;
  /** Label for the top-left Back button (e.g. "Kembali ke Riftbound" or "Lanjutkan Permainan") */
  closeLabel?: string;
  /** When opened inside active gameplay canvas, render as a full-screen fixed layer */
  overlay?: boolean;
}

export function StudyGuidePage({
  initialStage,
  onClose,
  onPlayStage,
  isStagePlayable,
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

  // Keyboard arrow navigation (Left / Right to flip pages)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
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

  return (
    <div
      className={wrapperClass}
      role={overlay ? 'dialog' : undefined}
      aria-modal={overlay ? true : undefined}
      aria-label={`Panduan Materi Riftbound — ${guide.stageTitle}`}
    >
      {/* Clean Full-Screen 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          {/* Zone 1: Back button */}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>{closeLabel}</span>
          </button>

          {/* Zone 2: Per-Stage Book Switcher (scales cleanly when Stage 4+ are added) */}
          <nav
            role="tablist"
            aria-label="Pilih buku materi per stage"
            className="hidden items-center gap-1 rounded-lg bg-slate-100 p-1 md:flex"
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
                  className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Stage {item.stageNumber} · {item.subjectTopic.split(',')[0].split('&')[0].trim()}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            {onPlayStage ? (
              <button
                type="button"
                disabled={!canPlay}
                onClick={() => onPlayStage(activeStage)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold text-white transition whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 ${theme.accentBg} ${theme.accentHoverBg}`}
              >
                {canPlay ? (
                  <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                ) : (
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>
                  {canPlay
                    ? `Mainkan Stage ${guide.stageNumber}`
                    : `Stage ${guide.stageNumber} Terkunci`}
                </span>
              </button>
            ) : (
              <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums whitespace-nowrap">
                Halaman {currentPage.pageNumber}/{currentPage.totalPages}
              </span>
            )}
          </div>
        </div>

        {/* Mobile Stage Tabs (visible below md) */}
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-2 md:hidden">
          <div
            role="tablist"
            aria-label="Pilih buku materi per stage mobile"
            className="flex items-center gap-1.5 overflow-x-auto"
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
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                    isActive
                      ? `${theme.accentBg} text-white`
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Stage {item.stageNumber}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Full-Screen 2-Column Workbook Body */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row">
        {/* Left Sidebar — Table of Contents for Active Stage */}
        <aside className="border-b border-slate-200 bg-[#F8FAFC] px-4 py-4 lg:w-80 lg:shrink-0 lg:border-b-0 lg:border-r lg:px-6 lg:py-7">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            <span className={theme.accentText}>Buku Materi · Stage {guide.stageNumber}</span>
            <span className="font-mono text-slate-500 tabular-nums">
              {currentPage.pageNumber} / {currentPage.totalPages}
            </span>
          </div>
          <h2 className="mt-1 text-base font-extrabold tracking-tight text-slate-900">
            {guide.subjectTopic}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">{theme.label}</p>

          {/* Thin Reading Progress Bar */}
          <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full transition-all duration-200 ${theme.progressBarBg}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Desktop Numbered Page List */}
          <nav
            aria-label={`Daftar halaman Stage ${guide.stageNumber}`}
            className="mt-5 hidden space-y-1 lg:block"
          >
            {pages.map((page, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => setPageIndex(idx)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full items-baseline gap-3 rounded-lg px-3 py-2.5 text-left text-xs transition ${
                    active
                      ? 'bg-white font-bold text-slate-900 shadow-sm ring-1 ring-slate-200'
                      : 'font-medium text-slate-600 hover:bg-white/70 hover:text-slate-900'
                  }`}
                >
                  <span
                    className={`font-mono text-[11px] font-bold tabular-nums shrink-0 ${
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
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
            {pages.map((page, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => setPageIndex(idx)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[38px] rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition whitespace-nowrap shrink-0 tabular-nums ${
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

          {/* Quiet Stage Roadmap Note (Desktop) */}
          <div className="mt-8 hidden border-t border-slate-200 pt-4 text-[11px] leading-relaxed text-slate-500 lg:block">
            <strong className="text-slate-700">Riftbound: Slayer Corps</strong> saat ini memuat
            materi Stage 1 sampai Stage 3. Struktur buku ini siap ditambah materi Stage baru
            berikutnya.
          </div>
        </aside>

        {/* Right Full-Height Single-Page Reading Canvas */}
        <main className="flex flex-1 flex-col justify-between bg-white">
          <article
            key={currentPage.id}
            className="mx-auto w-full max-w-3xl flex-1 px-5 py-7 sm:px-10 sm:py-10"
          >
            {/* Clean Unboxed Page Kicker */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span className={`font-semibold ${theme.accentText}`}>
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
              className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              {currentPage.heading}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">{currentPage.subtitle}</p>

            {/* PAGE TYPE 1: STAGE OVERVIEW */}
            {currentPage.kind === 'overview' && (
              <div className="mt-7 space-y-6">
                <div className={`rounded-xl border p-5 sm:p-6 ${theme.accentBorder} ${theme.accentSoftBg}`}>
                  <p className="text-sm leading-relaxed text-slate-800 sm:text-base">
                    {guide.intro}
                  </p>
                </div>

                {/* Hairline Mission Summary */}
                <dl className="grid gap-4 border-y border-slate-200 py-5 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Target Chest Soal</dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900">
                      {guide.chestMission}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Penjaga Boss Stage</dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900">{guide.bossNote}</dd>
                  </div>
                </dl>

                {/* Clickable Chapter Map for this Stage */}
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Daftar Bab yang Akan Dipelajari di Stage {guide.stageNumber}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Pilih bab di bawah atau klik tombol Halaman Berikutnya untuk membaca satu per
                    satu.
                  </p>
                  <ol className="mt-3 divide-y divide-slate-100 border-y border-slate-200">
                    {pages.slice(1).map((pg, offset) => (
                      <li key={pg.id}>
                        <button
                          type="button"
                          onClick={() => setPageIndex(offset + 1)}
                          className="group flex w-full items-center justify-between gap-3 py-3 text-left transition hover:bg-slate-50"
                        >
                          <div className="flex items-baseline gap-3">
                            <span className={`font-mono text-xs font-bold tabular-nums ${theme.accentText}`}>
                              Hal {pg.pageNumber}
                            </span>
                            <span className="text-sm font-semibold text-slate-800 group-hover:text-slate-950">
                              {pg.shortTitle}
                            </span>
                          </div>
                          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-700" />
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            {/* PAGE TYPE 2: INDIVIDUAL CONCEPT LESSON (ONE FOCUSED TOPIC PER PAGE) */}
            {currentPage.kind === 'lesson' && currentPage.topic && (
              <div className="mt-7 space-y-6">
                <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
                  {currentPage.topic.summary}
                </p>

                {/* Distinct Interactive/Visual Schematic Diagram per Stage & Lesson */}
                <StudyVisualDiagram
                  stageKey={activeStage}
                  lessonIndex={currentPage.lessonIndex ?? 0}
                />

                {/* Focused Key Points */}
                <section>
                  <h2 className="text-sm font-bold text-slate-900">Poin Penting untuk Diingat</h2>
                  <ul className="mt-3 space-y-3">
                    {currentPage.topic.keyPoints.map((pt, idx) => (
                      <li
                        key={pt}
                        className="flex items-baseline gap-3 rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm leading-relaxed text-slate-800"
                      >
                        <span
                          className={`font-mono text-xs font-bold tabular-nums shrink-0 ${theme.accentText}`}
                        >
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Concrete Example Block */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3.5">
                  <div className="text-xs font-bold text-amber-900">Contoh Penerapan di Soal</div>
                  <p className="mt-1 font-mono text-xs leading-relaxed text-amber-950 sm:text-sm">
                    {currentPage.topic.example}
                  </p>
                </div>
              </div>
            )}

            {/* PAGE TYPE 3: QUICK REFERENCE TABLE */}
            {currentPage.kind === 'reference' && (
              <div className="mt-7 space-y-5">
                <p className="text-sm leading-relaxed text-slate-600">
                  Gunakan tabel ringkas ini untuk memeriksa konsep inti Stage {guide.stageNumber}{' '}
                  secara cepat sebelum membuka chest soal.
                </p>

                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{guide.referenceHeaders[0]}</th>
                        <th className="px-4 py-3 font-semibold">{guide.referenceHeaders[1]}</th>
                        <th className="px-4 py-3 font-semibold">{guide.referenceHeaders[2]}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {guide.referenceRows.map((row) => (
                        <tr key={row.label} className="hover:bg-slate-50/80">
                          <td
                            className={`px-4 py-3 font-mono font-bold whitespace-nowrap ${theme.accentText}`}
                          >
                            {row.label}
                          </td>
                          <td className="px-4 py-3 font-mono font-semibold text-slate-900 tabular-nums">
                            {row.meaning}
                          </td>
                          <td className="px-4 py-3 text-slate-600">{row.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PAGE TYPE 4: QUICK SELF-CHECK FLASHCARDS & BOSS TIPS */}
            {currentPage.kind === 'practice' && (
              <div className="mt-7 space-y-6">
                <section>
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <BookOpen className={`h-4 w-4 shrink-0 ${theme.accentText}`} />
                    <span>Latihan 3 Soal Cepat (Klik Pertanyaan untuk Membuka Jawaban)</span>
                  </div>
                  <div className="mt-3 space-y-3">
                    {guide.quickChecks.map((chk, idx) => {
                      const key = `${activeStage}_${idx}`;
                      const open = Boolean(revealedChecks[key]);
                      return (
                        <div
                          key={key}
                          className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-slate-300"
                        >
                          <button
                            type="button"
                            aria-expanded={open}
                            onClick={() => toggleCheck(key)}
                            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-semibold text-slate-900"
                          >
                            <span>
                              {idx + 1}. {chk.question}
                            </span>
                            {open ? (
                              <ChevronUp className={`h-4 w-4 shrink-0 ${theme.accentText}`} />
                            ) : (
                              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                            )}
                          </button>
                          {open && (
                            <div className="border-t border-slate-100 bg-emerald-50/70 px-4 py-3.5 text-xs sm:text-sm">
                              <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                <span>Jawaban: {chk.answer}</span>
                              </div>
                              <p className="mt-1 leading-relaxed text-slate-700">
                                {chk.explanation}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
                    <Lightbulb className="h-4 w-4 shrink-0 text-amber-600" />
                    <span>Strategi Membuka Chest &amp; Boss Stage {guide.stageNumber}</span>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-amber-950 sm:text-sm">
                    {guide.chestTips.map((tip) => (
                      <li key={tip} className="flex items-start gap-2.5">
                        <span aria-hidden="true" className="text-amber-600">
                          •
                        </span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {onPlayStage && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4">
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        Siap menguji pemahaman di Stage {guide.stageNumber}?
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {canPlay
                          ? 'Seluruh halaman materi Stage ini sudah selesai dibaca. Langsung masuk ke arena!'
                          : `Selesaikan Stage ${guide.stageNumber - 1} dengan akun tersimpan untuk membuka Stage ini.`}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!canPlay}
                      onClick={() => onPlayStage(activeStage)}
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold text-white transition whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 ${theme.accentBg} ${theme.accentHoverBg}`}
                    >
                      <Play className="h-4 w-4 shrink-0 fill-current" />
                      {canPlay
                        ? `Mulai Stage ${guide.stageNumber}`
                        : `Stage ${guide.stageNumber} Terkunci`}
                    </button>
                  </div>
                )}
              </div>
            )}
          </article>

          {/* Bottom Page-Flip Footer Bar */}
          <footer className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 px-4 py-3.5 backdrop-blur-sm sm:px-10">
            <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
              <button
                type="button"
                disabled={!prevTarget}
                onClick={() => goAdjacent('prev')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="h-4 w-4 shrink-0" />
                <span>
                  {prevTarget?.changedStage
                    ? `Stage ${STAGE_STUDY_GUIDES[prevTarget.stageKey].stageNumber}`
                    : 'Sebelumnya'}
                </span>
              </button>

              {/* Compact Page Number Indicators */}
              <div
                className="hidden items-center gap-1 sm:flex"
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
                      className={`h-8 min-w-[32px] rounded-md px-2 font-mono text-xs font-bold transition tabular-nums ${
                        active
                          ? `${theme.accentBg} text-white`
                          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      {pg.pageNumber}
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums sm:hidden">
                {currentPage.pageNumber} / {currentPage.totalPages}
              </span>

              <button
                type="button"
                disabled={!nextTarget}
                onClick={() => goAdjacent('next')}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold text-white transition disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:text-sm whitespace-nowrap shrink-0 ${theme.accentBg} ${theme.accentHoverBg}`}
              >
                <span>
                  {nextTarget?.changedStage
                    ? `Lanjut Stage ${STAGE_STUDY_GUIDES[nextTarget.stageKey].stageNumber}`
                    : 'Berikutnya'}
                </span>
                {nextTarget?.changedStage ? (
                  <ArrowRight className="h-4 w-4 shrink-0" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0" />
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
 * Full-screen overlay alias used when opening Panduan Materi mid-game
 * inside GameCanvas without unmounting the active canvas state.
 */
export function StudyGuideModal(props: StudyGuidePageProps) {
  return <StudyGuidePage {...props} overlay />;
}
