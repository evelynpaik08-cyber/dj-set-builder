import { describe, expect, test } from "vitest";
import { rankEnergy } from "./energy";
import type { Song } from "./song";
import { testPlaylist } from "./testPlaylist";

const song = (id: string, bpm: number | null, rating?: number, loudness = -6): Song => ({
  ...testPlaylist[0],
  id,
  bpm,
  energy: 5,
  intensity: rating === undefined ? null : { rating, loudness },
});

const energies = (songs: Song[]) => rankEnergy(songs).map(({ energy }) => energy);

describe("rankEnergy", () => {
  test("runs from 1 for the calmest song to 10 for the most intense", () => {
    expect(energies([song("a", 140, 0.9, -3), song("b", 120, 0.5, -9), song("c", 128, 0.7, -6)]))
      .toEqual([10, 1, 5.5]);
  });

  test("counts the energy rating more than loudness and BPM together", () => {
    const [intense, loudAndFast] = energies([song("a", 120, 0.9, -9), song("b", 140, 0.5, -3)]);
    expect(intense).toBeGreaterThan(loudAndFast);
  });

  test("treats 75 BPM like 150", () => {
    const [half, slower] = energies([song("a", 75, 0.7), song("b", 128, 0.7)]);
    expect(half).toBeGreaterThan(slower);
  });

  test("leaves songs without measurements alone", () => {
    expect(energies([song("a", 120, 0.5), song("b", null), song("c", 140, 0.9)])[1]).toBe(5);
  });

  test("gives a song on its own the default", () => {
    expect(energies([{ ...song("a", 120, 0.9), energy: 9 }])).toEqual([5]);
  });
});
