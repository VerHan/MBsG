// ============================================================
// RIFTBOUND: SLAYER CORPS — Flowchart Simulator Pure Rules
// Deterministic 6-node IF-ELSE branching evaluation (hp < 50),
// 5-step execution timeline, variable inspector state, and
// pre-play study readiness helpers.
// ============================================================

import type { StageKey } from '../types';

export type FlowchartNodeId =
  | 'start'
  | 'input'
  | 'decision'
  | 'process_kritis'
  | 'process_aman'
  | 'end';

export type FlowchartEdgeId =
  | 'start_to_input'
  | 'input_to_decision'
  | 'decision_to_kritis'
  | 'decision_to_aman'
  | 'kritis_to_end'
  | 'aman_to_end';

export type FlowchartNodeShape = 'terminator' | 'io' | 'decision' | 'process';

export interface FlowchartNodeSpec {
  id: FlowchartNodeId;
  symbolName: string;
  shapeLabel: string;
  shape: FlowchartNodeShape;
  label: string;
  sublabel?: string;
  info: string;
}

export const DEFAULT_FLOWCHART_HP = 40;
export const FLOWCHART_MAX_STEP = 4;

export const FLOWCHART_NODES: Record<FlowchartNodeId, FlowchartNodeSpec> = {
  start: {
    id: 'start',
    symbolName: 'Terminator (Mulai)',
    shapeLabel: 'Oval / Kapsul',
    shape: 'terminator',
    label: 'Mulai',
    info: 'Terminator — Menandai titik awal atau akhir jalannya algoritma.',
  },
  input: {
    id: 'input',
    symbolName: 'Input/Output',
    shapeLabel: 'Jajar Genjang (Parallelogram)',
    shape: 'io',
    label: 'Baca Input nilai HP',
    info: 'Input/Output — Menerima data masukan (input) atau menampilkan hasil (output).',
  },
  decision: {
    id: 'decision',
    symbolName: 'Decision (Percabangan)',
    shapeLabel: 'Belah Ketupat (Diamond)',
    shape: 'decision',
    label: 'HP < 50 ?',
    info: 'Decision — Menguji syarat logika yang bercabang menjadi jalur YA (True) atau TIDAK (False).',
  },
  process_kritis: {
    id: 'process_kritis',
    symbolName: 'Process (Cabang YA)',
    shapeLabel: 'Persegi Panjang',
    shape: 'process',
    label: 'status = "KRITIS"',
    sublabel: 'Aktifkan Peringatan',
    info: 'Process — Menjalankan pengolahan data, perhitungan, atau pengisian nilai variabel.',
  },
  process_aman: {
    id: 'process_aman',
    symbolName: 'Process (Cabang TIDAK)',
    shapeLabel: 'Persegi Panjang',
    shape: 'process',
    label: 'status = "AMAN"',
    sublabel: 'Kondisi Stabil',
    info: 'Process — Menjalankan pengolahan data, perhitungan, atau pengisian nilai variabel.',
  },
  end: {
    id: 'end',
    symbolName: 'Terminator (Selesai)',
    shapeLabel: 'Oval / Kapsul',
    shape: 'terminator',
    label: 'Tampilkan Status & Selesai',
    info: 'Terminator — Mengakhiri eksekusi alur program setelah hasil ditampilkan.',
  },
};

export const FLOWCHART_NODE_LIST: readonly FlowchartNodeSpec[] = [
  FLOWCHART_NODES.start,
  FLOWCHART_NODES.input,
  FLOWCHART_NODES.decision,
  FLOWCHART_NODES.process_kritis,
  FLOWCHART_NODES.process_aman,
  FLOWCHART_NODES.end,
];

export type NodeVisualState = 'current' | 'visited' | 'upcoming' | 'dimmed';
export type EdgeVisualState = 'flowing' | 'visited' | 'upcoming' | 'dimmed';

export interface FlowchartVariableSnapshot {
  hpDisplay: string;
  hpVisible: boolean;
  conditionDisplay: 'TRUE' | 'FALSE' | '-';
  conditionVisible: boolean;
  statusDisplay: '"KRITIS"' | '"AMAN"' | '-';
  statusVisible: boolean;
  statusTone: 'kritis' | 'aman' | 'neutral';
}

export interface FlowchartEvaluation {
  hp: number;
  stepIndex: number;
  isKritis: boolean;
  activePath: readonly FlowchartNodeId[];
  activeEdges: readonly FlowchartEdgeId[];
  currentNodeId: FlowchartNodeId;
  dimmedNodeId: FlowchartNodeId;
  variables: FlowchartVariableSnapshot;
  stepTitle: string;
  stepExplanation: string;
  nodeStates: Record<FlowchartNodeId, NodeVisualState>;
  edgeStates: Record<FlowchartEdgeId, EdgeVisualState>;
}

export function clampFlowchartHp(rawHp: number): number {
  if (!Number.isFinite(rawHp)) return DEFAULT_FLOWCHART_HP;
  return Math.max(0, Math.min(100, Math.round(rawHp)));
}

export function clampFlowchartStep(rawStep: number): number {
  if (!Number.isFinite(rawStep)) return 0;
  return Math.max(0, Math.min(FLOWCHART_MAX_STEP, Math.round(rawStep)));
}

