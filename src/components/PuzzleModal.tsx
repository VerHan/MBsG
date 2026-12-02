// ============================================================
// RIFTBOUND: SLAYER CORPS — Slayer Helm Decryption Terminal
// Diegetic educational puzzle modal reading from puzzles.json
// Prioritizes unseen questions and logs every student attempt.
// ============================================================

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Heart,
  Lightbulb,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import type { StudentAnswerLog } from '../types';
import type { PuzzleRequest } from '../engine/GameEngine';
import type { LockedPuzzleSession } from '../engine/chestPuzzleSession';
import { getPuzzleFeedback, resolvePuzzleOptionState } from '../engine/puzzleFeedback';

interface PuzzleProgressSnapshot {
  stepIndex: number;
  correctCount: number;
  logs: StudentAnswerLog[];
}

interface PuzzleModalProps {
  request: PuzzleRequest;
  session: LockedPuzzleSession;
  hp?: number;
  maxHp?: number;
  nearbyDanger?: boolean;
  onProgressChange?: (interactableId: string, progress: PuzzleProgressSnapshot) => void;
  onWrongAnswer?: (interactableId: string, failedQuestionIds: string[]) => void;
  onComplete: (
    interactableId: string,
    success: boolean,
    stats: {
      attempted: number;
      correct: number;
      logs: StudentAnswerLog[];
      failedQuestionIds?: string[];
    }
  ) => void;
  onClose: (progress: PuzzleProgressSnapshot) => void;
}

