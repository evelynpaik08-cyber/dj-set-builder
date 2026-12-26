import { describe, expect, test } from "vitest";
import { needsInfo, type Key, type Song } from "@/shared/song";
import { testPlaylist } from "@/shared/testPlaylist";
import { keyMatch } from "./match";
import { reshuffle, setMinutes, staysPut, suggestOrder, swapOptions } from "./order";
import { makeScorer } from "./score";
import { pairId } from "./tips";
import { SHAPES, type Shape } from "./shapes";

const ids = (songs: Song[]) => songs.map((song) => song.id);
const shapes = Object.keys(SHAPES) as Shape[];

/** A plain song where only the given details matter. */
const song = (id: string, details: Partial<Song> = {}): Song => ({
  ...testPlaylist[0],
  id,
  title: id,
  artists: [id],
  bpm: 128,
  key: "A minor",
  energy: 5,
  durationMs: 210_000,
  ...details,
});

/** 60 made-up songs with a spread of speeds, keys and energy. */
const KEYS: Key[] = ["A minor", "E minor", "C major", "G major", "F# major", "Bb minor", "D minor"];
const bigPlaylist = Array.from({ length: 60 }, (_, i) =>
  song(`s${i}`, {
    bpm: 120 + ((i * 7) % 30),
    key: KEYS[i % KEYS.length],
    energy: 1 + ((i * 11) % 60) * (9 / 59),
  }),
);

describe("suggestOrder", () => {
  test("lasts about as long as asked", () => {
    for (const minutes of [30, 45, 90]) {
      const set = suggestOrder({ songs: bigPlaylist, shape: "waves", minutes });
      expect(Math.abs(set.minutes - minutes)).toBeLessThan(4);
    }
  });

  test("keeps every must-play and never repeats a song", () => {
    const mustPlays = ["s3", "s20", "s41"];
    const { songs } = suggestOrder({ songs: bigPlaylist, shape: "slow-build", mustPlays });
    expect(ids(songs)).toEqual(expect.arrayContaining(mustPlays));
    expect(new Set(ids(songs)).size).toBe(songs.length);
  });

  test("keeps locked songs in their spots, also in a reshuffle", () => {
    const locked = { 0: "s9", 7: "s30" };
    const first = suggestOrder({ songs: bigPlaylist, shape: "waves", locked });
    const second = suggestOrder({
      songs: bigPlaylist,
      shape: "waves",
      locked,
      alreadyShown: [ids(first.songs)],
    });
    for (const { songs } of [first, second]) {
      expect(songs[0].id).toBe("s9");
      expect(songs[7].id).toBe("s30");
    }
    expect(ids(second.songs)).not.toEqual(ids(first.songs));
  });

  test("gives the same set for the same request", () => {
    const request = { songs: bigPlaylist, shape: "waves" } as const;
    expect(suggestOrder(request)).toEqual(suggestOrder(request));
  });

  test("never puts far-apart BPMs together when it has a choice", () => {
    for (const shape of shapes) {
      expect(suggestOrder({ songs: bigPlaylist, shape }).tooFarAfter).toEqual([]);
      // The 174 BPM song would only fit by force, so it's left out.
      const small = suggestOrder({ songs: testPlaylist, shape });
      expect(small.tooFarAfter).toEqual([]);
      expect(ids(small.songs)).not.toContain("t15");
    }
  });

  test("puts a song between two far-apart must-plays", () => {
    const songs = [song("slow", { bpm: 120 }), song("fast", { bpm: 138 }), song("middle", { bpm: 129 })];
    const set = suggestOrder({ songs, shape: "waves", mustPlays: ["slow", "fast"] });
    expect(set.songs[1].id).toBe("middle");
    expect(set.tooFarAfter).toEqual([]);
  });

  test("says so when nothing fits between them", () => {
    const songs = [song("slow", { bpm: 100 }), song("fast", { bpm: 140 })];
    const set = suggestOrder({ songs, shape: "waves", mustPlays: ["slow", "fast"] });
    expect(set.tooFarAfter).toEqual([0]);
  });

  test("a slow build ends with more energy than it starts with", () => {
    const { songs } = suggestOrder({ songs: bigPlaylist, shape: "slow-build" });
    const average = (part: Song[]) => part.reduce((sum, s) => sum + s.energy, 0) / part.length;
    expect(average(songs.slice(-4))).toBeGreaterThan(average(songs.slice(0, 4)) + 3);
  });

  test("mostly avoids key clashes", () => {
    for (const shape of shapes) {
      const { songs } = suggestOrder({ songs: bigPlaylist, shape });
      const clashes = songs.filter((s, i) => i > 0 && keyMatch(songs[i - 1].key!, s.key!) === "clashes");
      expect(clashes.length).toBeLessThanOrEqual(2);
    }
  });

  test("skips songs that need info, unless they're must-plays", () => {
    const auto = suggestOrder({ songs: testPlaylist, shape: "waves", minutes: 60 });
    expect(auto.songs.some(needsInfo)).toBe(false);
    const asked = suggestOrder({ songs: testPlaylist, shape: "waves", mustPlays: ["t17"] });
    expect(ids(asked.songs)).toContain("t17");
  });

  test("doesn't add the same recording twice", () => {
    const songs = [song("a"), song("b"), song("a2", { title: "a", artists: ["a"] })];
    expect(suggestOrder({ songs, shape: "waves" }).songs).toHaveLength(2);
  });

  test("copes with an empty playlist and a single song", () => {
    expect(suggestOrder({ songs: [], shape: "waves" }).songs).toEqual([]);
    expect(ids(suggestOrder({ songs: [song("only")], shape: "waves" }).songs)).toEqual(["only"]);
  });
});