export function evaluateFlowchartState(rawHp: number, rawStepIndex: number): FlowchartEvaluation {
  const hp = clampFlowchartHp(rawHp);
  const stepIndex = clampFlowchartStep(rawStepIndex);
  const isKritis = hp < 50;

  const activePath: readonly FlowchartNodeId[] = isKritis
    ? ['start', 'input', 'decision', 'process_kritis', 'end']
    : ['start', 'input', 'decision', 'process_aman', 'end'];

  const activeEdges: readonly FlowchartEdgeId[] = isKritis
    ? ['start_to_input', 'input_to_decision', 'decision_to_kritis', 'kritis_to_end']
    : ['start_to_input', 'input_to_decision', 'decision_to_aman', 'aman_to_end'];

  const currentNodeId = activePath[stepIndex];
  const dimmedNodeId: FlowchartNodeId = isKritis ? 'process_aman' : 'process_kritis';

  const nodeStates: Record<FlowchartNodeId, NodeVisualState> = {
    start: 'upcoming',
    input: 'upcoming',
    decision: 'upcoming',
    process_kritis: 'dimmed',
    process_aman: 'dimmed',
    end: 'upcoming',
  };

  activePath.forEach((nodeId, idx) => {
    if (idx === stepIndex) nodeStates[nodeId] = 'current';
    else if (idx < stepIndex) nodeStates[nodeId] = 'visited';
    else nodeStates[nodeId] = 'upcoming';
  });
  nodeStates[dimmedNodeId] = 'dimmed';

  const edgeStates: Record<FlowchartEdgeId, EdgeVisualState> = {
    start_to_input: 'upcoming',
    input_to_decision: 'upcoming',
    decision_to_kritis: 'dimmed',
    decision_to_aman: 'dimmed',
    kritis_to_end: 'dimmed',
    aman_to_end: 'dimmed',
  };

  activeEdges.forEach((edgeId, idx) => {
    // Edge idx connects activePath[idx] -> activePath[idx + 1]
    // When stepIndex === idx + 1, this edge is actively flowing into the current node!
    if (stepIndex === idx + 1) edgeStates[edgeId] = 'flowing';
    else if (stepIndex > idx + 1) edgeStates[edgeId] = 'visited';
    else edgeStates[edgeId] = 'upcoming';
  });

  const hpVisible = stepIndex >= 1;
  const conditionVisible = stepIndex >= 2;
  const statusVisible = stepIndex >= 3;

  const variables: FlowchartVariableSnapshot = {
    hpDisplay: hpVisible ? String(hp) : '-',
    hpVisible,
    conditionDisplay: conditionVisible ? (isKritis ? 'TRUE' : 'FALSE') : '-',
    conditionVisible,
    statusDisplay: statusVisible ? (isKritis ? '"KRITIS"' : '"AMAN"') : '-',
    statusVisible,
    statusTone: statusVisible ? (isKritis ? 'kritis' : 'aman') : 'neutral',
  };

  const stepMeta: Array<{ title: string; explanation: string }> = [
    {
      title: 'Langkah 1/5 — Mulai (Terminator)',
      explanation: 'Program dimulai dari simbol Terminator (Oval) sebelum membaca data apapun.',
    },
    {
      title: 'Langkah 2/5 — Baca Input nilai HP',
      explanation: `Simbol Input/Output membaca masukan pengguna dan mengisi variabel hp = ${hp}.`,
    },
    {
      title: 'Langkah 3/5 — Evaluasi Decision (HP < 50 ?)',
      explanation: isKritis
        ? `Menguji ${hp} < 50 → bernilai TRUE (YA). Alur akan berbelok ke cabang kiri (KRITIS).`
        : `Menguji ${hp} < 50 → bernilai FALSE (TIDAK). Alur akan berbelok ke cabang kanan (AMAN).`,
    },
    {
      title: isKritis
        ? 'Langkah 4/5 — Process Cabang YA (KRITIS)'
        : 'Langkah 4/5 — Process Cabang TIDAK (AMAN)',
      explanation: isKritis
        ? 'Blok THEN dieksekusi: variabel status diisi "KRITIS" dan peringatan diaktifkan; cabang ELSE diabaikan.'
        : 'Blok ELSE dieksekusi: variabel status diisi "AMAN" (kondisi stabil); cabang THEN diabaikan.',
    },
    {
      title: 'Langkah 5/5 — Tampilkan Status & Selesai',
      explanation: `Program menampilkan output status = ${isKritis ? '"KRITIS"' : '"AMAN"'}, lalu berhenti pada Terminator Selesai.`,
    },
  ];

  return {
    hp,
    stepIndex,
    isKritis,
    activePath,
    activeEdges,
    currentNodeId,
    dimmedNodeId,
    variables,
    stepTitle: stepMeta[stepIndex].title,
    stepExplanation: stepMeta[stepIndex].explanation,
    nodeStates,
    edgeStates,
  };
}

/** Pure pre-play study readiness check */
export function hasStudiedStage(
  studiedStages: readonly StageKey[] | undefined,
  stageKey: StageKey
): boolean {
  if (!studiedStages) return false;
  return studiedStages.includes(stageKey);
}

/** Pure immutable helper to mark a stage's study material as understood */
export function markStageStudiedInList(
  studiedStages: readonly StageKey[] | undefined,
  stageKey: StageKey
): StageKey[] {
  const base = studiedStages ? [...studiedStages] : [];
  if (!base.includes(stageKey)) {
    base.push(stageKey);
  }
  return base;
}
