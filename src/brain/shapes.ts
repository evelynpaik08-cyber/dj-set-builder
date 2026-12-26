export type Shape = "slow-build" | "waves" | "high-energy";

/** The energy each shape wants, from 0 (the set's first song) to 1 (its last). */
export const SHAPES: Record<Shape, (progress: number) => number> = {
  // Climbs from 3 to 9, then holds the peak at the end.
  "slow-build": (progress) => 3 + 6 * Math.min(1, progress / 0.85),
  // Rises and falls two and a half times, a little higher each time.
  waves: (progress) => 5.5 + 1.5 * progress + 2 * Math.sin(2 * Math.PI * (2.5 * progress - 0.25)),
  // Stays high, with one breather in the middle.
  "high-energy": (progress) => (progress > 0.4 && progress < 0.6 ? 6.5 : 8.5),
};

export function isShape(value: string): value is Shape {
  return Object.hasOwn(SHAPES, value);
}
