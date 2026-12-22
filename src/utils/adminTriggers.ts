export const ADMIN_SHORTCUT_SEQUENCE = ['d', 'z'] as const;
export const ADMIN_SHORTCUT_WINDOW_MS = 3000;
export const ADMIN_LONG_PRESS_MS = 5000;
export const ADMIN_LONG_PRESS_MOVE_THRESHOLD_PX = 10;

export interface AdminShortcutState {
  step: number;
  startedAtMs: number;
}

export const INITIAL_ADMIN_SHORTCUT_STATE: AdminShortcutState = {
  step: 0,
  startedAtMs: 0,
};

export interface ShortcutKeyInput {
  key: string;
  shiftKey: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  repeat?: boolean;
  nowMs: number;
  isEditableTarget: boolean;
}

export function isEditableEventTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as {
    tagName?: string;
    isContentEditable?: boolean;
    getAttribute?: (name: string) => string | null;
    closest?: (selector: string) => unknown;
  };

  if (el.isContentEditable) return true;

  const tag = String(el.tagName ?? '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }

  if (typeof el.getAttribute === 'function') {
    const role = el.getAttribute('role');
    if (role === 'textbox' || role === 'combobox') return true;
  }

  if (typeof el.closest === 'function') {
    if (el.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]')) {
      return true;
    }
  }

  return false;
}

/**
 * Pure state transition for the desktop hidden admin trigger:
 * Hold Shift and press D -> Z sequentially within 3 seconds.
 */
export function advanceAdminShortcut(
  state: AdminShortcutState,
  input: ShortcutKeyInput,
  sequence: readonly string[] = ADMIN_SHORTCUT_SEQUENCE
): { nextState: AdminShortcutState; triggered: boolean } {
  if (input.isEditableTarget) {
    return { nextState: INITIAL_ADMIN_SHORTCUT_STATE, triggered: false };
  }

  if (!input.shiftKey || input.ctrlKey || input.metaKey || input.altKey) {
    return { nextState: INITIAL_ADMIN_SHORTCUT_STATE, triggered: false };
  }

  const normalizedKey = input.key.toLowerCase();

  // Holding Shift itself should not reset an in-progress sequence
  if (normalizedKey === 'shift') {
    if (state.step > 0 && input.nowMs - state.startedAtMs > ADMIN_SHORTCUT_WINDOW_MS) {
      return { nextState: INITIAL_ADMIN_SHORTCUT_STATE, triggered: false };
    }
    return { nextState: state, triggered: false };
  }

  if (input.repeat) {
    return { nextState: state, triggered: false };
  }

  const expectedKey = sequence[state.step];
  const withinWindow =
    state.step === 0 || input.nowMs - state.startedAtMs <= ADMIN_SHORTCUT_WINDOW_MS;

  if (withinWindow && normalizedKey === expectedKey) {
    const nextStep = state.step + 1;
    if (nextStep >= sequence.length) {
      return { nextState: INITIAL_ADMIN_SHORTCUT_STATE, triggered: true };
    }
    return {
      nextState: {
        step: nextStep,
        startedAtMs: state.step === 0 ? input.nowMs : state.startedAtMs,
      },
      triggered: false,
    };
  }

  // Allow fresh start if user restarts with 'd' while holding Shift
  if (normalizedKey === sequence[0]) {
    return {
      nextState: {
        step: 1,
        startedAtMs: input.nowMs,
      },
      triggered: false,
    };
  }

  return { nextState: INITIAL_ADMIN_SHORTCUT_STATE, triggered: false };
}

export function hasLongPressMoved(
  startX: number,
  startY: number,
  currentX: number,
  currentY: number,
  thresholdPx = ADMIN_LONG_PRESS_MOVE_THRESHOLD_PX
): boolean {
  return Math.hypot(currentX - startX, currentY - startY) > thresholdPx;
}

/** Moderator shortcut is a local navigation preference, never authentication. */
export function moderatorShortcutSequence():readonly string[]{try{const v=localStorage.getItem('daffa_moderator_shortcut');return ['m',v==='mo'?'o':v==='mx'?'x':'z'];}catch{return ['m','z'];}}
