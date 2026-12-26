import type { MixId } from "./mixTypes";

// What each mix does to the two songs, beat by beat, so the screen can draw it.
// The change usually happens on beat 40, and a new phrase starts every 32 beats.

/** What can be heard: l is lows (bass and kick), m is mids (vocals and melody), h is highs (hi-hats). */
export type Sound = "lmh" | "mh" | "lm" | "lh" | "l" | "m" | "h";

export type Part = {
  /** In beats from the start of the picture. */
  from: number;
  to: number;
  sound: Sound;
  /** Volume at the start and the end, from 0 to 1. */
  volume: [number, number];
  /** How many beats repeat, if this part is a loop or a roll. */
  loop?: number;
};

export type Mark = {
  /** The step in the guide that this goes with, counted from 1. */
  step: number;
  beat: number;
  /** A few words, because there's little room. */
  label: string;
};

export type MixShape = {
  /** How many beats the picture covers. */
  beats: number;
  /** The song that's playing, and the next one. Gaps are silent. */
  a: Part[];
  b: Part[];
  marks: Mark[];
  /** The beat where the next song takes over. One of the marks is on it. */
  change: number;
};

/** Every phrase starts this many beats after the last one, with the first on beat 8. */
export const PHRASE = 32;
export const FIRST_PHRASE = 8;

type Lengths = {
  /** Half of the blend and the whole blend, in beats, as the steps say them. */
  half: number;
  whole: number;
  grooveLoop: number;
};

const LENGTH = 80;
const CHANGE = 40;

const part = (from: number, to: number, sound: Sound = "lmh", volume: [number, number] = [1, 1], loop?: number): Part =>
  ({ from, to, sound, volume, loop });
const fade = (from: number, to: number, sound: Sound = "mh", start = 1) => part(from, to, sound, [start, 0]);
const loop = (from: number, to: number, beats: number, sound: Sound = "lmh", volume = 1) =>
  part(from, to, sound, [volume, volume], beats);

type Row = [step: number, beat: number, label: string];

function shape(a: Part[], b: Part[], rows: Row[], { beats = LENGTH, change = CHANGE } = {}): MixShape {
  return { beats, change, a, b, marks: rows.map(([step, beat, label]) => ({ step, beat, label })) };
}

/** The current song plays in full until the change, and the next one from there. */
const before = part(0, CHANGE);
const after = part(CHANGE, LENGTH);
/** Straight into the next song, with these steps marked. */
const cut = (rows: Row[]) => shape([before], [after], rows);

