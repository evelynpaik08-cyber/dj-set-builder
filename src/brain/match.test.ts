import { describe, expect, test } from "vitest";
import { NOTES } from "@/shared/song";
import { bpmGap, feltBpm, camelot, keyMatch } from "./match";

describe("bpmGap", () => {
  test("measures the gap in percent, the same both ways", () => {
    expect(bpmGap(100, 108)).toBeCloseTo(8);
    expect(bpmGap(108, 100)).toBeCloseTo(8);
  });

  test("counts half and double time as a match", () => {
    expect(bpmGap(75, 150)).toBeCloseTo(0);
    expect(bpmGap(174, 87)).toBeCloseTo(0);
  });
});

describe("camelot", () => {
  test("matches the wheel DJs use", () => {
    expect(camelot("C major")).toBe("8B");
    expect(camelot("A minor")).toBe("8A");
    expect(camelot("F# minor")).toBe("11A");
    expect(camelot("Ab minor")).toBe("1A");
    expect(camelot("E major")).toBe("12B");
  });

  test("gives all 24 keys their own spot", () => {
    const spots = NOTES.flatMap((n) => [camelot(`${n} major`), camelot(`${n} minor`)]);
    expect(new Set(spots).size).toBe(24);
  });
});

describe("keyMatch", () => {
  test("fits for the same key, a neighbor, or the major/minor partner", () => {
    expect(keyMatch("A minor", "A minor")).toBe("fits");
    expect(keyMatch("A minor", "E minor")).toBe("fits");
    expect(keyMatch("A minor", "C major")).toBe("fits");
  });

  test("goes around the wheel from 12 to 1", () => {
    expect(keyMatch("E major", "B major")).toBe("fits");
  });

  test("is close for two steps, or a diagonal step", () => {
    expect(keyMatch("A minor", "B minor")).toBe("close");
    expect(keyMatch("A minor", "G major")).toBe("close");
  });

  test("clashes for far-apart keys", () => {
    expect(keyMatch("C major", "F# major")).toBe("clashes");
  });
});

describe("feltBpm", () => {
  test("halves or doubles the next song's BPM when that's what makes them match", () => {
    expect(feltBpm(90, 172)).toBe(86);
    expect(feltBpm(150, 75)).toBe(150);
  });

  test("is null when the songs match as they are, or not at all", () => {
    expect(feltBpm(90, 92)).toBeNull();
    expect(feltBpm(90, 125)).toBeNull();
  });
});
