// ============================================================
// RIFTBOUND: SLAYER CORPS — Full-Screen 9-Stage Depth Map & World Chronicle
// Crisp white educational layout:
//   - Floating Islands (+2.400 m) & Hero's Official Doctrine
//   - Vertical 9-Stage Descent Map (Stage 1 Surface 0 m -> Stage 9 -4.800 m)
//   - Opt-in Stage 9 Spoiler Reveal (Hero ↔ Abyssal Dragon Balance & Core Truth)
// ============================================================

import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  BookOpen,
  Cloud,
  Compass,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Mountain,
  ShieldAlert,
} from 'lucide-react';
import type { StageKey } from '../types';
import {
  ABYSSAL_TRUTH_CHRONICLE,
  FLOATING_ISLANDS_LAYER,
  WORLD_STAGE_LORE,
} from '../data/worldLore';

interface WorldLorePageProps {
  completedStages: StageKey[];
  isStagePlayable: (stage: StageKey) => boolean;
  onBack: () => void;
  onOpenStudyGuide: (stage: StageKey) => void;
  onPlayStage: (stage: StageKey) => void;
}

export function WorldLorePage({
  completedStages,
  isStagePlayable,
  onBack,
  onOpenStudyGuide,
  onPlayStage,
}: WorldLorePageProps) {
  const [revealTruth, setRevealTruth] = useState(false);

  return (
    <div className="min-h-[100dvh] w-full bg-[#F8FAFC] text-slate-900">
      {/* Top Sticky White Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              Kembali ke Lobi Riftbound
            </button>
          </div>
          <div className="font-mono text-xs font-bold text-sky-700 tabular-nums">
            PETA KEDALAMAN · +2.400 M → -4.800 M
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
        {/* Page Header */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-sky-700">
            <Layers className="h-4 w-4 shrink-0" />
            <span>Kronik Dunia &amp; Peta Penurunan 9 Stage</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Dari Pulau Terbang di Atas Awan hingga Ruang Segel Naga Abyssal
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Ikuti perjalanan MC setelah bergabung ke <strong className="text-slate-900">Slayer Corps</strong>,
            diterjunkan ke permukaan lewat <strong className="text-slate-900">Drop Pod</strong>,
            lalu memilih kabur ke darat untuk menelusuri <strong className="text-slate-900">Mulut Goa</strong> di
            akhir Stage 1 dan turun menembus terowongan bawah tanah hingga Stage 9. Saat ini{' '}
            <strong className="text-slate-900">Stage 1–5</strong> sudah dapat dimainkan beserta
            materi pembelajarannya (termasuk AI &amp; Cyber Security), sementara{' '}
            <strong className="text-slate-900">Stage 6–9</strong> memetakan lanjutan strata cerita
            untuk materi berikutnya.
          </p>
        </section>

        {/* Layer 0: Floating Islands Above the Clouds (+2.400 m) */}
        <section className="rounded-2xl border border-sky-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <Cloud className="h-5 w-5 text-sky-600" />
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                {FLOATING_ISLANDS_LAYER.name}
              </h2>
            </div>
            <span className="font-mono text-sm font-bold text-sky-700 tabular-nums">
              {FLOATING_ISLANDS_LAYER.altitudeLabel}
            </span>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Kondisi Manusia Saat Ini
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {FLOATING_ISLANDS_LAYER.summary}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Doktrin Resmi Slayer Corps
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {FLOATING_ISLANDS_LAYER.doctrineSummary}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-sky-700">
            <ArrowDown className="h-4 w-4" />
            <span>Peluncuran Drop Pod Slayer Corps ke Permukaan Tercemar (0 m)</span>
          </div>
        </section>

        {/* Vertical 9-Stage Descent Strata */}
        <section aria-labelledby="strata-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="strata-heading" className="text-lg font-bold text-slate-900 sm:text-xl">
                Peta Strata Penurunan (Stage 1 – Stage 9)
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                Stage 1 masih berada di permukaan darat; mulai Stage 2 hingga Stage 9 seluruh petualangan
                berlangsung di dalam terowongan dan gua bawah tanah.
              </p>
            </div>
            <div className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
              3 Stage Aktif · 6 Stage Lanjutan
            </div>
          </div>

          <div className="space-y-3">
            {WORLD_STAGE_LORE.map((stage) => {
              const stageKey = stage.stageKey;
              const isCleared = stageKey ? completedStages.includes(stageKey) : false;
              const canPlay = stageKey ? isStagePlayable(stageKey) : false;

              return (
                <article
                  key={stage.stageNumber}
                  className={`rounded-xl border bg-white p-5 shadow-sm transition ${
                    stage.playableNow
                      ? 'border-slate-200 hover:border-sky-300'
                      : 'border-slate-200/90 bg-slate-50/70'
                  }`}
                >
                  <div className="grid gap-4 lg:grid-cols-12">
                    {/* Depth & Stage Identity Column */}
                    <div className="lg:col-span-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 lg:block">
                        <div
                          className="font-mono text-xs font-bold uppercase tracking-wider tabular-nums whitespace-nowrap shrink-0"
                          style={{ color: stage.accentHex }}
                        >
                          STAGE {stage.stageNumber} · {stage.depthLabel}
                        </div>
                        <div className="text-xs font-semibold text-slate-500 lg:mt-1">
                          {stage.playableNow
                            ? isCleared
                              ? 'Sudah Diselesaikan'
                              : canPlay
                                ? 'Siap Dimainkan'
                                : 'Terkunci (Selesaikan Stage Sebelumnya)'
                            : 'Materi Berikutnya (Segera Hadir)'}
                        </div>
                      </div>

                      <h3 className="mt-2 text-base font-bold text-slate-900">{stage.title}</h3>

                      <div className="mt-2 flex items-start gap-1.5 text-xs text-slate-600">
                        <Mountain className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span>{stage.environmentLabel}</span>
                      </div>
                    </div>

                    {/* Lore & Discovery Column */}
                    <div className="space-y-2.5 lg:col-span-6">
                      <p className="text-sm leading-relaxed text-slate-700">{stage.loreSummary}</p>

                      <div className="grid gap-2.5 border-t border-slate-100 pt-2.5 sm:grid-cols-2">
                        <div className="text-xs leading-relaxed text-slate-600">
                          <span className="font-bold text-slate-800">Keyakinan MC: </span>
                          {stage.mcBelief}
                        </div>
                        <div className="text-xs leading-relaxed text-slate-600">
                          <span className="font-bold text-slate-800">Petunjuk Ditemukan: </span>
                          {stage.clueFound}
                        </div>
                      </div>
                    </div>

                    {/* Exit Landmark & Actions Column */}
                    <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-3 lg:col-span-3 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                      <div className="space-y-1.5 text-xs">
                        <div>
                          <span className="font-semibold text-slate-500">Akhir Stage:</span>{' '}
                          <span className="font-bold text-slate-800">{stage.exitLandmark}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-500">Materi:</span>{' '}
                          <span className="text-slate-700">{stage.informaticsTopic}</span>
                        </div>
                      </div>

                      {stage.playableNow && stageKey ? (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenStudyGuide(stageKey)}
                            className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 whitespace-nowrap"
                          >
                            <BookOpen className="h-3.5 w-3.5 shrink-0" />
                            Materi
                          </button>
                          <button
                            type="button"
                            disabled={!canPlay}
                            onClick={() => onPlayStage(stageKey)}
                            className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 whitespace-nowrap"
                          >
                            {canPlay ? (
                              <>
                                <Compass className="h-3.5 w-3.5 shrink-0" />
                                Main
                              </>
                            ) : (
                              <>
                                <Lock className="h-3.5 w-3.5 shrink-0" />
                                Kunci
                              </>
                            )}
                          </button>
                        </div>
                      ) : (
                        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-center text-xs font-semibold text-slate-500">
                          Terbuka pada Pembaruan Materi Berikutnya
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Stage 9 Full Truth Revelation (Opt-In Spoiler Toggle) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-rose-700">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>Arsip Rahasia Stage 9 · -4.800 m (Spoiler Cerita)</span>
              </div>
              <h2 className="mt-1.5 text-lg font-bold text-slate-900 sm:text-xl">
                {ABYSSAL_TRUTH_CHRONICLE.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {ABYSSAL_TRUTH_CHRONICLE.spoilerWarning}
              </p>
            </div>

            <button
              type="button"
              data-reveal-truth="true"
              onClick={() => setRevealTruth((v) => !v)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                revealTruth
                  ? 'border border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {revealTruth ? (
                <>
                  <EyeOff className="h-4 w-4" />
                  Sembunyikan Rahasia Stage 9
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  Buka Rahasia Stage 9 (200 Tahun Lalu)
                </>
              )}
            </button>
          </div>

          {revealTruth && (
            <div className="mt-6 space-y-5 border-t border-slate-200 pt-6">
              {/* Contrast: Official Doctrine vs True History */}
              <div className="grid gap-4 md:grid-cols-2">
                {ABYSSAL_TRUTH_CHRONICLE.doctrineVsTruth.map((item, i) => (
                  <div
                    key={item.label}
                    className={`rounded-xl border p-4 ${
                      i === 0
                        ? 'border-amber-200 bg-amber-50/60'
                        : 'border-rose-200 bg-rose-50/60'
                    }`}
                  >
                    <div
                      className={`text-xs font-bold uppercase tracking-wider ${
                        i === 0 ? 'text-amber-800' : 'text-rose-800'
                      }`}
                    >
                      {item.label}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-800">{item.text}</p>
                  </div>
                ))}
              </div>

              {/* 4 Narrative Pillars of the Broken Balance of Nature */}
              <div className="grid gap-4 md:grid-cols-2">
                {ABYSSAL_TRUTH_CHRONICLE.pillars.map((pillar) => (
                  <article
                    key={pillar.title}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <h3 className="text-sm font-bold text-slate-900">{pillar.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{pillar.body}</p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
