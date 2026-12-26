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

/** True when any artist is on both songs, guests included. */
export function sharesArtist(a: Song, b: Song): boolean {
  return a.artists.some((artist) => b.artists.includes(artist));
}
