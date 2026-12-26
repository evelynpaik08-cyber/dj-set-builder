import { describe, expect, test } from "vitest";
import { huesIn, tintsFor } from "./tint";

const pixels = (...colors: [number, number, number][]) => colors.flatMap((color) => [...color, 255]);
const angleOf = (tint: string) => Number(tint.match(/ ([\d.]+)\)$/)![1]);
const apart = (a: string, b: string) => {
  const gap = Math.abs(angleOf(a) - angleOf(b));
  return Math.min(gap, 360 - gap);
};

const red = huesIn(pixels([200, 70, 60]));
const blue = huesIn(pixels([70, 120, 200]));

describe("huesIn", () => {
  test("puts the color that fills most of the cover first", () => {
    const hues = huesIn(pixels([70, 120, 200], [70, 120, 200], [70, 120, 200], [200, 70, 60]));
    expect(hues[0].angle).toBeCloseTo(blue[0].angle, 0);
  });

  test("finds no color in black, white and gray covers", () => {
    expect(huesIn(pixels([0, 0, 0], [255, 255, 255], [128, 128, 128]))).toEqual([]);
  });
});

describe("tintsFor", () => {
  test("uses each cover's own color", () => {
    const [first, second] = tintsFor([red, blue]);
    expect(angleOf(first)).toBeCloseTo(red[0].angle, 0);
    expect(angleOf(second)).toBeCloseTo(blue[0].angle, 0);
  });

  test("lets a song keep its own color after a song without a cover", () => {
    expect(angleOf(tintsFor([undefined, blue])[1])).toBeCloseTo(blue[0].angle, 0);
  });

  test("moves a cover's color away when the song before has it", () => {
    const [first, second, third] = tintsFor([red, red, red]);
    expect(first).toBe(tintsFor([red])[0]);
    expect(apart(first, second)).toBeCloseTo(75, 0);
    // The third can be red again, because it isn't next to the first.
    expect(third).toBe(first);
  });

  test("never gives two songs in a row colors that look alike", () => {
    const orange = huesIn(pixels([200, 110, 50]));
    const tints = tintsFor([red, red, orange, red, undefined, undefined, blue, blue, blue, []]);
    for (const [i, tint] of tints.slice(1).entries()) expect(apart(tints[i], tint)).toBeGreaterThan(50);
  });
});
