export interface SwipeResolutionInput {
  dx: number;
  dy: number;
  thresholdPx?: number;
  ratio?: number;
}

export interface AutoplayGateState {
  count: number;
  isPageVisible: boolean;
  isExternallyPaused: boolean;
  isTouchActive: boolean;
  isHoverPaused: boolean;
  isPauseLocked: boolean;
  isReactionOpen: boolean;
  isMenuOpen: boolean;
  isConfirmingDelete: boolean;
}

export const AUTOPLAY_ADMIN_MS = 3000;
export const AUTOPLAY_VISITOR_MS = 3000;
export const SWIPE_THRESHOLD_PX = 44;
export const SWIPE_AXIS_RATIO = 1.35;

/**
 * Computes consistent autoplay display duration in milliseconds
 * strictly from the active comment author's role:
 * - Admin comment:   3000 ms (3 seconds)
 * - Visitor comment: 3000 ms (3 seconds)
 */
export function computeCommentReadDurationMs(comment: {
  isAdmin?: boolean;
}): number {
  return comment.isAdmin ? AUTOPLAY_ADMIN_MS : AUTOPLAY_VISITOR_MS;
}

/**
 * Resolves remaining timer milliseconds after a pause elapsed interval.
 */
export function computeRemainingMs(
  previousRemainingMs: number,
  startedAtMs: number | null,
  nowMs: number
): number {
  if (!Number.isFinite(previousRemainingMs) || previousRemainingMs <= 0) return 0;
  if (startedAtMs === null || !Number.isFinite(startedAtMs)) return Math.round(previousRemainingMs);
  const elapsed = Math.max(0, nowMs - startedAtMs);
  return Math.max(0, Math.round(previousRemainingMs - elapsed));
}

/**
 * Resolves a completed touch/pointer gesture into strictly ONE step:
 * - Swipe left (dx <= -threshold)  =>  1 (next comment)
 * - Swipe right (dx >= threshold)  => -1 (previous comment)
 * - Vertical scroll or small tap   =>  0 (ignore)
 */
export function resolveSwipeDirection({
  dx,
  dy,
  thresholdPx = SWIPE_THRESHOLD_PX,
  ratio = SWIPE_AXIS_RATIO,
}: SwipeResolutionInput): -1 | 0 | 1 {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return 0;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < thresholdPx) return 0;
  if (absX < absY * ratio) return 0;
  return dx < 0 ? 1 : -1;
}

const INTERACTIVE_SWIPE_TAGS = new Set([
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'BUTTON',
  'A',
  'LABEL',
]);

/**
 * Prevents swipe navigation from hijacking taps/drags inside interactive controls.
 */
export function shouldIgnoreSwipeTarget(
  tagName: string | null | undefined,
  isContentEditable = false,
  hasInteractiveAncestor = false
): boolean {
  if (isContentEditable || hasInteractiveAncestor) return true;
  if (!tagName) return false;
  return INTERACTIVE_SWIPE_TAGS.has(tagName.toUpperCase());
}

/**
 * Single-step wrapped carousel index helper.
 */
export function computeWrappedIndex(
  current: number,
  delta: -1 | 1,
  length: number
): number {
  if (length <= 1) return 0;
  const safeCurrent = Math.max(0, Math.min(length - 1, Math.floor(current)));
  return (((safeCurrent + delta) % length) + length) % length;
}

/**
 * Computes a compact avatar strip window that always keeps the active comment visible.
 */
export function getVisibleAvatarStripIndices(
  length: number,
  activeIndex: number,
  maxVisible = 7
): { indices: number[]; overflowCount: number } {
  if (length <= 0) return { indices: [], overflowCount: 0 };
  const cap = Math.max(1, Math.floor(maxVisible));
  if (length <= cap) {
    return {
      indices: Array.from({ length }, (_, idx) => idx),
      overflowCount: 0,
    };
  }
  const safeActive = Math.max(0, Math.min(length - 1, activeIndex));
  let start = Math.max(0, safeActive - Math.floor(cap / 2));
  if (start + cap > length) {
    start = length - cap;
  }
  return {
    indices: Array.from({ length: cap }, (_, offset) => start + offset),
    overflowCount: length - cap,
  };
}

/**
 * Determines whether hovering over the card should temporarily pause autoplay.
 * Hover pause is disabled while the user explicitly unlocked/resumed from inside the card
 * until the pointer leaves and re-enters.
 */
export function computeEffectiveHoverPause(
  isPointerInside: boolean,
  hoverSuppressedUntilLeave: boolean
): boolean {
  return isPointerInside && !hoverSuppressedUntilLeave;
}

/**
 * Resolves the state update when toggling the shared pause lock (double-click or Space).
 */
export function togglePauseLockState(
  currentlyLocked: boolean,
  isPointerInside: boolean
): { nextLocked: boolean; nextHoverSuppressedUntilLeave: boolean } {
  const nextLocked = !currentlyLocked;
  if (!nextLocked && isPointerInside) {
    // Resuming while cursor is still inside starts timer immediately until leave + re-enter
    return { nextLocked: false, nextHoverSuppressedUntilLeave: true };
  }
  return { nextLocked, nextHoverSuppressedUntilLeave: false };
}

/**
 * Pure autoplay gate:
 * Runs continuously while the page is active and >1 comment exists,
 * unless paused by touch hold, hover pause, shared pause lock (double-click/Space),
 * transient popover/confirmation, or external moderation mutation.
 */
export function canAutoplayRun(state: AutoplayGateState): boolean {
  return (
    state.count > 1 &&
    state.isPageVisible &&
    !state.isExternallyPaused &&
    !state.isTouchActive &&
    !state.isHoverPaused &&
    !state.isPauseLocked &&
    !state.isReactionOpen &&
    !state.isMenuOpen &&
    !state.isConfirmingDelete
  );
}
