import { type PointerEvent, type MouseEvent, useRef } from "react";

/** How far a finger has to move sideways, in pixels. */
const FAR_ENOUGH = 48;

/**
 * Swiping left goes on and swiping right goes back, like turning pages. Spread
 * the result onto an element that has the `touch-pan-y` class, which leaves
 * up-and-down scrolling to the browser.
 */
export function useSwipe(onSwipe: (step: 1 | -1) => void) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const swiped = useRef(false);

  return {
    onPointerDown: (event: PointerEvent) => {
      swiped.current = false;
      // A mouse drag selects text, so only fingers and pens swipe.
      if (event.pointerType === "mouse" || !event.isPrimary) return;
      start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    },
    onPointerUp: (event: PointerEvent) => {
      const from = start.current;
      start.current = null;
      if (!from || from.id !== event.pointerId) return;
      const [x, y] = [event.clientX - from.x, event.clientY - from.y];
      if (Math.abs(x) < FAR_ENOUGH || Math.abs(x) < Math.abs(y) * 1.5) return;
      swiped.current = true;
      onSwipe(x < 0 ? 1 : -1);
    },
    onPointerCancel: () => {
      start.current = null;
    },
    // A swipe that starts and ends on a button shouldn't press it.
    onClickCapture: (event: MouseEvent) => {
      if (!swiped.current) return;
      swiped.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