const shapes: Record<MixId, (lengths: Lengths) => MixShape> = {
  // ---- Smooth ----
  "tease-the-hook": ({ half }) =>
    shape(
      [before, fade(40, 48)],
      [loop(40 - half, 40, 4, "m", 0.6), after],
      [[2, 40 - half, "Tease"], [3, 40, "Swap bass"]],
    ),
  "drum-bed": ({ grooveLoop }) =>
    shape(
      [part(0, 8), loop(8, 40, grooveLoop, "lh"), fade(40, 56, "h")],
      [part(24, 40, "mh"), after],
      [[1, 8, "Loop drums"], [2, 24, "Bring in"], [3, 40, "Swap bass"]],
    ),
  "late-bass-swap": ({ half }) =>
    shape(
      [before, fade(40, 40 + half)],
      [part(40 - half, 40, "mh"), after],
      [[1, 40 - half, "Start"], [3, 40, "Swap bass"], [4, 40 + half, "Faded out"]],
    ),
  "filter-handoff": ({ half }) =>
    shape(
      [part(0, 40 - half), part(40 - half, 40 - half / 2, "mh"), part(40 - half / 2, 40, "h"), fade(40, 44, "h")],
      [part(40 - half, 40 - half / 2, "h"), part(40 - half / 2, 40, "mh"), after],
      [[1, 40 - half, "Start"], [2, 40 - half / 2, "Cross filters"], [3, 40, "Fader down"]],
    ),
  "key-nudge": ({ whole }) =>
    shape(
      [part(0, 8), fade(8, 8 + whole, "lmh")],
      [part(8, 8 + whole, "lmh", [0, 1]), part(8 + whole, 24 + whole)],
      [[3, 8, "Start"], [3, 8 + whole, "Blended"]],
      { beats: 24 + whole, change: 8 + whole },
    ),
  "outro-stretch": () =>
    shape(
      [part(0, 8), loop(8, 40, 16), fade(40, 56)],
      [part(24, 40, "mh"), after],
      [[1, 8, "Loop"], [2, 24, "Bring in"], [3, 40, "Swap bass"]],
    ),
  "intro-hold": ({ grooveLoop }) =>
    shape(
      [before, fade(40, 48)],
      [loop(8, 40, grooveLoop, "h"), after],
      [[1, 8, "Loop intro"], [3, 40, "Swap bass"]],
    ),
  "layer-by-layer": ({ half }) =>
    shape(
      [part(0, 40 - half / 2), part(40 - half / 2, 40, "lm"), fade(40, 40 + half / 2, "m")],
      [part(40 - half, 40 - half / 2, "m"), part(40 - half / 2, 40, "mh"), after],
      [[1, 40 - half, "Mids in"], [2, 40 - half / 2, "Swap highs"], [3, 40, "Swap bass"], [4, 40 + half / 2, "Faded out"]],
    ),
  "shared-breakdown": () =>
    shape(
      [part(0, 8), fade(8, 40, "m")],
      [part(8, 40, "m", [0, 1]), after],
      [[2, 8, "Cross faders"], [3, 40, "Beat returns"]],
    ),
  "backwards-start": () =>
    shape([before, fade(40, 44)], [part(8, 40, "m", [0, 1]), after], [[3, 8, "Intro in"], [3, 40, "Drums arrive"]]),
  "hat-swap": () =>
    shape(
      [part(0, 8), part(8, 40, "lm"), fade(40, 56, "m")],
      [part(24, 40, "mh"), after],
      [[1, 8, "Hi-hats out"], [2, 24, "Start"], [3, 40, "Swap bass"]],
    ),
  "one-note-bridge": () =>
    shape(
      [part(0, 8), loop(8, 40, 1, "m"), fade(40, 48, "m")],
      [after],
      [[2, 8, "Loop one beat"], [3, 40, "Bring in"]],
    ),

  // ---- Punchy ----
  "loop-squeeze": () =>
    shape(
      [part(0, 24), loop(24, 32, 4), loop(32, 36, 2, "mh"), loop(36, 40, 1, "h")],
      [after],
      [[2, 24, "Squeeze"], [3, 40, "Hit the cue"]],
    ),
  "drop-swap": () =>
    shape(
      [part(0, 72, "mh", [0.5, 1])],
      [part(8, 72, "mh", [0.5, 1]), part(72, 112)],
      [[2, 8, "Start"], [3, 72, "Drop"]],
      { beats: 112, change: 72 },
    ),
  "double-drop": () =>
    shape(
      [part(0, 72, "mh", [0.5, 1]), part(72, 104), fade(104, 112)],
      [part(8, 72, "mh", [0.5, 1]), part(72, 104, "mh"), part(104, 136)],
      [[2, 8, "Start"], [3, 72, "Both drops"], [3, 104, "Swap bass"]],
      { beats: 136, change: 104 },
    ),
  "hook-stabs": () =>
    shape(
      [before, part(48, 49, "m"), part(52, 53, "m"), part(56, 57, "m")],
      [after],
      [[2, 40, "Drop"], [2, 48, "Flash"], [3, 57, "Stop the loop"]],
    ),
  "drop-trade": () =>
    shape(
      [part(0, 8), part(16, 24), part(32, 40)],
      [part(8, 16), part(24, 32), after],
      [[2, 8, "Take turns"], [3, 40, "Stay"]],
    ),
  "slam-on-the-one": () => cut([[2, 8, "Count the phrase"], [3, 40, "Hit the cue"]]),
  "filter-riser": () =>
    shape(
      [part(0, 8), part(8, 24, "mh"), part(24, 40, "h")],
      [after],
      [[2, 8, "Filter up"], [3, 40, "Cut"]],
    ),
  "one-beat-blackout": () => shape([part(0, 39)], [after], [[2, 39, "Silence, then hit"]], { change: 39 }),
  "chorus-handover": () => cut([[2, 8, "Play the chorus"], [3, 40, "Switch"]]),
  "fader-tease": () =>
    shape(
      [part(0, 33), part(34, 35), part(36, 37), part(38, 40)],
      [part(33, 34), part(35, 36), part(37, 38), after],
      [[2, 32, "Tease"], [3, 40, "Switch"]],
    ),
  "drop-on-the-four": () => shape([before], [part(39, LENGTH)], [[2, 39, "Cue on beat four"]], { change: 39 }),
  "echo-fake-out": () =>
    shape(
      [part(0, 4), fade(4, 8), part(8, 36), fade(36, 44)],
      [after],
      [[2, 4, "Echo"], [3, 8, "Back in"], [4, 40, "Bring in"]],
    ),
  "stutter-fill": () =>
    shape([part(0, 39), loop(39, 40, 0.5)], [after], [[2, 39, "Roll, then cut"]], { change: 39 }),
  "drum-fill-bridge": () =>
    shape([part(0, 36), loop(36, 40, 0.5, "lh")], [after], [[2, 36, "Fill"], [3, 40, "Cut"]]),
  "noise-riser": () =>
    shape(
      [part(0, 8), part(8, 40, "mh", [0.6, 1])],
      [after],
      [[2, 8, "Noise up"], [3, 40, "Hit the cue"]],
    ),
  "filter-wobble": () =>
    shape(
      [part(0, 32), ...[32, 34, 36, 38].flatMap((beat) => [part(beat, beat + 1, "lm"), part(beat + 1, beat + 2, "mh")])],
      [after],
      [[2, 32, "Wobble"], [3, 40, "Cut"]],
    ),

  // ---- Tempo-changing ----
  "echo-exit": () =>
    shape([before, fade(40, 48, "mh", 0.7)], [part(48, LENGTH)], [[2, 40, "Echo"], [3, 48, "Start"]], { change: 48 }),
  "reverb-wash": () =>
    shape(
      [before, fade(40, 64, "m", 0.9)],
      [part(48, 72, "m", [0.2, 1]), part(72, 96)],
      [[2, 40, "Wash out"], [3, 48, "Bring in"]],
      { beats: 96, change: 48 },
    ),
  "breakdown-crossover": () =>
    shape(
      [part(0, 8), part(8, 40, "m")],
      [part(24, 40, "m", [0.4, 1]), after],
      [[1, 8, "Drums stop"], [2, 24, "Start"], [3, 40, "Mute"]],
    ),
  "tempo-ride": ({ whole, grooveLoop }) =>
    shape(
      [part(0, 8), loop(8, 24 + whole, grooveLoop), fade(24 + whole, 40 + whole, "lmh")],
      [part(8, 24, "lmh", [0, 1]), part(24, 56 + whole)],
      [[2, 8, "Blend in"], [3, 24, "Ride the tempo"], [3, 24 + whole, "Fade out"]],
      { beats: 56 + whole, change: 24 + whole },
    ),
  "smart-fader-glide": ({ half }) =>
    shape(
      [part(0, 40 - half), part(40 - half, 40, "lmh", [1, 0.6]), fade(40, 40 + half, "mh", 0.6)],
      [part(40 - half, 40, "mh", [0, 0.6]), part(40, 40 + half, "lmh", [0.6, 1]), part(40 + half, LENGTH)],
      [[2, 40 - half, "Glide"], [3, 40 + half, "Turn it off"]],
      { change: 40 + half },
    ),
  "borrowed-build": () =>
    shape([part(0, 40, "mh", [0.4, 1])], [after], [[2, 8, "Build up"], [3, 40, "Cut and hit"]]),
  "vinyl-brake": () =>
    shape([part(0, 39), fade(39, 41, "lm")], [part(41, LENGTH)], [[2, 39, "Stop, then start"]], { change: 39 }),
  spinback: () => shape([part(0, 39), loop(39, 40, 0.5, "h")], [after], [[2, 39, "Spin, then hit"]], { change: 39 }),
  "half-time-flip": () =>
    shape([part(0, 8), loop(8, 40, 2)], [after], [[2, 8, "Loop 2 beats"], [3, 40, "Cut"]]),
  "double-time-tease": () =>
    shape([before, fade(40, 48)], [loop(8, 40, 4, "h", 0.7), after], [[2, 8, "Drums under"], [3, 40, "Swap bass"]]),
  "held-break": () =>
    shape([part(0, 8, "m"), loop(8, 40, 4, "m")], [after], [[1, 8, "Loop"], [3, 40, "Hit"]]),
  "loop-slide": () =>
    shape(
      [part(0, 8), loop(8, 40, 4, "lh")],
      [after],
      [[1, 8, "Loop"], [2, 16, "Slide the tempo"], [3, 40, "Bring in"]],
    ),
  "hidden-gear-change": () =>
    shape(
      [part(0, 8), part(8, 40, "m"), part(40, 72), fade(72, 80)],
      [part(72, 112)],
      [[1, 8, "Drums stop"], [2, 36, "Change tempo"], [3, 72, "Bring in"]],
      { beats: 112, change: 72 },
    ),

  // ---- Cool-down ----
  "low-sink": () =>
    shape(
      [part(0, 24), part(24, 32, "lm"), part(32, 72, "l")],
      [part(40, 72, "mh"), part(72, 112)],
      [[1, 24, "Filter down"], [2, 40, "Start"], [3, 72, "Swap"]],
      { beats: 112, change: 72 },
    ),
  "beatless-reset": () =>
    shape(
      [before, fade(40, 48, "mh", 0.7)],
      [part(52, LENGTH, "m", [0, 1])],
      [[3, 40, "Echo"], [4, 52, "Fade in"]],
      { change: 52 },
    ),
  "let-it-finish": () => cut([[1, 8, "Last phrase"], [3, 40, "Start"]]),
  "diy-breakdown": () =>
    shape(
      [part(0, 8), part(8, 24, "mh"), part(24, 40, "m", [1, 0.8]), fade(40, 48, "m", 0.8)],
      [after],
      [[2, 8, "Filter up"], [3, 24, "Float"], [4, 40, "Bring in"]],
    ),
};

export const mixShape = (mix: MixId, lengths: Lengths): MixShape => shapes[mix](lengths);
