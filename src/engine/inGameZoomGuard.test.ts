import test from 'node:test';
import assert from 'node:assert/strict';
import { IN_GAME_VIEWPORT_CONTENT, evaluateInGameTouchEnd } from './inGameZoomGuard';

test('IN_GAME_VIEWPORT_CONTENT locks scale to 1.0 and disables user zoom', () => {
  assert.match(IN_GAME_VIEWPORT_CONTENT, /maximum-scale=1\.0/);
  assert.match(IN_GAME_VIEWPORT_CONTENT, /minimum-scale=1\.0/);
  assert.match(IN_GAME_VIEWPORT_CONTENT, /user-scalable=no/);
});

test('evaluateInGameTouchEnd prevents default on canvas/touch controls and double-taps while keeping HUD/modal buttons clickable', () => {
  // Always prevent browser tap/zoom defaults on canvas & virtual analog/buttons
  const onCanvas = evaluateInGameTouchEnd({
    touchCount: 1,
    nowMs: 1000,
    lastTouchEndMs: 0,
    isTouchControlOrCanvas: true,
    isNativeClickButton: false,
    isInsideScrollable: false,
  });
  assert.equal(onCanvas.preventDefault, true);

  // Double-tap on bare non-button game background within 360ms -> preventDefault = true
  const firstBgTap = evaluateInGameTouchEnd({
    touchCount: 1,
    nowMs: 1000,
    lastTouchEndMs: 0,
    isTouchControlOrCanvas: false,
    isNativeClickButton: false,
    isInsideScrollable: false,
  });
  assert.equal(firstBgTap.preventDefault, false);

  const secondBgTap = evaluateInGameTouchEnd({
    touchCount: 1,
    nowMs: 1220,
    lastTouchEndMs: firstBgTap.nextLastTouchEndMs,
    isTouchControlOrCanvas: false,
    isNativeClickButton: false,
    isInsideScrollable: false,
  });
  assert.equal(secondBgTap.preventDefault, true);

  // Native DOM buttons (Pause, Gear, Puzzle options) keep synthetic click working
  const onHudBtn = evaluateInGameTouchEnd({
    touchCount: 1,
    nowMs: 1300,
    lastTouchEndMs: 1200,
    isTouchControlOrCanvas: false,
    isNativeClickButton: true,
    isInsideScrollable: false,
  });
  assert.equal(onHudBtn.preventDefault, false);
});
