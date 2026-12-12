export const TOUCH_GESTURE_CLASS = "select-none touch-pan-y";

export function capturePointer(target: EventTarget | null, pointerId: number) {
  if (target instanceof Element && "setPointerCapture" in target) {
    try {
      target.setPointerCapture(pointerId);
    } catch {
      // Ignore synthetic pointer ids without active capture support
    }
  }
}

export function releasePointer(target: EventTarget | null, pointerId: number) {
  if (target instanceof Element && "releasePointerCapture" in target) {
    try {
      if (target.hasPointerCapture(pointerId)) {
        target.releasePointerCapture(pointerId);
      }
    } catch {
      // Ignore synthetic pointer ids
    }
  }
}
