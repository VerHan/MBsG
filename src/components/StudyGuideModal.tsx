// ============================================================
// RIFTBOUND: SLAYER CORPS — Interactive Per-Stage Study Guide
// Shows the exact Informatics concepts, reference tables, and
// quick-check flashcards students need to master to open chests.
// ============================================================

import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Play,
  X,
} from 'lucide-react';
import type { StageKey } from '../types';
import { STAGE_GUIDE_ORDER, STAGE_STUDY_GUIDES } from '../data/studyGuides';

interface StudyGuideModalProps {
  initialStage: StageKey;
  onClose: () => void;
  /** Optional action to jump directly into the viewed stage (used from TitleScreen) */
  onPlayStage?: (stageKey: StageKey) => void;
  /** Lock status helper so disabled stages cannot be launched from the guide */
  isStagePlayable?: (stageKey: StageKey) => boolean;
  /** Label for the close button (e.g., "Lanjutkan Permainan" when opened in-game) */
  closeLabel?: string;
}

export function StudyGuideModal({
  initialStage,
  onClose,
  onPlayStage,
  isStagePlayable,
  closeLabel = 'Tutup Panduan',
}: StudyGuideModalProps) {
  const [activeStage, setActiveStage] = useState<StageKey>(initialStage);
  const [revealedChecks, setRevealedChecks] = useState<Record<string, boolean>>({});

  const guide = STAGE_STUDY_GUIDES[activeStage];
  const canPlay = onPlayStage ? (isStagePlayable ? isStagePlayable(activeStage) : true) : false;

  const toggleCheck = (key: string) => {
    setRevealedChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Panduan Materi ${guide.stageTitle}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080E]/85 p-3 sm:p-5"
    >
      <div className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-700/80 bg-[#0E131F] text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-sky-400">
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>Panduan Materi Riftbound</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-slate-400">Bekal Membuka 30 Chest Soal</span>
            </div>
            <h2 className="mt-1 text-lg font-bold tracking-tight text-white sm:text-xl">
              {guide.stageTitle}: {guide.subjectTopic}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan materi"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Stage Selector Tabs */}
        <div className="border-b border-slate-800 bg-[#0B0F19] px-5 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Pilih stage materi">
            {STAGE_GUIDE_ORDER.map((stageKey) => {
              const item = STAGE_STUDY_GUIDES[stageKey];
              const isActive = stageKey === activeStage;
              return (
                <button
                  key={stageKey}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveStage(stageKey)}
                  className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-sky-500 text-slate-950 shadow-sm'
                      : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  Stage {item.stageNumber}: {item.subjectTopic}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Study Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Stage Overview Strip */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
            <p className="text-sm leading-relaxed text-slate-200">{guide.intro}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
              <span>
                <strong className="text-slate-200">Target Chest:</strong> {guide.chestMission}
              </span>
              <span aria-hidden="true" className="hidden text-slate-700 sm:inline">
                ·
              </span>
              <span>
                <strong className="text-slate-200">Boss Stage:</strong> {guide.bossNote}
              </span>
            </div>
          </div>

          {/* 4 Core Concept Blocks */}
          <div>
            <h3 className="mb-3 text-sm font-bold text-white">Materi Inti yang Wajib Dikuasai</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {guide.topics.map((topic) => (
                <section
                  key={topic.title}
                  className="flex flex-col rounded-lg border border-slate-800 bg-[#121826] p-4"
                >
                  <h4 className="text-sm font-bold text-sky-300">{topic.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{topic.summary}</p>
                  <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-200">
                    {topic.keyPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-3">
                    <div className="rounded-md border border-slate-800 bg-[#0B0F19] px-3 py-2 font-mono text-[11px] leading-relaxed text-amber-300">
                      Contoh: {topic.example}
                    </div>
                  </div>
                </section>
              ))}
            </div>
          </div>

          {/* Quick Reference Table */}
          <div>
            <h3 className="mb-3 text-sm font-bold text-white">{guide.referenceTitle}</h3>
            <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#121826]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 bg-[#0B0F19] text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">{guide.referenceHeaders[0]}</th>
                    <th className="px-4 py-2.5 font-semibold">{guide.referenceHeaders[1]}</th>
                    <th className="px-4 py-2.5 font-semibold">{guide.referenceHeaders[2]}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {guide.referenceRows.map((row) => (
                    <tr key={row.label} className="hover:bg-slate-800/30">
                      <td className="px-4 py-2.5 font-mono font-semibold text-sky-300 whitespace-nowrap">
                        {row.label}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-100 tabular-nums">
                        {row.meaning}
                      </td>
                      <td className="px-4 py-2.5 text-slate-400">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Interactive Quick Self-Check Flashcards */}
          <div>
            <h3 className="mb-3 text-sm font-bold text-white">
              Uji Cepat Pemahaman (Klik untuk Cek Jawaban)
            </h3>
            <div className="space-y-2.5">
              {guide.quickChecks.map((chk, idx) => {
                const key = `${activeStage}_${idx}`;
                const open = Boolean(revealedChecks[key]);
                return (
                  <div
                    key={key}
                    className="rounded-lg border border-slate-800 bg-[#121826] transition hover:border-slate-700"
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => toggleCheck(key)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-semibold text-slate-100 sm:text-sm"
                    >
                      <span>
                        {idx + 1}. {chk.question}
                      </span>
                      {open ? (
                        <ChevronUp className="h-4 w-4 shrink-0 text-sky-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                      )}
                    </button>
                    {open && (
                      <div className="border-t border-slate-800 bg-[#0B0F19] px-4 py-3 text-xs">
                        <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>Jawaban: {chk.answer}</span>
                        </div>
                        <p className="mt-1 leading-relaxed text-slate-300">{chk.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chest & Combat Tips */}
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <Lightbulb className="h-4 w-4 shrink-0" />
              <span>Tips Membuka Chest &amp; Strategi Stage {guide.stageNumber}</span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-200">
              {guide.chestTips.map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <span aria-hidden="true" className="text-amber-400">
                    •
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-[#0B0F19] px-5 py-3.5 sm:px-6">
          <span className="text-xs text-slate-400">
            Panduan ini juga dapat dibuka kapan saja saat bermain lewat tombol <strong className="text-slate-200">MATERI</strong> di layar atas.
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
            >
              {closeLabel}
            </button>
            {onPlayStage && (
              <button
                type="button"
                disabled={!canPlay}
                onClick={() => {
                  onClose();
                  onPlayStage(activeStage);
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 whitespace-nowrap shrink-0"
              >
                <Play className="h-3.5 w-3.5 shrink-0" />
                {canPlay
                  ? `Mainkan Stage ${guide.stageNumber}`
                  : `Stage ${guide.stageNumber} Terkunci`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
