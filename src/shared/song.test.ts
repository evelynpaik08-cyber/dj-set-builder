import { describe, expect, test } from "vitest";
import { needsInfo } from "./song";
import { testPlaylist } from "./testPlaylist";

const byId = (id: string) => testPlaylist.find((song) => song.id === id)!;

describe("needsInfo", () => {
  test("is false when a song has both BPM and key", () => {
    expect(needsInfo(byId("t01"))).toBe(false);
  });

  test("is true when only the key is missing", () => {
    expect(needsInfo(byId("t16"))).toBe(true);
  });

  test("is true when only the BPM is missing", () => {
    expect(needsInfo({ ...byId("t01"), bpm: null })).toBe(true);
  });
});

describe("the made-up playlist", () => {
  test("gives every song its own id", () => {
    const ids = testPlaylist.map((song) => song.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("keeps energy between 1 and 10", () => {
    for (const song of testPlaylist) {
      expect(song.energy).toBeGreaterThanOrEqual(1);
      expect(song.energy).toBeLessThanOrEqual(10);
    }
  });

  test("has enough ready songs to fill a 45-minute set", () => {
    const ready = testPlaylist.filter((song) => !needsInfo(song));
    const totalMs = ready.reduce((sum, song) => sum + (song.durationMs ?? 0), 0);
    expect(totalMs).toBeGreaterThan(45 * 60 * 1000);
  });
});
