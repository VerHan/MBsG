// ============================================================
// RIFTBOUND: SLAYER CORPS — Slayer Helm Decryption Terminal
// Diegetic educational puzzle modal reading from puzzles.json
// Prioritizes unseen questions and logs every student attempt.
// ============================================================

import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Cpu, Heart, ShieldAlert, XCircle } from 'lucide-react';
import type { PuzzleQuestion, StudentAnswerLog } from '../types';
import type { PuzzleRequest } from '../engine/GameEngine';
import { selectStagePuzzlePool } from '../engine/progressionRules';
import puzzleBank from '../data/puzzles.json';

interface PuzzleModalProps {
  request: PuzzleRequest;
  stageNumber: 1 | 2 | 3;
  answeredPuzzleIds?: string[];
  hp?: number;
  maxHp?: number;
  nearbyDanger?: boolean;
  onComplete: (
    interactableId: string,
    success: boolean,
    stats: { attempted: number; correct: number; logs: StudentAnswerLog[] }
  ) => void;
  onClose: () => void;
}

export function PuzzleModal({
  request,
  stageNumber,
  answeredPuzzleIds = [],
  hp = 150,
  maxHp = 150,
  nearbyDanger = false,
  onComplete,
  onClose,
}: PuzzleModalProps) {
  const questions = useMemo(() => {
    const all = (puzzleBank.questions ?? []) as PuzzleQuestion[];
    const { primary, fallback } = selectStagePuzzlePool(all, stageNumber);

    const filterTrigger = (list: PuzzleQuestion[]) => {
      const matched = list.filter((q) => q.usedIn.includes(request.trigger));
      return matched.length > 0 ? matched : list;
    };

    const primaryPool = filterTrigger(primary.length > 0 ? primary : all);
    const fallbackPool = filterTrigger(fallback);

    const shuffle = (arr: PuzzleQuestion[]) => [...arr].sort(() => Math.random() - 0.5);

    // Prioritize unseen questions from this stage's primary part, then unseen fallback, then seen
    const primaryUnseen = shuffle(primaryPool.filter((q) => !answeredPuzzleIds.includes(q.id)));
    const fallbackUnseen = shuffle(fallbackPool.filter((q) => !answeredPuzzleIds.includes(q.id)));
    const primarySeen = shuffle(primaryPool.filter((q) => answeredPuzzleIds.includes(q.id)));
    const fallbackSeen = shuffle(fallbackPool.filter((q) => answeredPuzzleIds.includes(q.id)));

    return [...primaryUnseen, ...fallbackUnseen, ...primarySeen, ...fallbackSeen].slice(
      0,
      Math.max(1, request.questionsRequired)
    );
  }, [request, stageNumber, answeredPuzzleIds]);

  const [stepIndex, setStepIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [inputReady, setInputReady] = useState(false);
  const openedAtRef = useRef<number>(performance.now());
  const logsRef = useRef<StudentAnswerLog[]>([]);

  // Guard against mobile ghost-clicks (e.g. lifting finger from AKSI button
  // right after PuzzleModal mounts over the same coordinates and auto-clicking Option A)
  useEffect(() => {
    setInputReady(false);
    openedAtRef.current = performance.now();
    const timer = window.setTimeout(() => {
      setInputReady(true);
    }, 380);
    return () => window.clearTimeout(timer);
  }, [request.interactableId, stepIndex]);

  const current = questions[stepIndex];
  const answered = selected !== null;
  const isCorrect = answered && current && selected === current.correctIndex;

  const handleSelect = (idx: number) => {
    if (!inputReady || performance.now() - openedAtRef.current < 360) return;
    if (answered || !current) return;
    setSelected(idx);
    const ok = idx === current.correctIndex;
    if (ok) setCorrectCount((c) => c + 1);
    logsRef.current.push({
      questionId: current.id,
      category: current.category,
      difficulty: current.difficulty,
      correct: ok,
      timestamp: Date.now(),
    });
  };

  const handleContinue = () => {
    if (!answered) return;
    if (!isCorrect) {
      onComplete(request.interactableId, false, {
        attempted: stepIndex + 1,
        correct: correctCount,
        logs: [...logsRef.current],
      });
      return;
    }

    if (stepIndex + 1 < questions.length) {
      setStepIndex((s) => s + 1);
      setSelected(null);
    } else {
      onComplete(request.interactableId, true, {
        attempted: questions.length,
        correct: correctCount,
        logs: [...logsRef.current],
      });
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!answered && inputReady && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
        const idx = Number(e.code.replace('Digit', '')) - 1;
        if (current && idx >= 0 && idx < current.options.length) handleSelect(idx);
      } else if (answered && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        handleContinue();
      } else if (e.code === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!current) return null;

  const hpPct = Math.max(0, Math.min(100, (hp / Math.max(1, maxHp)) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-abyss-950/55 p-3 sm:p-4"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className={`max-h-[92dvh] w-full max-w-xl overflow-y-auto border-2 bg-abyss-900/95 p-4 sm:p-5 shadow-2xl scanlines ${
          nearbyDanger ? 'border-slayer-red' : 'border-mana-cyan'
        } ${!inputReady ? 'pointer-events-none' : ''}`}
      >
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-ancient-stone pb-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-mana-cyan">
            <Cpu className="h-4 w-4 shrink-0" />
            <span>SLAYER HELM · {request.title}</span>
          </div>
          <div className="flex items-center gap-2 text-[10px]">
            <span className="border border-mana-purple/60 bg-mana-purple/10 px-2 py-0.5 uppercase text-mana-purple">
              {current.category} · {current.difficulty}
            </span>
            <span className="text-slate-400 tabular-nums">
              Soal {stepIndex + 1}/{questions.length}
            </span>
          </div>
        </div>

        {/* Live Arena Warning & Real-Time HP Bar (NO PAUSE!) */}
        <div
          className={`mb-3 flex flex-wrap items-center justify-between gap-2 border px-2.5 py-1.5 text-[11px] tabular-nums ${
            nearbyDanger
              ? 'border-slayer-red/80 bg-slayer-red/15 text-rose-200 animate-pulse'
              : 'border-amber-500/50 bg-amber-500/10 text-amber-200'
          }`}
        >
          <span className="flex items-center gap-1.5 font-bold">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            {nearbyDanger
              ? 'AWAS! MUSUH MENDEKAT — SEGERA JAWAB ATAU TUTUP!'
              : 'LIVE ARENA · Musuh tetap aktif (Tidak Pause)'}
          </span>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 font-bold text-white">
              <Heart className="h-3 w-3 text-slayer-red" />
              {Math.round(hp)}/{Math.round(maxHp)}
            </span>
            <div className="h-2 w-16 border border-ancient-stone bg-abyss-950">
              <div
                className="h-full bg-gradient-to-r from-slayer-red to-slayer-orange transition-all duration-100"
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>
        </div>

        <p className="mb-3.5 text-sm font-semibold leading-relaxed text-white">
          {current.question}
        </p>

        <div className={`space-y-2 ${!inputReady ? 'pointer-events-none' : ''}`}>
          {current.options.map((opt, idx) => {
            const label = String.fromCharCode(65 + idx);
            let style =
              'border-ancient-stone bg-abyss-950/90 text-slate-200 hover:border-mana-cyan';
            if (answered) {
              if (idx === current.correctIndex) {
                style = 'border-loot-green bg-loot-green/15 text-loot-green';
              } else if (idx === selected) {
                style = 'border-slayer-red bg-slayer-red/15 text-slayer-red';
              } else {
                style = 'border-ancient-stone/50 bg-abyss-950/40 text-slate-500';
              }
            }
            return (
              <button
                key={idx}
                type="button"
                disabled={answered || !inputReady}
                onClick={() => handleSelect(idx)}
                className={`min-h-[44px] flex w-full items-center gap-3 border px-3.5 py-2.5 text-left text-xs transition ${style}`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-current font-bold">
                  {label}
                </span>
                <span className="flex-1">{opt}</span>
                <span className="hidden sm:inline text-[10px] opacity-50">[{idx + 1}]</span>
              </button>
            );
          })}
        </div>

        {answered && (
          <div
            className={`mt-4 border p-3 text-xs ${
              isCorrect
                ? 'border-loot-green/60 bg-loot-green/10 text-loot-green'
                : 'border-slayer-red/60 bg-slayer-red/10 text-slayer-red'
            }`}
          >
            <div className="mb-1 flex items-center gap-1.5 font-bold">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4" /> DEKRIPSI BERHASIL!
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4" /> DEKRIPSI GAGAL — MANA FEEDBACK!
                </>
              )}
            </div>
            <p className="text-slate-200">{current.explanation}</p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px]">
          <span className="flex items-center gap-1 text-slate-300">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-slayer-orange" />
            Bersihkan musuh sekitar dulu · Hadiah: Upgrade Core &amp; Supply
          </span>
          <div className="flex gap-2">
            {!answered && (
              <button
                type="button"
                onClick={onClose}
                className="border border-ancient-stone px-3 py-1.5 text-slate-200 hover:border-slayer-orange hover:text-white"
              >
                Tutup &amp; Lawan [ESC]
              </button>
            )}
            {answered && (
              <button
                type="button"
                onClick={handleContinue}
                className="border border-mana-cyan bg-mana-cyan/15 px-4 py-1.5 font-bold text-mana-cyan hover:bg-mana-cyan/25"
              >
                {isCorrect && stepIndex + 1 < questions.length
                  ? 'Soal Berikutnya [Enter]'
                  : 'Lanjutkan [Enter]'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
