import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  SearchCheck,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  AI_HALLUCINATION_CASES,
  PROMPT_PARTS,
  evaluateClaimAudit,
  evaluatePromptBuild,
  type PromptBuilderState,
  type PromptPartKey,
} from '../engine/aiLabRules';

type AiLabTab = 'prompt' | 'hallucination';

const INITIAL_PROMPT_STATE: PromptBuilderState = {
  role: false,
  context: false,
  task: true,
  constraints: false,
  format: false,
  chainOfThought: false,
  temperature: 0.3,
};

export function AiPromptLab() {
  const [activeTab, setActiveTab] = useState<AiLabTab>('prompt');
  const [promptState, setPromptState] = useState<PromptBuilderState>(INITIAL_PROMPT_STATE);
  const [caseIndex, setCaseIndex] = useState(0);
  const [selectedClaimsByCase, setSelectedClaimsByCase] = useState<Record<string, string[]>>({});
  const [checkedByCase, setCheckedByCase] = useState<Record<string, boolean>>({});

  const promptEval = useMemo(() => evaluatePromptBuild(promptState), [promptState]);
  const activeCase = AI_HALLUCINATION_CASES[caseIndex] ?? AI_HALLUCINATION_CASES[0];
  const selectedClaims = selectedClaimsByCase[activeCase.id] ?? [];
  const isCaseChecked = Boolean(checkedByCase[activeCase.id]);
  const auditResult = useMemo(
    () => evaluateClaimAudit(activeCase.id, selectedClaims),
    [activeCase.id, selectedClaims]
  );

  const togglePart = (key: PromptPartKey) => {
    setPromptState((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const applyAllParts = () => {
    setPromptState({
      role: true,
      context: true,
      task: true,
      constraints: true,
      format: true,
      chainOfThought: true,
      temperature: 0.2,
    });
  };

  const resetPrompt = () => {
    setPromptState({
      role: false,
      context: false,
      task: false,
      constraints: false,
      format: false,
      chainOfThought: false,
      temperature: 0.7,
    });
  };

  const toggleClaimSelection = (claimId: string) => {
    setSelectedClaimsByCase((prev) => {
      const current = prev[activeCase.id] ?? [];
      const next = current.includes(claimId)
        ? current.filter((id) => id !== claimId)
        : [...current, claimId];
      return { ...prev, [activeCase.id]: next };
    });
  };

  const resetCurrentCase = () => {
    setSelectedClaimsByCase((prev) => ({ ...prev, [activeCase.id]: [] }));
    setCheckedByCase((prev) => ({ ...prev, [activeCase.id]: false }));
  };

  return (
    <section
      data-testid="ai-prompt-lab"
      className="overflow-hidden rounded-2xl border border-cyan-200 bg-white shadow-sm"
    >
      {/* Lab Top Header + Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-cyan-700">
            Lab Interaktif · Stage 4 (AI)
          </div>
          <h3 className="mt-0.5 text-lg font-extrabold text-slate-900 sm:text-xl">
            Lab Rakit Prompt &amp; Detektif Halusinasi AI
          </h3>
        </div>

        <div
          role="tablist"
          aria-label="Mode Lab AI"
          className="grid w-full grid-cols-1 gap-1.5 rounded-lg border border-slate-200 bg-white p-1 sm:inline-flex sm:w-auto sm:items-center"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'prompt'}
            data-testid="ai-lab-tab-prompt"
            onClick={() => setActiveTab('prompt')}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition sm:whitespace-nowrap sm:text-sm ${
              activeTab === 'prompt'
                ? 'bg-cyan-700 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Sliders className="h-4 w-4 shrink-0" />
            <span>1. Rakit Prompt &amp; Temperature</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'hallucination'}
            data-testid="ai-lab-tab-hallucination"
            onClick={() => setActiveTab('hallucination')}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition sm:whitespace-nowrap sm:text-sm ${
              activeTab === 'hallucination'
                ? 'bg-cyan-700 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <SearchCheck className="h-4 w-4 shrink-0" />
            <span>2. Detektif Halusinasi</span>
          </button>
        </div>
      </div>

      {/* MODE 1: PROMPT BUILDER & TEMPERATURE SANDBOX */}
      {activeTab === 'prompt' && (
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-12">
          {/* Left Controls Zone */}
          <div className="space-y-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-extrabold text-slate-900 sm:text-base">
                  Aktifkan Komponen Prompt (R-C-T-C-F + CoT)
                </h4>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="ai-lab-select-all"
                    onClick={applyAllParts}
                    className="rounded-md border border-cyan-200 bg-cyan-50 px-2.5 py-1 text-xs font-bold text-cyan-800 transition hover:bg-cyan-100 whitespace-nowrap"
                  >
                    Aktifkan Semua
                  </button>
                  <button
                    type="button"
                    data-testid="ai-lab-reset-prompt"
                    onClick={resetPrompt}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>
              </div>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                Kasus sehari-hari: Kamu dan OSIS ingin membuat kampanye kurangi sampah plastik di
                kantin sekolah. Coba nyalakan tiap komponen dan lihat perubahan jawaban AI!
              </p>
            </div>

            <div className="space-y-2.5">
              {PROMPT_PARTS.map((part) => {
                const active = promptState[part.key];
                return (
                  <button
                    key={part.key}
                    type="button"
                    data-testid={`ai-part-${part.key}`}
                    aria-pressed={active}
                    onClick={() => togglePart(part.key)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-cyan-600 bg-cyan-50/80 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex h-7 w-10 shrink-0 items-center justify-center rounded-md font-mono text-xs font-extrabold ${
                        active ? 'bg-cyan-700 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {part.code}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">{part.label}</span>
                        <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                          {active ? 'AKTIF' : `+${part.weight}`}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {part.everydayHint}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Temperature Slider */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="ai-temperature-slider"
                  className="text-sm font-bold text-slate-900"
                >
                  Temperature (Kreativitas AI)
                </label>
                <span
                  data-testid="ai-temperature-readout"
                  className="font-mono text-sm font-extrabold text-cyan-800 tabular-nums"
                >
                  {promptEval.temperature.toFixed(1)} · {promptEval.temperatureLabel}
                </span>
              </div>
              <input
                id="ai-temperature-slider"
                data-testid="ai-temperature-slider"
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={promptEval.temperature}
                onChange={(e) =>
                  setPromptState((prev) => ({
                    ...prev,
                    temperature: parseFloat(e.target.value),
                  }))
                }
                className="mt-3 w-full accent-cyan-700"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-500 tabular-nums">
                <span>0.0 (Fokus / Fakta)</span>
                <span>0.5 (Seimbang)</span>
                <span>1.0 (Kreatif / Acak)</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                {promptEval.temperatureHint}
              </p>
            </div>
          </div>

          {/* Right Live Workbench Zone */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            {/* Quality Telemetry Strip */}
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <div className="text-xs font-medium text-slate-500">Skor Struktur Prompt</div>
                <div
                  data-testid="ai-prompt-score"
                  className="mt-1 font-mono text-2xl font-extrabold text-slate-900 tabular-nums"
                >
                  {promptEval.completenessScore}/100
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500">Status Prompt</div>
                <div
                  data-testid="ai-prompt-tier"
                  className={`mt-1.5 flex items-center gap-1.5 text-sm font-extrabold ${
                    promptEval.qualityTier === 'SIAP PAKAI'
                      ? 'text-emerald-700'
                      : promptEval.qualityTier === 'CUKUP JELAS'
                        ? 'text-amber-700'
                        : 'text-rose-700'
                  }`}
                >
                  {promptEval.qualityTier === 'SIAP PAKAI' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{promptEval.qualityTier}</span>
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500">Komponen Aktif</div>
                <div className="mt-1 font-mono text-2xl font-extrabold text-cyan-800 tabular-nums">
                  {promptEval.activePartCount}/6
                </div>
              </div>
            </div>

            {/* Assembled Prompt Box */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Prompt yang Kamu Kirim ke AI
              </div>
              <p
                data-testid="ai-assembled-prompt"
                className="mt-2 font-mono text-sm leading-relaxed text-slate-900"
              >
                {promptEval.assembledPrompt}
              </p>
            </div>

            {/* Simulated AI Response Preview */}
            <div className="flex-1 rounded-xl border border-cyan-200 bg-[#0B1220] p-5 text-slate-100">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-cyan-300">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" />
                  Simulasi Output Jawaban AI
                </span>
                <span className="font-mono text-slate-400 tabular-nums">
                  T = {promptEval.temperature.toFixed(1)}
                </span>
              </div>
              <pre
                data-testid="ai-simulated-output"
                className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-100"
              >
                {promptEval.simulatedResponse}
              </pre>
            </div>

            {/* Student Feedback Box */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3.5 text-xs leading-relaxed text-amber-950 sm:text-sm">
              <div className="font-bold text-amber-900">Saran Perbaikan Cepat:</div>
              <ul className="mt-1 space-y-1">
                {promptEval.feedbackTips.map((tip) => (
                  <li key={tip}>• {tip}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: HALLUCINATION DETECTIVE */}
      {activeTab === 'hallucination' && (
        <div className="space-y-5 p-5 sm:p-6">
          {/* Case Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {AI_HALLUCINATION_CASES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`ai-case-btn-${idx}`}
                  onClick={() => setCaseIndex(idx)}
                  className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-bold transition whitespace-nowrap sm:text-sm ${
                    idx === caseIndex
                      ? 'border-cyan-700 bg-cyan-700 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={resetCurrentCase}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ulangi Kasus
            </button>
          </div>

          {/* Scenario Context */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900 sm:text-base">
              {activeCase.studentScenario}
            </p>
            <p className="mt-1 font-mono text-xs text-slate-600 sm:text-sm">
              Prompt yang dipakai: {activeCase.aiPromptUsed}
            </p>
            <p className="mt-2 text-xs font-bold text-cyan-800 sm:text-sm">
              Tugasmu: Klik kalimat di bawah yang menurutmu adalah HALUSINASI atau BIAS AI, lalu
              tekan &ldquo;Periksa Hasil Audit&rdquo;.
            </p>
          </div>

          {/* Clickable Claims */}
          <div className="space-y-3">
            {activeCase.claims.map((claim, idx) => {
              const isPicked = selectedClaims.includes(claim.id);
              const showTruth = isCaseChecked;
              let cardStyle = isPicked
                ? 'border-cyan-600 bg-cyan-50/70'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50';

              if (showTruth) {
                if (claim.isHallucination) {
                  cardStyle = isPicked
                    ? 'border-emerald-500 bg-emerald-50/70'
                    : 'border-rose-400 bg-rose-50/70';
                } else {
                  cardStyle = isPicked
                    ? 'border-amber-400 bg-amber-50/70'
                    : 'border-slate-200 bg-slate-50/60';
                }
              }

              return (
                <div key={claim.id} className={`rounded-xl border p-4 transition ${cardStyle}`}>
                  <button
                    type="button"
                    data-testid={`ai-claim-${claim.id}`}
                    aria-pressed={isPicked}
                    onClick={() => toggleClaimSelection(claim.id)}
                    className="flex w-full items-start gap-3 text-left"
                  >
                    <span
                      className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border font-mono text-xs font-bold ${
                        isPicked
                          ? 'border-cyan-700 bg-cyan-700 text-white'
                          : 'border-slate-300 bg-white text-slate-500'
                      }`}
                    >
                      {isPicked ? '✓' : idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold leading-relaxed text-slate-900 sm:text-base">
                        &ldquo;{claim.text}&rdquo;
                      </p>
                      <div className="mt-1 text-xs font-semibold text-slate-500">
                        {isPicked
                          ? 'Ditandai sebagai mencurigakan / halusinasi'
                          : 'Klik jika kalimat ini mencurigakan'}
                      </div>
                    </div>
                  </button>

                  {showTruth && (
                    <div className="mt-3 border-t border-slate-200/80 pt-3 text-xs leading-relaxed sm:text-sm">
                      <div
                        className={`flex items-center gap-1.5 font-extrabold ${
                          claim.isHallucination ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {claim.isHallucination ? (
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                        )}
                        <span>Status: {claim.label}</span>
                      </div>
                      <p className="mt-1 text-slate-700">{claim.explanation}</p>
                      <p className="mt-1 font-semibold text-cyan-900">
                        Cara Cek Fakta: {claim.siftAction}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Audit Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
            <div data-testid="ai-audit-status" className="text-sm font-bold text-slate-800">
              {!isCaseChecked ? (
                <span>Dipilih: {selectedClaims.length} kalimat</span>
              ) : auditResult.isComplete ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Tepat sekali! Kamu menemukan semua ({auditResult.foundHallucinations}/
                  {auditResult.totalHallucinations}) kalimat bermasalah tanpa salah tuduh.
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-amber-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Ditemukan {auditResult.foundHallucinations}/{auditResult.totalHallucinations}{' '}
                  halusinasi · Salah tandai fakta valid: {auditResult.falsePositives}. Baca
                  penjelasannya di atas!
                </span>
              )}
            </div>

            <button
              type="button"
              data-testid="ai-check-audit-btn"
              onClick={() => setCheckedByCase((prev) => ({ ...prev, [activeCase.id]: true }))}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-cyan-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-cyan-800 whitespace-nowrap sm:text-sm"
            >
              <SearchCheck className="h-4 w-4 shrink-0" />
              Periksa Hasil Audit
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