export function PuzzleModal({
  request,
  session,
  hp = 150,
  maxHp = 150,
  nearbyDanger = false,
  onProgressChange,
  onWrongAnswer,
  onComplete,
  onClose,
}: PuzzleModalProps) {
  const questions = session.questions;
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  const [stepIndex, setStepIndex] = useState(session.stepIndex);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(session.correctCount);
  const [inputReady, setInputReady] = useState(false);
  const openedAtRef = useRef<number>(performance.now());
  const logsRef = useRef<StudentAnswerLog[]>([...session.logs]);

  // Guard against mobile ghost-clicks (e.g. lifting finger from AKSI button
  // right after PuzzleModal mounts over the same coordinates and auto-clicking Option A)
  // and always reset scroll position to top when opening a new question.
  useEffect(() => {
    setInputReady(false);
    openedAtRef.current = performance.now();
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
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
    if (ok) {
      setCorrectCount((c) => c + 1);
    } else {
      onWrongAnswer?.(request.interactableId, [current.id]);
    }
    logsRef.current.push({
      questionId: current.id,
      category: current.category,
      difficulty: current.difficulty,
      correct: ok,
      timestamp: Date.now(),
    });
  };

  const handleContinue = () => {
    if (!answered || !current) return;
    if (!isCorrect) {
      onComplete(request.interactableId, false, {
        attempted: logsRef.current.length,
        correct: correctCount,
        logs: [...logsRef.current],
        failedQuestionIds: [current.id],
      });
      return;
    }

    if (stepIndex + 1 < questions.length) {
      const nextStep = stepIndex + 1;
      setStepIndex(nextStep);
      setSelected(null);
      onProgressChange?.(request.interactableId, {
        stepIndex: nextStep,
        correctCount,
        logs: [...logsRef.current],
      });
    } else {
      onComplete(request.interactableId, true, {
        attempted: logsRef.current.length,
        correct: correctCount,
        logs: [...logsRef.current],
      });
    }
  };

  const handleDismiss = () => {
    if (!answered) {
      onClose({
        stepIndex,
        correctCount,
        logs: [...logsRef.current],
      });
      return;
    }
    if (isCorrect && stepIndex + 1 < questions.length) {
      onClose({
        stepIndex: stepIndex + 1,
        correctCount,
        logs: [...logsRef.current],
      });
      return;
    }
    handleContinue();
  };

  const keyStateRef = useRef({
    answered,
    inputReady,
    current,
    handleSelect,
    handleContinue,
    handleDismiss,
  });
  keyStateRef.current = {
    answered,
    inputReady,
    current,
    handleSelect,
    handleContinue,
    handleDismiss,
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Prevent held gameplay movement/jump keys from auto-scrolling the quiz container
      if (
        e.code === 'ArrowDown' ||
        e.code === 'ArrowUp' ||
        e.code === 'PageDown' ||
        e.code === 'PageUp' ||
        e.code === 'Space'
      ) {
        e.preventDefault();
      }
      const st = keyStateRef.current;
      if (!st.answered && st.inputReady && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
        const idx = Number(e.code.replace('Digit', '')) - 1;
        if (st.current && idx >= 0 && idx < st.current.options.length) st.handleSelect(idx);
      } else if (st.answered && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        st.handleContinue();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        st.handleDismiss();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!current) return null;

  const hpPct = Math.max(0, Math.min(100, (hp / Math.max(1, maxHp)) * 100));

  return (
    <div
      data-testid="puzzle-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-abyss-950/60 p-2.5 sm:p-4 touch-none"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        data-testid="puzzle-modal-card"
        className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden border-2 border-mana-cyan bg-abyss-900/95 shadow-2xl"
      >
        {/* Pinned Header + Paused Status */}
        <div className="shrink-0 border-b border-ancient-stone px-4 pt-3.5 pb-2.5 sm:px-5 sm:pt-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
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

          {/* Live Arena Warning & Current HP */}
          <div
            className={`flex h-8 items-center justify-between gap-2 border px-2.5 text-[11px] tabular-nums transition-colors ${
              nearbyDanger
                ? 'border-slayer-red bg-slayer-red/20 text-red-100'
                : 'border-amber-500/45 bg-amber-500/10 text-amber-100'
            }`}
          >
            <span className="flex min-w-0 items-center gap-1.5 font-semibold">
              <AlertTriangle
                className={`h-3.5 w-3.5 shrink-0 ${
                  nearbyDanger ? 'text-slayer-red animate-pulse' : 'text-amber-400'
                }`}
              />
              <span className="truncate">
                {nearbyDanger
                  ? 'AWAS! Musuh mendekat — tekan ESC untuk bertarung!'
                  : 'LIVE ARENA · Bersihkan monster sekitar sebelum menjawab'}
              </span>
            </span>
            <div className="flex shrink-0 items-center gap-2">
              <span className="flex items-center gap-1 font-bold text-white">
                <Heart className="h-3 w-3 text-slayer-red" />
                {Math.round(hp)}/{Math.round(maxHp)}
              </span>
              <div className="h-2 w-14 border border-ancient-stone bg-abyss-950 sm:w-16">
                <div
                  className="h-full bg-slayer-red"
                  style={{ width: `${hpPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Scrollable Question + Multiple-Choice Body (overflow-anchor disabled) */}
        <div
          ref={scrollBodyRef}
          data-testid="puzzle-modal-body"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y [overflow-anchor:none] px-4 py-3 sm:px-5 sm:py-3.5"
        >
          <p
            data-testid="puzzle-question-text"
            data-question-id={current.id}
            className="mb-3 text-sm font-semibold leading-relaxed text-white"
          >
            {current.question}
          </p>

          <div
            data-testid="puzzle-options-list"
            className={`space-y-2 ${!inputReady ? 'pointer-events-none' : ''}`}
          >
            {current.options.map((opt, idx) => {
              const label = String.fromCharCode(65 + idx);
              const optState = resolvePuzzleOptionState({
                optionIndex: idx,
                selectedIndex: selected,
                correctIndex: current.correctIndex,
              });
              let style =
                'border-ancient-stone bg-abyss-950/90 text-slate-200 hover:border-mana-cyan';
              if (optState === 'correct') {
                style = 'border-loot-green bg-loot-green/15 text-loot-green';
              } else if (optState === 'wrong') {
                style = 'border-slayer-red bg-slayer-red/15 text-slayer-red';
              } else if (optState === 'muted') {
                style = 'border-ancient-stone/50 bg-abyss-950/40 text-slate-500';
              }
              return (
                <button
                  key={`${current.id}_opt_${idx}`}
                  type="button"
                  data-option-state={optState}
                  disabled={answered || !inputReady}
                  onClick={() => handleSelect(idx)}
                  className={`min-h-[42px] flex w-full items-center gap-3 border px-3.5 py-2 text-left text-xs transition ${style}`}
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

          {answered &&
            selected !== null &&
            (() => {
              const feedback = getPuzzleFeedback(current, selected);
              const isClue = feedback.mode === 'clue';
              return (
                <div
                  data-testid="puzzle-feedback-box"
                  data-feedback-mode={feedback.mode}
                  className={`mt-3.5 border p-3 text-xs ${
                    isClue
                      ? 'border-amber-400/70 bg-amber-500/10 text-amber-200'
                      : 'border-loot-green/60 bg-loot-green/10 text-loot-green'
                  }`}
                >
                  <div className="mb-1 flex items-center gap-1.5 font-bold">
                    {isClue ? (
                      <>
                        <XCircle className="h-4 w-4 text-slayer-red" />
                        <span className="text-slayer-red">JAWABAN BELUM TEPAT</span>
                        <span className="mx-1 text-slate-500">·</span>
                        <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
                        <span className="text-amber-300">CLUE</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> {feedback.heading}
                      </>
                    )}
                  </div>
                  <p className="text-slate-200 leading-relaxed">{feedback.body}</p>
                </div>
              );
            })()}
        </div>

        {/* Pinned Footer Actions */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-t border-ancient-stone/70 bg-abyss-950/60 px-4 py-2.5 text-[11px] sm:px-5">
          <span className="flex items-center gap-1 text-slate-300">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-slayer-orange" />
            Hadiah: Upgrade Core, Shards &amp; 50% peluang +1 Nano-Vial
          </span>
          <div className="flex gap-2">
            {!answered && (
              <button
                type="button"
                onClick={handleDismiss}
                className="border border-ancient-stone px-3 py-1.5 text-slate-200 hover:border-slayer-orange hover:text-white"
              >
                Tutup &amp; Bertarung [ESC]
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
