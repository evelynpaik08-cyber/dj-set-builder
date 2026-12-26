import { expect, test } from "vitest";
import { beatLines, ROW } from "./beatLines";

const part = { from: 0, to: 32, sound: "lmh", volume: [1, 1] } as const;
const heights = (path: string) => [...path.matchAll(/v([\d.]+)/g)].map((match) => Number(match[1]));

test("draws bass only while the bass is on", () => {
  expect(beatLines([{ ...part, volume: [1, 1] }], "a", 6).bass).not.toBe("");
  expect(beatLines([{ ...part, volume: [1, 1], sound: "mh" }], "a", 6).bass).toBe("");
});

test("lines get shorter as a song fades out, and never leave their row", () => {
  const { bass, rest } = beatLines([{ ...part, volume: [1, 0] }], "a", 6);
  const all = heights(bass);
  expect(all[0]).toBeGreaterThan(all.at(-1)! * 5);
  expect(Math.max(...all, ...heights(rest))).toBeLessThanOrEqual(ROW);
});

test("a loop repeats the same lines", () => {
  const all = heights(beatLines([{ ...part, volume: [1, 1], loop: 4 }], "a", 6).rest);
  expect(all.slice(0, 24)).toEqual(all.slice(24, 48));
});
