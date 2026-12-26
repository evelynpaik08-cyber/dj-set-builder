import type { Song } from "@/shared/song";
import { MAX_BPM_GAP, bpmGap, keyMatch, sharesArtist } from "./match";
import { SHAPES, type Shape } from "./shapes";

// Gives a whole set penalty points. The lower the score, the better the set.
// The numbers follow the PRD's priorities: BPM, energy, key, similar sound,
// variety. They're a starting point to tune by listening, not proven values.

const POINTS = {
  /** For each level of energy away from the shape. */
  offShape: 0.75,
  /** For each level of a jump past the free ones. */
  energyJump: 1.5,
  key: { fits: 0, close: 0.8, clashes: 2.5 },
  sound: 0.8,
  artistInARow: 2,
  artistOneApart: 1,
};

/** Energy can move this many levels between songs for free. */
const FREE_ENERGY_STEP = 2;

/** About how different two random songs are, for songs we have no sound data for. */
const UNKNOWN_SOUND = 1.4;

function bpmPoints(a: Song, b: Song): number {
  // Only a must-play can be missing its BPM. Treat it as a stretch, not a match.
  if (a.bpm === null || b.bpm === null) return 1;
  const gap = bpmGap(a.bpm, b.bpm);
  if (gap <= 3) return gap * 0.1;
  if (gap <= 5) return 0.3 + (gap - 3) * 0.35;
  if (gap <= MAX_BPM_GAP) return 1 + (gap - 5);
  // Far more than anything else can add up to, so this only happens when it must.
  return 40 + gap;
}

function keyPoints(a: Song, b: Song): number {
  if (a.key === null || b.key === null) return POINTS.key.close;
  return POINTS.key[keyMatch(a.key, b.key)];
}

/**
 * Turns each song's sound into numbers that can be compared fairly. Each one
 * says how unusual the song is for this playlist, so a trait that barely
 * changes from song to song counts as much as one that changes a lot.
 */
function soundProfiles(songs: Song[]): (number[] | null)[] {
  const raw = songs.map(({ sound }) =>
    sound && [
      sound.danceability,
      sound.valence,
      sound.instrumentalness,
      sound.speechiness,
      // Most dance songs sit very close to 0, and the logarithm spreads those out.
      Math.log(sound.acousticness + 0.0001),
    ],
  );
  const known = raw.filter((traits) => traits !== null);
  if (known.length === 0) return raw;

  const averages = known[0].map((_, t) => known.reduce((sum, s) => sum + s[t], 0) / known.length);
  const spreads = averages.map(
    (average, t) =>
      Math.sqrt(known.reduce((sum, s) => sum + (s[t] - average) ** 2, 0) / known.length) || 1,
  );
  return raw.map((traits) => traits && traits.map((v, t) => (v - averages[t]) / spreads[t]));
}

function soundDifference(a: number[] | null, b: number[] | null): number {
  if (!a || !b) return UNKNOWN_SOUND;
  return Math.sqrt(a.reduce((sum, value, t) => sum + (value - b[t]) ** 2, 0) / a.length);
}

/**
 * Prepares a scorer for a list of songs. It takes a set as places in that list,
 * such as [4, 0, 2]. Every pair is worked out once up front, because finding a
 * good order means scoring tens of thousands of sets.
 */
export function makeScorer(songs: Song[], shape: Shape): (set: number[]) => number {
  const profiles = soundProfiles(songs);
  const shared = songs.map((a) => songs.map((b) => sharesArtist(a, b)));
  const pairs = songs.map((a, i) =>
    songs.map((b, j) => {
      const jump = Math.max(0, Math.abs(a.energy - b.energy) - FREE_ENERGY_STEP);
      return (
        bpmPoints(a, b) +
        jump * POINTS.energyJump +
        keyPoints(a, b) +
        soundDifference(profiles[i], profiles[j]) * POINTS.sound +
        (shared[i][j] ? POINTS.artistInARow : 0)
      );
    }),
  );
  const target = SHAPES[shape];

  return (set) => {
    let points = 0;
    for (let i = 0; i < set.length; i++) {
      const progress = set.length > 1 ? i / (set.length - 1) : 0;
      points += Math.abs(songs[set[i]].energy - target(progress)) * POINTS.offShape;
      if (i > 0) points += pairs[set[i - 1]][set[i]];
      if (i > 1 && shared[set[i - 2]][set[i]]) points += POINTS.artistOneApart;
    }
    return points;
  };
}
