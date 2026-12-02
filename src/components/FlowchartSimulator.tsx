// ============================================================
// RIFTBOUND: SLAYER CORPS — Interactive Flowchart Simulator
// Stage 1: Berpikir Komputasional (IF-ELSE Branching Flowchart)
// Slayer Helm Terminal dark theme · Pure Inline SVG (no external
// diagram libraries) · Real-time HP slider, step controls,
// live variable inspector & clickable 6-node symbol info card.
// ============================================================

import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Info,
  RotateCcw,
  Terminal,
  X,
} from 'lucide-react';
import {
  DEFAULT_FLOWCHART_HP,
  FLOWCHART_MAX_STEP,
  FLOWCHART_NODES,
  evaluateFlowchartState,
  type EdgeVisualState,
  type FlowchartEdgeId,
  type FlowchartNodeId,
  type NodeVisualState,
} from '../engine/flowchartSimRules';

export interface FlowchartSimulatorProps {
  /** Compact heading tweak when embedded inside StudyGuide vs standalone modal */
  embedded?: boolean;
}

const HP_PRESETS = [20, 40, 50, 80] as const;

export function FlowchartSimulator({ embedded = false }: FlowchartSimulatorProps) {
  const [hp, setHp] = useState<number>(DEFAULT_FLOWCHART_HP);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [selectedNodeId, setSelectedNodeId] = useState<FlowchartNodeId | null>(null);

  const sim = useMemo(() => evaluateFlowchartState(hp, stepIndex), [hp, stepIndex]);

  const inspectedNode = FLOWCHART_NODES[selectedNodeId ?? sim.currentNodeId];

  const handleReset = () => {
    setHp(DEFAULT_FLOWCHART_HP);
    setStepIndex(0);
    setSelectedNodeId(null);
  };

  const handleSelectNode = (nodeId: FlowchartNodeId) => {
    setSelectedNodeId(nodeId);
  };

  const getNodeColors = (nodeId: FlowchartNodeId, state: NodeVisualState) => {
    const isSelected = selectedNodeId === nodeId;
    const isKritisNode = nodeId === 'process_kritis';
    const isAmanNode = nodeId === 'process_aman';

    const activeAccent = isKritisNode
      ? '#EF4444'
      : isAmanNode
        ? '#22C55E'
        : '#00F0FF';

    if (state === 'dimmed') {
      return {
        fill: '#111624',
        stroke: isSelected ? '#94A3B8' : '#334155',
        strokeWidth: isSelected ? 2.5 : 1.5,
        text: '#64748B',
        subtext: '#475569',
        opacity: 0.25,
        glow: false,
      };
    }

    if (state === 'current') {
      return {
        fill: isKritisNode
          ? '#2D1218'
          : isAmanNode
            ? '#0F291E'
            : '#0D2636',
        stroke: activeAccent,
        strokeWidth: 3.2,
        text: '#F8FAFC',
        subtext: isKritisNode ? '#FCA5A5' : isAmanNode ? '#86EFAC' : '#67E8F9',
        opacity: 1,
        glow: true,
      };
    }

    if (state === 'visited') {
      return {
        fill: isKritisNode
          ? '#221319'
          : isAmanNode
            ? '#10221C'
            : '#142033',
        stroke: isSelected ? '#F8FAFC' : activeAccent,
        strokeWidth: isSelected ? 2.8 : 2,
        text: '#E2E8F0',
        subtext: isKritisNode ? '#FDA4AF' : isAmanNode ? '#86EFAC' : '#94A3B8',
        opacity: 0.96,
        glow: false,
      };
    }

    // upcoming on active path
    return {
      fill: '#161B29',
      stroke: isSelected ? '#00F0FF' : '#475569',
      strokeWidth: isSelected ? 2.6 : 1.8,
      text: '#CBD5E1',
      subtext: '#94A3B8',
      opacity: 0.92,
      glow: false,
    };
  };

  const getEdgeStyle = (edgeId: FlowchartEdgeId, state: EdgeVisualState) => {
    const isKritisEdge = edgeId === 'decision_to_kritis' || edgeId === 'kritis_to_end';
    const isAmanEdge = edgeId === 'decision_to_aman' || edgeId === 'aman_to_end';
    const accent = isKritisEdge ? '#F97316' : isAmanEdge ? '#22C55E' : '#00F0FF';
    const marker =
      state === 'dimmed' || state === 'upcoming'
        ? 'url(#arrow-muted)'
        : isKritisEdge
          ? 'url(#arrow-kritis)'
          : isAmanEdge
            ? 'url(#arrow-aman)'
            : 'url(#arrow-cyan)';

    if (state === 'dimmed') {
      return {
        stroke: '#334155',
        strokeWidth: 2,
        opacity: 0.25,
        flowing: false,
        marker,
      };
    }
    if (state === 'flowing') {
      return {
        stroke: accent,
        strokeWidth: 3,
        opacity: 1,
        flowing: true,
        marker,
      };
    }
    if (state === 'visited') {
      return {
        stroke: accent,
        strokeWidth: 2.5,
        opacity: 0.9,
        flowing: false,
        marker,
      };
    }
    return {
      stroke: '#475569',
      strokeWidth: 2,
      opacity: 0.75,
      flowing: false,
      marker,
    };
  };

  const startStyle = getNodeColors('start', sim.nodeStates.start);
  const inputStyle = getNodeColors('input', sim.nodeStates.input);
  const decisionStyle = getNodeColors('decision', sim.nodeStates.decision);
  const kritisStyle = getNodeColors('process_kritis', sim.nodeStates.process_kritis);
  const amanStyle = getNodeColors('process_aman', sim.nodeStates.process_aman);
  const endStyle = getNodeColors('end', sim.nodeStates.end);

  const eStartInput = getEdgeStyle('start_to_input', sim.edgeStates.start_to_input);
  const eInputDec = getEdgeStyle('input_to_decision', sim.edgeStates.input_to_decision);
  const eDecKritis = getEdgeStyle('decision_to_kritis', sim.edgeStates.decision_to_kritis);
  const eDecAman = getEdgeStyle('decision_to_aman', sim.edgeStates.decision_to_aman);
  const eKritisEnd = getEdgeStyle('kritis_to_end', sim.edgeStates.kritis_to_end);
  const eAmanEnd = getEdgeStyle('aman_to_end', sim.edgeStates.aman_to_end);

  const nodeInteractiveProps = (nodeId: FlowchartNodeId) => ({
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': `${FLOWCHART_NODES[nodeId].symbolName}: ${FLOWCHART_NODES[nodeId].label}`,
    onClick: () => handleSelectNode(nodeId),
    onKeyDown: (e: React.KeyboardEvent<SVGGElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSelectNode(nodeId);
      }
    },
    style: { cursor: 'pointer' },
  });

  return (
    <section
      data-testid="flowchart-simulator"
      className={`overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0B0D14] text-slate-100 shadow-xl ${
        embedded ? '' : 'w-full'
      }`}
    >
      {/* Slayer Helm Terminal Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#161B29] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#00F0FF]/40 bg-[#0B0D14] text-[#00F0FF]">
            <Terminal className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#00F0FF]">
              <span>SLAYER HELM TERMINAL</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-slate-400">STAGE 1 FLOWCHART IF-ELSE</span>
            </div>
            <h3 className="mt-0.5 text-base font-bold text-white sm:text-lg">
              Simulasi Interaktif: Alur Flowchart Percabangan
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
          <span className="text-slate-400">
            Langkah <strong className="text-[#00F0FF]">{sim.stepIndex + 1}</strong>/5
          </span>
          <span aria-hidden="true" className="text-slate-700">
            ·
          </span>
          <span
            className={`font-bold ${
              sim.isKritis ? 'text-[#EF4444]' : 'text-[#22C55E]'
            }`}
          >
            {sim.isKritis ? 'Jalur YA (KRITIS)' : 'Jalur TIDAK (AMAN)'}
          </span>
        </div>
      </div>

      {/* Main 2-Zone Grid: Responsive SVG Canvas + Control/Inspector Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left/Top Zone: Pure Inline SVG 6-Node Flowchart Diagram */}
        <div className="flex flex-col items-center justify-center border-b border-slate-800 bg-[#0B0D14] p-4 sm:p-5 lg:col-span-7 lg:border-b-0 lg:border-r">
          <div className="mb-2 flex w-full items-center justify-between gap-2 text-xs text-slate-400">
            <span className="min-w-0">Klik salah satu dari 6 simbol untuk membaca penjelasan resminya</span>
            <span className="shrink-0 whitespace-nowrap font-mono font-bold text-[#00F0FF] tabular-nums">
              HP = {sim.hp}
            </span>
          </div>

          <svg
            viewBox="0 0 640 550"
            className="h-auto max-h-[470px] w-full max-w-[600px] select-none"
            role="img"
            aria-label="Diagram Flowchart Percabangan IF-ELSE Status HP Slayer"
          >
            <defs>
              <style>{`
                @keyframes slayerFlowDash {
                  from { stroke-dashoffset: 24; }
                  to { stroke-dashoffset: 0; }
                }
                .slayer-edge-flow {
                  stroke-dasharray: 8 4;
                  animation: slayerFlowDash 0.75s linear infinite;
                }
              `}</style>
              <filter id="slayerGlowCyan" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="slayerGlowKritis" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="slayerGlowAman" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <marker
                id="arrow-cyan"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#00F0FF" />
              </marker>
              <marker
                id="arrow-kritis"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#F97316" />
              </marker>
              <marker
                id="arrow-aman"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#22C55E" />
              </marker>
              <marker
                id="arrow-muted"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
              </marker>
            </defs>

            {/* Subtle Terminal Blueprint Grid */}
            <g opacity="0.12" stroke="#334155" strokeWidth="1">
              <line x1="0" y1="90" x2="640" y2="90" />
              <line x1="0" y1="210" x2="640" y2="210" />
              <line x1="0" y1="330" x2="640" y2="330" />
              <line x1="0" y1="450" x2="640" y2="450" />
              <line x1="160" y1="0" x2="160" y2="550" />
              <line x1="320" y1="0" x2="320" y2="550" />
              <line x1="480" y1="0" x2="480" y2="550" />
            </g>

            {/* ── CONNECTING EDGES (FLOW ARROWS) ──────────────────── */}
            {/* 1. Start -> Input */}
            <path
              d="M 320 62 L 320 96"
              fill="none"
              stroke={eStartInput.stroke}
              strokeWidth={eStartInput.strokeWidth}
              opacity={eStartInput.opacity}
              markerEnd={eStartInput.marker}
              className={`transition-all duration-300 ${eStartInput.flowing ? 'slayer-edge-flow' : ''}`}
            />

            {/* 2. Input -> Decision */}
            <path
              d="M 320 156 L 320 189"
              fill="none"
              stroke={eInputDec.stroke}
              strokeWidth={eInputDec.strokeWidth}
              opacity={eInputDec.opacity}
              markerEnd={eInputDec.marker}
              className={`transition-all duration-300 ${eInputDec.flowing ? 'slayer-edge-flow' : ''}`}
            />

            {/* 3A. Decision -> Process KRITIS (Left Branch: YA) */}
            <path
              d="M 225 245 L 145 245 L 145 322"
              fill="none"
              stroke={eDecKritis.stroke}
              strokeWidth={eDecKritis.strokeWidth}
              opacity={eDecKritis.opacity}
              markerEnd={eDecKritis.marker}
              strokeLinejoin="round"
              className={`transition-all duration-300 ${eDecKritis.flowing ? 'slayer-edge-flow' : ''}`}
            />
            <g
              opacity={eDecKritis.opacity}
              className="transition-all duration-300"
            >
              <rect
                x="156"
                y="220"
                width="52"
                height="20"
                rx="4"
                fill="#0B0D14"
                stroke={sim.isKritis ? '#F97316' : '#334155'}
                strokeWidth="1.2"
              />
              <text
                x="182"
                y="234"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill={sim.isKritis ? '#FB923C' : '#64748B'}
              >
                YA
              </text>
            </g>

            {/* 3B. Decision -> Process AMAN (Right Branch: TIDAK) */}
            <path
              d="M 415 245 L 495 245 L 495 322"
              fill="none"
              stroke={eDecAman.stroke}
              strokeWidth={eDecAman.strokeWidth}
              opacity={eDecAman.opacity}
              markerEnd={eDecAman.marker}
              strokeLinejoin="round"
              className={`transition-all duration-300 ${eDecAman.flowing ? 'slayer-edge-flow' : ''}`}
            />
            <g
              opacity={eDecAman.opacity}
              className="transition-all duration-300"
            >
              <rect
                x="428"
                y="220"
                width="62"
                height="20"
                rx="4"
                fill="#0B0D14"
                stroke={!sim.isKritis ? '#22C55E' : '#334155'}
                strokeWidth="1.2"
              />
              <text
                x="459"
                y="234"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill={!sim.isKritis ? '#4ADE80' : '#64748B'}
              >
                TIDAK
              </text>
            </g>

            {/* 4A. Process KRITIS -> End */}
            <path
              d="M 145 398 L 145 450 L 320 450 L 320 474"
              fill="none"
              stroke={eKritisEnd.stroke}
              strokeWidth={eKritisEnd.strokeWidth}
              opacity={eKritisEnd.opacity}
              markerEnd={eKritisEnd.marker}
              strokeLinejoin="round"
              className={`transition-all duration-300 ${eKritisEnd.flowing ? 'slayer-edge-flow' : ''}`}
            />

            {/* 4B. Process AMAN -> End */}
            <path
              d="M 495 398 L 495 450 L 320 450 L 320 474"
              fill="none"
              stroke={eAmanEnd.stroke}
              strokeWidth={eAmanEnd.strokeWidth}
              opacity={eAmanEnd.opacity}
              markerEnd={eAmanEnd.marker}
              strokeLinejoin="round"
              className={`transition-all duration-300 ${eAmanEnd.flowing ? 'slayer-edge-flow' : ''}`}
            />

            {/* ── NODE 1: START (Terminator Oval / Capsule) ───────── */}
            <g
              {...nodeInteractiveProps('start')}
              opacity={startStyle.opacity}
              filter={startStyle.glow ? 'url(#slayerGlowCyan)' : undefined}
              className="transition-all duration-300"
            >
              <rect
                x="230"
                y="16"
                width="180"
                height="46"
                rx="23"
                fill={startStyle.fill}
                stroke={startStyle.stroke}
                strokeWidth={startStyle.strokeWidth}
              />
              <text
                x="320"
                y="44"
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill={startStyle.text}
              >
                Mulai
              </text>
            </g>

            {/* ── NODE 2: INPUT (Parallelogram — Input/Output) ────── */}
            <g
              {...nodeInteractiveProps('input')}
              opacity={inputStyle.opacity}
              filter={inputStyle.glow ? 'url(#slayerGlowCyan)' : undefined}
              className="transition-all duration-300"
            >
              <polygon
                points="206,102 458,102 434,156 182,156"
                fill={inputStyle.fill}
                stroke={inputStyle.stroke}
                strokeWidth={inputStyle.strokeWidth}
                strokeLinejoin="round"
              />
              <text
                x="320"
                y="134"
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill={inputStyle.text}
              >
                Baca Input nilai HP
              </text>
            </g>

            {/* ── NODE 3: DECISION (Diamond) ──────────────────────── */}
            <g
              {...nodeInteractiveProps('decision')}
              opacity={decisionStyle.opacity}
              filter={decisionStyle.glow ? 'url(#slayerGlowCyan)' : undefined}
              className="transition-all duration-300"
            >
              <polygon
                points="320,194 415,245 320,296 225,245"
                fill={decisionStyle.fill}
                stroke={decisionStyle.stroke}
                strokeWidth={decisionStyle.strokeWidth}
                strokeLinejoin="round"
              />
              <text
                x="320"
                y="243"
                textAnchor="middle"
                fontSize="15"
                fontWeight="800"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill={decisionStyle.text}
              >
                HP &lt; 50 ?
              </text>
              <text
                x="320"
                y="262"
                textAnchor="middle"
                fontSize="11"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill={decisionStyle.subtext}
              >
                ({sim.hp} &lt; 50 → {sim.isKritis ? 'TRUE' : 'FALSE'})
              </text>
            </g>

            {/* ── NODE 4: PROCESS KRITIS (Left Rectangle) ─────────── */}
            <g
              {...nodeInteractiveProps('process_kritis')}
              opacity={kritisStyle.opacity}
              filter={kritisStyle.glow ? 'url(#slayerGlowKritis)' : undefined}
              className="transition-all duration-300"
            >
              <rect
                x="30"
                y="328"
                width="230"
                height="70"
                rx="8"
                fill={kritisStyle.fill}
                stroke={kritisStyle.stroke}
                strokeWidth={kritisStyle.strokeWidth}
              />
              <text
                x="145"
                y="358"
                textAnchor="middle"
                fontSize="14"
                fontWeight="800"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill={kritisStyle.text}
              >
                status = &quot;KRITIS&quot;
              </text>
              <text
                x="145"
                y="380"
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill={kritisStyle.subtext}
              >
                Aktifkan Peringatan
              </text>
            </g>

            {/* ── NODE 5: PROCESS AMAN (Right Rectangle) ──────────── */}
            <g
              {...nodeInteractiveProps('process_aman')}
              opacity={amanStyle.opacity}
              filter={amanStyle.glow ? 'url(#slayerGlowAman)' : undefined}
              className="transition-all duration-300"
            >
              <rect
                x="380"
                y="328"
                width="230"
                height="70"
                rx="8"
                fill={amanStyle.fill}
                stroke={amanStyle.stroke}
                strokeWidth={amanStyle.strokeWidth}
              />
              <text
                x="495"
                y="358"
                textAnchor="middle"
                fontSize="14"
                fontWeight="800"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill={amanStyle.text}
              >
                status = &quot;AMAN&quot;
              </text>
              <text
                x="495"
                y="380"
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill={amanStyle.subtext}
              >
                Kondisi Stabil
              </text>
            </g>

            {/* ── NODE 6: END (Terminator Oval / Capsule) ─────────── */}
            <g
              {...nodeInteractiveProps('end')}
              opacity={endStyle.opacity}
              filter={endStyle.glow ? 'url(#slayerGlowCyan)' : undefined}
              className="transition-all duration-300"
            >
              <rect
                x="185"
                y="480"
                width="270"
                height="50"
                rx="25"
                fill={endStyle.fill}
                stroke={endStyle.stroke}
                strokeWidth={endStyle.strokeWidth}
              />
              <text
                x="320"
                y="510"
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill={endStyle.text}
              >
                Tampilkan Status &amp; Selesai
              </text>
            </g>
          </svg>
        </div>

        {/* Right/Bottom Zone: Control Panel, Live Variable Inspector & Symbol Info Card */}
        <div className="flex flex-col justify-between gap-3.5 bg-[#101420] p-4 sm:p-5 lg:col-span-5">
          {/* Active Step Narration */}
          <div className="rounded-xl border border-slate-700/80 bg-[#161B29] p-3.5">
            <div className="font-mono text-xs font-bold text-[#00F0FF]">
              {sim.stepTitle}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-slate-200">
              {sim.stepExplanation}
            </p>
          </div>

          {/* HP Slider Control (0 - 100) */}
          <div className="rounded-xl border border-slate-700/80 bg-[#161B29] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="flowchart-hp-slider"
                className="text-sm font-bold text-white"
              >
                Input Nilai HP Karakter
              </label>
              <span
                className={`shrink-0 whitespace-nowrap font-mono text-lg font-extrabold tabular-nums ${
                  sim.isKritis ? 'text-[#EF4444]' : 'text-[#22C55E]'
                }`}
              >
                {sim.hp} / 100
              </span>
            </div>

            <input
              id="flowchart-hp-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={sim.hp}
              onChange={(e) => setHp(Number(e.target.value))}
              aria-label="Slider Input HP karakter dari 0 sampai 100"
              className="mt-2.5 h-2.5 w-full cursor-pointer accent-[#00F0FF]"
            />

            <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-slate-400 tabular-nums">
              <span>0 (KRITIS)</span>
              <span className="text-amber-400">Batas: 50</span>
              <span>100 (AMAN)</span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-400">Uji cepat:</span>
              {HP_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setHp(preset)}
                  className={`min-h-[32px] rounded-md border px-2.5 font-mono text-xs font-bold transition tabular-nums ${
                    sim.hp === preset
                      ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-[#00F0FF]'
                      : 'border-slate-700 bg-[#0B0D14] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  HP {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Step Navigation Buttons — clear 2-row hierarchy with zero label overlap */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={sim.stepIndex === FLOWCHART_MAX_STEP}
              onClick={() => setStepIndex((prev) => Math.min(FLOWCHART_MAX_STEP, prev + 1))}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#00F0FF] px-4 py-2 text-xs font-extrabold text-[#0B0D14] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 whitespace-nowrap"
            >
              Langkah Berikutnya
              <ChevronRight className="h-4 w-4 shrink-0" />
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={sim.stepIndex === 0}
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-[#161B29] px-3 py-2 text-xs font-bold text-slate-200 transition hover:border-[#00F0FF] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
              >
                <ChevronLeft className="h-4 w-4 shrink-0" />
                Langkah Sebelumnya
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-[#0B0D14] px-3 py-2 text-xs font-bold text-slate-300 transition hover:border-amber-400 hover:text-amber-300 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                Reset
              </button>
            </div>
          </div>

          {/* Live Variable Panel */}
          <div className="rounded-xl border border-slate-700/80 bg-[#161B29] p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <Cpu className="h-4 w-4 text-[#00F0FF]" />
              <span>Live Variable Panel</span>
            </div>
            <dl className="mt-3 divide-y divide-slate-800 font-mono text-sm tabular-nums">
              <div className="flex items-center justify-between py-2">
                <dt className="text-slate-400">Nilai hp</dt>
                <dd
                  data-testid="sim-var-hp"
                  className={
                    sim.variables.hpVisible
                      ? 'font-bold text-[#00F0FF]'
                      : 'text-slate-500'
                  }
                >
                  {sim.variables.hpDisplay}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-slate-400">Hasil Uji hp &lt; 50</dt>
                <dd
                  data-testid="sim-var-condition"
                  className={
                    !sim.variables.conditionVisible
                      ? 'text-slate-500'
                      : sim.isKritis
                        ? 'font-bold text-[#F97316]'
                        : 'font-bold text-[#22C55E]'
                  }
                >
                  {sim.variables.conditionDisplay}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-slate-400">Nilai status</dt>
                <dd
                  data-testid="sim-var-status"
                  className={
                    sim.variables.statusTone === 'kritis'
                      ? 'font-extrabold text-[#EF4444]'
                      : sim.variables.statusTone === 'aman'
                        ? 'font-extrabold text-[#22C55E]'
                        : 'text-slate-500'
                  }
                >
                  {sim.variables.statusDisplay}
                </dd>
              </div>
            </dl>
          </div>

          {/* Clickable Symbol Info Card */}
          <div
            data-testid="sim-symbol-info"
            className="rounded-xl border border-[#00F0FF]/30 bg-[#0D1A26] p-3.5"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#00F0FF]">
              <span className="inline-flex items-center gap-1.5">
                <Info className="h-4 w-4 shrink-0" />
                Kartu Info Simbol
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                {inspectedNode.shapeLabel}
              </span>
            </div>
            <div className="mt-1.5 text-sm font-extrabold text-white">
              {inspectedNode.symbolName}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {inspectedNode.info}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export interface FlowchartSimulatorModalProps {
  onClose: () => void;
}

/** Standalone Codex / Simulasi Materi Modal accessible from Main Menu / Lobi */
export function FlowchartSimulatorModal({ onClose }: FlowchartSimulatorModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Codex Simulasi Materi Flowchart Stage 1"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 sm:p-6"
    >
      <div className="relative max-h-[94dvh] w-full max-w-6xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#0B0D14] shadow-2xl">
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-800 bg-[#0B0D14]/95 px-5 py-3.5 backdrop-blur-sm">
          <div className="font-mono text-xs font-bold text-[#00F0FF]">
            CODEX SIMULASI MATERI · PRA-MAIN (TERKUNCI SAAT BERMAIN)
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Codex Simulasi Materi"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700 bg-[#161B29] px-3.5 py-1.5 text-xs font-bold text-slate-200 transition hover:border-[#00F0FF] hover:text-white whitespace-nowrap"
          >
            <X className="h-4 w-4" />
            Tutup
          </button>
        </div>

        <div className="p-3 sm:p-5">
          <FlowchartSimulator />
        </div>
      </div>
    </div>
  );
}
