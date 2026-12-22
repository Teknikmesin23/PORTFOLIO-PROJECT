import type { MouseEvent as ReactMouseEvent } from 'react';

export const THEME_REVEAL_DURATION_MS = 260;
export const THEME_HEADER_RIPPLE_DURATION_MS = 160;

export interface RevealOrigin {
  x: number;
  y: number;
  radius: number;
}

export interface MinimalClickEvent {
  clientX?: number;
  clientY?: number;
  detail?: number;
  currentTarget?: EventTarget | null;
}

export function computeMaxRevealRadius(
  x: number,
  y: number,
  width: number,
  height: number
): number {
  const dx = Math.max(x, width - x);
  const dy = Math.max(y, height - y);
  return Math.ceil(Math.hypot(dx, dy));
}

/**
 * Computes the soft circle origin & farthest-corner radius relative to a container.
 * - Mouse / touch clicks use exact pointer coordinates clamped inside the target button/icon.
 * - Keyboard activations (detail === 0 or 0,0) use the button's geometric center.
 */
export function computeRevealOrigin(
  event: MinimalClickEvent | undefined,
  width: number,
  height: number
): RevealOrigin {
  let x = width / 2;
  let y = height / 2;

  const isKeyboard =
    !event ||
    event.detail === 0 ||
    (event.clientX === 0 && event.clientY === 0);

  if (!isKeyboard && typeof event?.clientX === 'number' && typeof event?.clientY === 'number') {
    x = Math.min(Math.max(event.clientX, 0), width);
    y = Math.min(Math.max(event.clientY, 0), height);
  } else if (
    event?.currentTarget &&
    typeof (event.currentTarget as Element).getBoundingClientRect === 'function'
  ) {
    const rect = (event.currentTarget as Element).getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      x = Math.min(Math.max(rect.left + rect.width / 2, 0), width);
      y = Math.min(Math.max(rect.top + rect.height / 2, 0), height);
    }
  }

  return {
    x,
    y,
    radius: computeMaxRevealRadius(x, y, width, height),
  };
}

/**
 * Computes the local ripple circle coordinates strictly relative to the menu header layer.
 */
export function computeLocalRippleGeometry(
  hostRect: { left: number; top: number; width: number; height: number },
  targetRect: { left: number; top: number; width: number; height: number } | null,
  event: MinimalClickEvent | undefined,
  nextTheme: 'light' | 'dark'
): RevealOrigin {
  let x = hostRect.width / 2;
  let y = hostRect.height / 2;

  if (targetRect && targetRect.width > 0 && targetRect.height > 0) {
    const isKeyboard =
      !event ||
      event.detail === 0 ||
      (event.clientX === 0 && event.clientY === 0);

    // Originate from the chosen sun (right slot) or moon (left slot) icon inside ThemeToggle
    const slotCenterX =
      nextTheme === 'dark'
        ? targetRect.left + targetRect.width * 0.25
        : targetRect.left + targetRect.width * 0.75;
    const slotCenterY = targetRect.top + targetRect.height / 2;

    if (!isKeyboard && typeof event?.clientX === 'number' && typeof event?.clientY === 'number') {
      const ptrInsideBtn =
        event.clientX >= targetRect.left &&
        event.clientX <= targetRect.left + targetRect.width &&
        event.clientY >= targetRect.top &&
        event.clientY <= targetRect.top + targetRect.height;
      x = (ptrInsideBtn ? event.clientX : slotCenterX) - hostRect.left;
      y = (ptrInsideBtn ? event.clientY : slotCenterY) - hostRect.top;
    } else {
      x = slotCenterX - hostRect.left;
      y = slotCenterY - hostRect.top;
    }
  }

  x = Math.min(Math.max(x, 0), Math.max(hostRect.width, 1));
  y = Math.min(Math.max(y, 0), Math.max(hostRect.height, 1));

  return {
    x,
    y,
    radius: computeMaxRevealRadius(x, y, hostRect.width, hostRect.height),
  };
}

export function shouldUseReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function resolveSystemPreferredTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

