import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_FLOWCHART_HP,
  FLOWCHART_MAX_STEP,
  FLOWCHART_NODES,
  FLOWCHART_NODE_LIST,
  evaluateFlowchartState,
  hasStudiedStage,
  markStageStudiedInList,
} from './flowchartSimRules';

test('Flowchart simulator defines all 6 official symbols with accurate labels and metadata', () => {
  assert.equal(FLOWCHART_NODE_LIST.length, 6);
  assert.equal(FLOWCHART_NODES.start.shape, 'terminator');
  assert.equal(FLOWCHART_NODES.input.shape, 'io');
  assert.equal(FLOWCHART_NODES.decision.shape, 'decision');
  assert.equal(FLOWCHART_NODES.process_kritis.shape, 'process');
  assert.equal(FLOWCHART_NODES.process_aman.shape, 'process');
  assert.equal(FLOWCHART_NODES.end.shape, 'terminator');
  assert.equal(DEFAULT_FLOWCHART_HP, 40);
  assert.equal(FLOWCHART_MAX_STEP, 4);
});

test('Flowchart simulator routes hp < 50 to KRITIS branch and dims AMAN branch', () => {
  const s0 = evaluateFlowchartState(40, 0);
  assert.equal(s0.isKritis, true);
  assert.deepEqual(s0.activePath, ['start', 'input', 'decision', 'process_kritis', 'end']);
  assert.equal(s0.currentNodeId, 'start');
  assert.equal(s0.nodeStates.start, 'current');
  assert.equal(s0.nodeStates.process_aman, 'dimmed');
  assert.equal(s0.edgeStates.decision_to_aman, 'dimmed');
  assert.equal(s0.edgeStates.aman_to_end, 'dimmed');
  assert.equal(s0.variables.hpDisplay, '-');
  assert.equal(s0.variables.conditionDisplay, '-');
  assert.equal(s0.variables.statusDisplay, '-');

  const s1 = evaluateFlowchartState(40, 1);
  assert.equal(s1.currentNodeId, 'input');
  assert.equal(s1.edgeStates.start_to_input, 'flowing');
  assert.equal(s1.variables.hpDisplay, '40');
  assert.equal(s1.variables.conditionDisplay, '-');
  assert.equal(s1.variables.statusDisplay, '-');

  const s2 = evaluateFlowchartState(40, 2);
  assert.equal(s2.currentNodeId, 'decision');
  assert.equal(s2.edgeStates.input_to_decision, 'flowing');
  assert.equal(s2.variables.conditionDisplay, 'TRUE');
  assert.equal(s2.variables.statusDisplay, '-');

  const s3 = evaluateFlowchartState(40, 3);
  assert.equal(s3.currentNodeId, 'process_kritis');
  assert.equal(s3.edgeStates.decision_to_kritis, 'flowing');
  assert.equal(s3.variables.statusDisplay, '"KRITIS"');
  assert.equal(s3.variables.statusTone, 'kritis');

  const s4 = evaluateFlowchartState(40, 4);
  assert.equal(s4.currentNodeId, 'end');
  assert.equal(s4.edgeStates.kritis_to_end, 'flowing');
  assert.equal(s4.nodeStates.process_kritis, 'visited');
  assert.equal(s4.nodeStates.end, 'current');
});

test('Flowchart simulator routes hp >= 50 to AMAN branch and dims KRITIS branch in real time', () => {
  for (const hpVal of [50, 75, 100]) {
    const evalState = evaluateFlowchartState(hpVal, 3);
    assert.equal(evalState.isKritis, false);
    assert.deepEqual(evalState.activePath, ['start', 'input', 'decision', 'process_aman', 'end']);
    assert.equal(evalState.currentNodeId, 'process_aman');
    assert.equal(evalState.nodeStates.process_kritis, 'dimmed');
    assert.equal(evalState.edgeStates.decision_to_kritis, 'dimmed');
    assert.equal(evalState.edgeStates.kritis_to_end, 'dimmed');
    assert.equal(evalState.edgeStates.decision_to_aman, 'flowing');
    assert.equal(evalState.variables.hpDisplay, String(hpVal));
    assert.equal(evalState.variables.conditionDisplay, 'FALSE');
    assert.equal(evalState.variables.statusDisplay, '"AMAN"');
    assert.equal(evalState.variables.statusTone, 'aman');
  }
});

test('Pre-play study readiness helpers track studiedStages cleanly without duplicates', () => {
  assert.equal(hasStudiedStage(undefined, 'stage_1'), false);
  assert.equal(hasStudiedStage([], 'stage_1'), false);

  const after1 = markStageStudiedInList([], 'stage_1');
  assert.deepEqual(after1, ['stage_1']);
  assert.equal(hasStudiedStage(after1, 'stage_1'), true);
  assert.equal(hasStudiedStage(after1, 'stage_2'), false);

  const afterDup = markStageStudiedInList(after1, 'stage_1');
  assert.deepEqual(afterDup, ['stage_1']);

  const after2 = markStageStudiedInList(afterDup, 'stage_2');
  assert.deepEqual(after2, ['stage_1', 'stage_2']);
});
