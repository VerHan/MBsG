// ============================================================
// RIFTBOUND: SLAYER CORPS — In-Game Mobile Zoom Guard
// Disables double-tap zoom & pinch-zoom ONLY while playing,
// while preserving vertical scrolling in modals and normal
// clicks on HUD/modal buttons.
// ============================================================

export const IN_GAME_VIEWPORT_CONTENT =
  'width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';

export interface TouchGuardInput {
  touchCount: number;
  nowMs: number;
  lastTouchEndMs: number;
  isTouchControlOrCanvas: boolean;
  isNativeClickButton: boolean;
  isInsideScrollable: boolean;
}

/**
 * Pure decision helper used by in-game touch listeners so we block
 * double-tap zoom & 2-finger pinch zoom without breaking normal button clicks
 * or modal vertical scrolling.
 */
export function evaluateInGameTouchEnd(input: TouchGuardInput): {
  preventDefault: boolean;
  nextLastTouchEndMs: number;
} {
  const delta = input.nowMs - input.lastTouchEndMs;
  const isDoubleTap = delta >= 0 && delta <= 360;

  // Game canvas & TouchControls (analog + action buttons) handle pointer events directly
  // and never need synthetic mouse/click events, so always suppress browser tap zoom there.
  if (input.isTouchControlOrCanvas) {
    return {
      preventDefault: true,
      nextLastTouchEndMs: input.nowMs,
    };
  }

  // Never suppress touchend on regular DOM click buttons (<button> in HUD/modals) or
  // scrollable modal areas on the first tap — CSS touch-action: manipulation / pan-y
  // prevents double-tap zoom while keeping single taps responsive.
  if (input.isNativeClickButton || input.isInsideScrollable) {
    return {
      preventDefault: false,
      nextLastTouchEndMs: input.nowMs,
    };
  }

  return {
    preventDefault: isDoubleTap,
    nextLastTouchEndMs: input.nowMs,
  };
}

export function isGameSurfaceOrTouchControl(target: EventTarget | null): boolean {
  if (!target || typeof (target as Element).closest !== 'function') return false;
  const el = target as Element;
  return Boolean(
    el.closest(
      '[data-testid="game-canvas"], [data-testid="mobile-control-deck"], [data-testid="mobile-control-overlay"], [data-testid="mobile-analog-stick"], [data-touch-btn="true"]'
    )
  );
}

export function isNativeDomClickButton(target: EventTarget | null): boolean {
  if (!target || typeof (target as Element).closest !== 'function') return false;
  const el = target as Element;
  const control = el.closest('button, a, input, select, textarea, label, [role="button"]');
  if (!control) return false;
  // TouchBtn handles PointerEvents directly and is classified as a touch control
  if (control.getAttribute('data-touch-btn') === 'true') return false;
  return true;
}

export function isInsideInGameScrollable(target: EventTarget | null): boolean {
  if (!target || typeof (target as Element).closest !== 'function') return false;
  const el = target as Element;
  return Boolean(el.closest('[data-in-game-scroll="true"], .overflow-y-auto'));
}
