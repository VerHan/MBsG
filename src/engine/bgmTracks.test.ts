import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BGM_TRACKS,
  midiToFreq,
  resolveBgmDuckFactor,
  resolveBgmTrack,
  type BgmTrackId,
} from './bgmTracks';

test('midiToFreq computes accurate standard A4=440Hz and octave scaling', () => {
  assert.ok(Math.abs(midiToFreq(69) - 440) < 0.001);
  assert.ok(Math.abs(midiToFreq(81) - 880) < 0.001);
  assert.ok(Math.abs(midiToFreq(57) - 220) < 0.001);
});

test('all 6 BGM tracks have aligned step arrays and positive tempo/cutoffs', () => {
  const ids: BgmTrackId[] = ['lobby', 'stage_1', 'stage_2', 'stage_3', 'arena', 'boss'];
  for (const id of ids) {
    const track = BGM_TRACKS[id];
    assert.ok(track, `Track ${id} must exist`);
    assert.ok(track.bpm >= 80 && track.bpm <= 180);
    assert.equal(track.lead.length, track.steps, `${id} lead length`);
    assert.equal(track.arp.length, track.steps, `${id} arp length`);
    assert.equal(track.bass.length, track.steps, `${id} bass length`);
    assert.equal(track.kick.length, track.steps, `${id} kick length`);
    assert.equal(track.snare.length, track.steps, `${id} snare length`);
    assert.equal(track.hat.length, track.steps, `${id} hat length`);
    assert.equal(track.padChords.length, 4, `${id} 4-bar pad progression`);
  }
});

test('resolveBgmTrack maps Lobby, Stage 1-3, Arena, and Boss Encounter accurately', () => {
  assert.equal(resolveBgmTrack({ screen: 'platform' }), null);
  assert.equal(resolveBgmTrack({ screen: 'title' }), 'lobby');
  assert.equal(resolveBgmTrack({ screen: 'study_guide' }), 'lobby');
  assert.equal(resolveBgmTrack({ screen: 'playing', modeKey: 'stage_1', bossActive: false }), 'stage_1');
  assert.equal(resolveBgmTrack({ screen: 'playing', modeKey: 'stage_2', bossActive: false }), 'stage_2');
  assert.equal(resolveBgmTrack({ screen: 'playing', modeKey: 'stage_3', bossActive: false }), 'stage_3');
  assert.equal(resolveBgmTrack({ screen: 'playing', modeKey: 'survival', bossActive: false }), 'arena');
  assert.equal(resolveBgmTrack({ screen: 'playing', modeKey: 'defense', bossActive: false }), 'arena');
  // Boss overrides stage exploration track immediately
  assert.equal(resolveBgmTrack({ screen: 'playing', modeKey: 'stage_1', bossActive: true }), 'boss');
  assert.equal(resolveBgmTrack({ screen: 'playing', modeKey: 'stage_3', bossActive: true }), 'boss');
});

test('resolveBgmDuckFactor softly lowers music during puzzles, pause, study, and clear screens', () => {
  assert.equal(resolveBgmDuckFactor({ screen: 'playing', modeKey: 'stage_1' }), 1.0);
  assert.ok(resolveBgmDuckFactor({ screen: 'playing', puzzleOpen: true }) < 0.5);
  assert.ok(resolveBgmDuckFactor({ screen: 'playing', paused: true }) < 0.5);
  assert.ok(resolveBgmDuckFactor({ screen: 'study_guide' }) < 0.7);
  assert.ok(resolveBgmDuckFactor({ screen: 'playing', stageClear: true }) < 0.4);
});