let activeAnimation: Animation | null = null;
let activeRippleEl: HTMLElement | null = null;
let rippleCleanupTimer: number | null = null;
let transitionSeq = 0;

function cleanupActiveRipple() {
  if (rippleCleanupTimer !== null) {
    window.clearTimeout(rippleCleanupTimer);
    rippleCleanupTimer = null;
  }
  if (activeAnimation) {
    try {
      activeAnimation.cancel();
    } catch {
      // ignore if already finished
    }
    activeAnimation = null;
  }
  if (activeRippleEl) {
    activeRippleEl.remove();
    activeRippleEl = null;
  }
}

/**
 * Applies the new theme immediately via root CSS variables (`data-theme`) and plays
 * a lightweight localized soft circle effect confined strictly to the menu header
 * (`[data-theme-ripple-layer]`). Uses ONLY `transform` and `opacity` (260ms ease-out),
 * sits behind controls (`pointer-events: none`), never animates blur/shadow/backdrop,
 * and safely cancels previous effects on rapid repeated clicks.
 */
export function runLocalThemeRipple(options: {
  event?: ReactMouseEvent<HTMLElement> | MinimalClickEvent;
  nextTheme: 'light' | 'dark';
  applyTheme: () => void;
  durationMs?: number;
}): 'ripple' | 'instant' {
  const {
    event,
    nextTheme,
    applyTheme,
    durationMs = THEME_HEADER_RIPPLE_DURATION_MS,
  } = options;

  if (typeof document === 'undefined' || typeof window === 'undefined') {
    applyTheme();
    return 'instant';
  }

  cleanupActiveRipple();
  const seq = ++transitionSeq;

  if (shouldUseReducedMotion()) {
    applyTheme();
    return 'instant';
  }

  const triggerEl =
    event?.currentTarget instanceof Element ? event.currentTarget : null;
  const hostEl =
    triggerEl?.closest<HTMLElement>('[data-theme-ripple-host]') ?? null;
  const layerEl =
    hostEl?.querySelector<HTMLElement>('[data-theme-ripple-layer]') ?? null;

  if (!layerEl) {
    applyTheme();
    return 'instant';
  }

  const hostRect = layerEl.getBoundingClientRect();
  if (hostRect.width <= 0 || hostRect.height <= 0) {
    applyTheme();
    return 'instant';
  }

  const targetRect = triggerEl ? triggerEl.getBoundingClientRect() : null;
  const { x, y, radius } = computeLocalRippleGeometry(
    hostRect,
    targetRect,
    event,
    nextTheme
  );

  // Read the geometry before changing the theme to avoid forced synchronous layout.
  applyTheme();
  const diameter = Math.ceil(radius * 2);
  const circle = document.createElement('span');
  circle.className = 'theme-ripple-circle';
  circle.dataset.rippleTheme = nextTheme;
  circle.style.width = `${diameter}px`;
  circle.style.height = `${diameter}px`;
  circle.style.left = `${x - radius}px`;
  circle.style.top = `${y - radius}px`;
  circle.style.background =
    nextTheme === 'dark'
      ? 'radial-gradient(circle, rgba(255, 92, 61, 0.24) 0%, rgba(255, 92, 61, 0.08) 46%, rgba(17, 18, 21, 0) 72%)'
      : 'radial-gradient(circle, rgba(255, 168, 56, 0.3) 0%, rgba(255, 118, 64, 0.1) 46%, rgba(246, 244, 239, 0) 72%)';

  layerEl.appendChild(circle);
  activeRippleEl = circle;

  if (typeof circle.animate === 'function') {
    const anim = circle.animate(
      [
        { transform: 'scale(0)', opacity: 0.92 },
        { transform: 'scale(1)', opacity: 0 },
      ],
      {
        duration: durationMs,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );
    activeAnimation = anim;
    anim.onfinish = () => {
      if (seq === transitionSeq) {
        cleanupActiveRipple();
      }
    };
    anim.oncancel = () => {
      circle.remove();
    };
  }

  rippleCleanupTimer = window.setTimeout(() => {
    if (seq === transitionSeq) {
      cleanupActiveRipple();
    }
  }, durationMs + 80);

  return 'ripple';
}