describe("makeScorer", () => {
  // Energy is the same everywhere, so only the detail being tested changes the score.
  const compare = (better: Partial<Song>, worse: Partial<Song>) => {
    const score = makeScorer([song("start"), song("a", better), song("b", worse)], "waves");
    expect(score([0, 1])).toBeLessThan(score([0, 2]));
  };

  test("prefers a close BPM over a matching key", () => {
    compare({ bpm: 128, key: "Eb major" }, { bpm: 140, key: "A minor" });
  });

  test("prefers a key that fits", () => compare({ key: "E minor" }, { key: "Eb major" }));

  test("prefers a different artist", () => compare({}, { artists: ["start"] }));
});

describe("setMinutes", () => {
  test("takes off half a minute for each overlap", () => {
    expect(setMinutes([song("a"), song("b"), song("c")])).toBe(3.5 * 3 - 1);
  });

  test("guesses the length of a song without one", () => {
    expect(setMinutes([song("a", { durationMs: null })])).toBe(3.5);
  });
});

describe("swapOptions", () => {
  test("offers the best fit first, and nothing already in the set", () => {
    const set = [song("a"), song("b"), song("c")];
    const songs = [...set, song("clash", { key: "Eb major" }), song("good"), song("far", { bpm: 100 })];
    expect(ids(swapOptions(set, 1, { songs, shape: "waves" }))).toEqual(["good", "clash", "far"]);
  });
});

describe("reshuffle", () => {
  const { songs: set } = suggestOrder({ songs: testPlaylist, shape: "slow-build" });
  const ids = (songs: Song[]) => songs.map((song) => song.id);

  test("keeps every song, and locked songs in their spots", () => {
    const lockedIds = [set[0].id, set[4].id, set.at(-1)!.id];
    const moved = reshuffle(set, { shape: "slow-build", lockedIds, alreadyShown: [ids(set)] });
    expect(ids(moved).sort()).toEqual(ids(set).sort());
    for (const spot of [0, 4, set.length - 1]) expect(moved[spot]).toBe(set[spot]);
    expect(ids(moved)).not.toEqual(ids(set));
  });

  test("keeps the songs of a kept pair together, in their spots", () => {
    const keptPairs = [pairId(set[3], set[4]), pairId(set[4], set[5]), pairId(set[9], set[2])];
    const moved = reshuffle(set, { shape: "slow-build", lockedIds: [set[0].id], keptPairs, alreadyShown: [ids(set)] });
    for (const spot of [0, 3, 4, 5]) expect(moved[spot]).toBe(set[spot]);
    expect(ids(moved)).not.toEqual(ids(set));
    // Songs 9 and 2 aren't next to each other, so that pair holds nothing in place.
    expect(staysPut(set, [set[0].id], keptPairs)).toEqual([0, 3, 4, 5].map((spot) => set[spot].id));
  });

  test("gives a new order every time", () => {
    const shown = [ids(set)];
    let current = set;
    for (let press = 0; press < 4; press++) {
      current = reshuffle(current, { shape: "slow-build", lockedIds: [], alreadyShown: shown });
      expect(shown).not.toContainEqual(ids(current));
      shown.push(ids(current));
    }
  });

  test("always changes something when two songs are loose, and nothing when one is", () => {
    const allBut = (count: number) => ids(set).slice(count);
    const options = { shape: "slow-build" as const, alreadyShown: [ids(set)] };
    expect(ids(reshuffle(set, { ...options, lockedIds: allBut(2) }))).toEqual([ids(set)[1], ids(set)[0], ...ids(set).slice(2)]);
    expect(reshuffle(set, { ...options, lockedIds: allBut(1) })).toBe(set);
  });
});
