import { NOTES, type Key, type Song } from "@/shared/song";

// How well two songs go together, one question at a time: speed, key and artist.

/** Past this many percent apart, two songs are too different in speed to mix normally. */
export const MAX_BPM_GAP = 8;

/**
 * How far apart two BPMs are, in percent. Half and double time count as a
 * match, so 75 and 150 are 0% apart.
 */
export function bpmGap(a: number, b: number): number {
  const gaps = [a / b, (a * 2) / b, a / (b * 2)].map((ratio) => Math.max(ratio, 1 / ratio) - 1);
  return Math.min(...gaps) * 100;
}

/**
 * How two tempos relate:
 * - close: within 3%
 * - medium: 3% to 8%
 * - double: within 3% once the slower one is doubled
 * - medium-double: 3% to 8% once the slower one is doubled
 * - far: everything else
 */
export type TempoMatch = "close" | "medium" | "double" | "medium-double" | "far";

/** Up to this many percent apart, two songs can blend without a noticeable tempo change. */
const CLOSE_BPM_GAP = 3;

export function tempoMatch(a: number, b: number): TempoMatch {
  const gap = bpmGap(a, b);
  if (gap > MAX_BPM_GAP) return "far";
  // The gap without counting double time. If it's bigger, doubling is what makes them match.
  const asIs = (Math.max(a, b) / Math.min(a, b) - 1) * 100;
  if (asIs > MAX_BPM_GAP) return gap <= CLOSE_BPM_GAP ? "double" : "medium-double";
  return gap <= CLOSE_BPM_GAP ? "close" : "medium";
}

/**
 * What the next song's BPM feels like after the current one, when counting half
 * or double time is what makes them match. After 90, a 172 BPM song feels like 86.
 * Otherwise null.
 */
export function feltBpm(now: number, next: number): number | null {
  if (!tempoMatch(now, next).includes("double")) return null;
  return next > now ? next / 2 : next * 2;
}

/** True when both BPMs are known and too far apart. */
export function isTooFar(a: Song, b: Song): boolean {
  return a.bpm !== null && b.bpm !== null && bpmGap(a.bpm, b.bpm) > MAX_BPM_GAP;
}

type WheelSpot = { number: number; letter: "A" | "B" };

/** A key's place on the Camelot wheel, the key chart DJs use. A minor is 8A. */
function wheelSpot(key: Key): WheelSpot {
  const [name, mode] = key.split(" ");
  const note = NOTES.findIndex((n) => n === name);
  // A minor key shares its number with the major key three notes higher.
  const major = mode === "major" ? note : note + 3;
  return { number: ((major * 7 + 7) % 12) + 1, letter: mode === "major" ? "B" : "A" };
}

export function camelot(key: Key): string {
  const { number, letter } = wheelSpot(key);
  return `${number}${letter}`;
}

export type KeyMatch = "fits" | "close" | "clashes";

/**
 * - fits: the same key, one step around the wheel, or the major/minor partner
 * - close: just outside that, so it can work with care
 * - clashes: everything else
 */
export function keyMatch(a: Key, b: Key): KeyMatch {
  const from = wheelSpot(a);
  const to = wheelSpot(b);
  const apart = Math.abs(from.number - to.number);
  const steps = Math.min(apart, 12 - apart);
  const sameLetter = from.letter === to.letter;

  if (steps === 0 || (steps === 1 && sameLetter)) return "fits";
  if (steps === 1 || (steps === 2 && sameLetter)) return "close";
  return "clashes";
}

/**
 * What the key does when one song moves into the next:
 * - match: the keys fit, so melodies can overlap
 * - lift: a step up that sounds exciting if the overlap is short
 * - clash: everything else
 */
export type KeyMove = "match" | "lift" | "clash";

export function keyMove(a: Key, b: Key): KeyMove {
  if (keyMatch(a, b) === "fits") return "match";
  const from = wheelSpot(a);
  const to = wheelSpot(b);
  // On the wheel, 2 numbers up is 2 semitones higher and 7 numbers up is 1 semitone higher.
  const up = (to.number - from.number + 12) % 12;
  return from.letter === to.letter && (up === 2 || up === 7) ? "lift" : "clash";
}

/** The smallest key change, in semitones, that makes the next song fit. Null if 2 isn't enough. */
export function shiftToFit(a: Key, b: Key): number | null {
  const [name, mode] = b.split(" ");
  const note = NOTES.findIndex((n) => n === name);
  const shifted = (by: number) => `${NOTES[(note + by + 12) % 12]} ${mode}` as Key;
  return [1, -1, 2, -2].find((by) => keyMatch(a, shifted(by)) === "fits") ?? null;
}

/** True when any artist is on both songs, guests included. */
export function sharesArtist(a: Song, b: Song): boolean {
  return a.artists.some((artist) => b.artists.includes(artist));
}
