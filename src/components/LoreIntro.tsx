// ============================================================
// RIFTBOUND: SLAYER CORPS — Lore Intro Prologue
// Sets up the Floating Islands (+2.400 m), Hero's Doctrine,
// MC's Drop Pod deployment & escape to land toward the Cave.
// ============================================================

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Rocket, SkipForward } from 'lucide-react';
import { PROLOGUE_CHAPTERS } from '../data/worldLore';

interface LoreIntroProps {
  onFinish: () => void;
}

export function LoreIntro({ onFinish }: LoreIntroProps) {
  const [idx, setIdx] = useState(0);
  const current = PROLOGUE_CHAPTERS[idx];
  const isLast = idx === PROLOGUE_CHAPTERS.length - 1;

  const next = () => {
    if (!isLast) {
      setIdx((prev) => prev + 1);
    } else {
      onFinish();
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') {
        e.preventDefault();
        if (idx < PROLOGUE_CHAPTERS.length - 1) {
          setIdx((prev) => prev + 1);
        } else {
          onFinish();
        }
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setIdx((prev) => Math.max(0, prev - 1));
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onFinish();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [idx, onFinish]);

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#070B14] px-4 py-8 text-slate-100 sm:px-8">
      {/* Subtle atmospheric vertical descent backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 50% 18%, rgba(56, 189, 248, 0.16), transparent 52%), radial-gradient(circle at 50% 92%, rgba(168, 85, 247, 0.14), transparent 48%)',
        }}
      />

      <div className="relative z-10 w-full max-w-3xl">
        {/* Top bar: Chapter counter + Skip */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="font-mono text-xs font-bold tracking-wider text-sky-400 tabular-nums">
            PROLOG DUNIA RIFTBOUND · {idx + 1} / {PROLOGUE_CHAPTERS.length}
          </div>
          <button
            type="button"
            onClick={onFinish}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-sky-400 hover:text-white whitespace-nowrap"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Lewati Prolog
          </button>
        </div>

        {/* Main Prologue Card */}
        <article className="rounded-2xl border border-slate-800 bg-[#0D1322]/95 p-6 shadow-2xl sm:p-9">
          {/* Altitude & Chapter Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <span className="font-mono text-xs font-bold tracking-wider text-amber-400 tabular-nums">
              {current.chapterCode}
            </span>
            <span className="text-xs font-medium text-slate-400">
              {current.altitudeLabel}
            </span>
          </div>

          <h1 className="mt-5 font-pixel text-sm leading-relaxed text-white sm:text-lg">
            {current.title}
          </h1>

          <p className="mt-5 text-base leading-relaxed text-slate-200 sm:text-lg">
            {current.body}
          </p>

          <div className="mt-6 rounded-xl border border-sky-500/30 bg-sky-950/35 px-4 py-3.5 text-sm font-medium text-sky-200">
            {current.highlight}
          </div>

          {/* Progress bar */}
          <div className="mt-7 flex items-center gap-2">
            {PROLOGUE_CHAPTERS.map((ch, i) => (
              <button
                key={ch.id}
                type="button"
                aria-label={`Buka bab prolog ${i + 1}`}
                onClick={() => setIdx(i)}
                className={`h-1.5 flex-1 rounded-sm transition-all ${
                  i === idx
                    ? 'bg-sky-400'
                    : i < idx
                      ? 'bg-sky-700'
                      : 'bg-slate-800 hover:bg-slate-700'
                }`}
              />
            ))}
          </div>

          {/* Controls */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => setIdx((prev) => Math.max(0, prev - 1))}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </button>

            <button
              type="button"
              onClick={next}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-sky-500/20 transition hover:bg-sky-400 whitespace-nowrap"
            >
              {isLast ? (
                <>
                  <Rocket className="h-4 w-4" />
                  Luncurkan Drop Pod ke Permukaan
                </>
              ) : (
                <>
                  Lanjut Cerita
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </article>

        <p className="mt-4 text-center text-xs text-slate-500">
          Tekan <span className="font-mono text-slate-300">Space / Enter</span> untuk lanjut atau{' '}
          <span className="font-mono text-slate-300">Esc</span> untuk langsung terjun ke Stage 1.
        </p>
      </div>
    </div>
  );
}
