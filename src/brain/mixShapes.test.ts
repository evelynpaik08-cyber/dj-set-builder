import { expect, test } from "vitest";
import { mixShape, type Part } from "./mixShapes";
import { MIX_IDS } from "./mixTypes";

const lengths = [
  { half: 16, whole: 32, grooveLoop: 8 },
  { half: 32, whole: 64, grooveLoop: 16 },
];

/** Every mix type, with a short blend and a long one. */
const all = MIX_IDS.flatMap((mix) => lengths.map((length) => ({ mix, ...mixShape(mix, length) })));

const playing = (parts: Part[], beat: number) => parts.find((part) => beat >= part.from && beat < part.to);

test("the current song starts the picture and only the next one ends it", () => {
  for (const { mix, a, b, beats } of all) {
    expect(playing(a, 0), mix).toBeDefined();
    expect(playing(b, 0), mix).toBeUndefined();
    expect(playing(a, beats - 1), mix).toBeUndefined();
    expect(playing(b, beats - 1), mix).toBeDefined();
  }
});

test("a song's parts are in order, never overlap and stay in the picture", () => {
  for (const { mix, a, b, beats } of all) {
    for (const parts of [a, b]) {
      parts.forEach((part, i) => {
        expect(part.to, mix).toBeGreaterThan(part.from);
        expect(part.from, mix).toBeGreaterThanOrEqual(parts[i - 1]?.to ?? 0);
        expect(part.to, mix).toBeLessThanOrEqual(beats);
      });
    }
  }
});

test("marks are in order, and one is on the change", () => {
  for (const { mix, marks, beats, change } of all) {
    expect(marks.some((mark) => mark.beat === change), mix).toBe(true);
    marks.forEach((mark, i) => {
      expect(mark.beat, mix).toBeGreaterThan(marks[i - 1]?.beat ?? -1);
      expect(mark.step, mix).toBeGreaterThanOrEqual(marks[i - 1]?.step ?? 1);
      expect(mark.beat, mix).toBeLessThan(beats);
    });
  }
});

test("a mix that swaps the bass never plays both songs' bass at once", () => {
  const swaps = all.filter(({ marks }) => marks.some((mark) => mark.label === "Swap the bass"));
  expect(swaps.length).toBeGreaterThan(10);
  for (const { mix, a, b, beats } of swaps) {
    for (let beat = 0; beat < beats; beat++) {
      const both = [a, b].every((parts) => playing(parts, beat)?.sound.includes("l"));
      expect(both, `${mix}, beat ${beat}`).toBe(false);
    }
  }
});
