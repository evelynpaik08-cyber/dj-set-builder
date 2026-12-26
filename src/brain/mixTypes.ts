import type { SongPart } from "@/shared/song";
import type { Control } from "./gear";
import type { KeyMove, TempoMatch } from "./match";

// The 45 ways to mix two songs, from the mix inventory linked in the PRD.
// Each says when it fits and how to do it. tips.ts picks one and fills in the blanks.

export type EnergyMove = "up" | "steady" | "down";

/** Everything a tip can mention about the two songs and the DJ's gear. */
export type Blanks = {
  /** Short names of the current song and the next one. */
  a: string;
  b: string;
  aBpm: string;
  bBpm: string;
  /** The speed the current song must reach to line up with the next one. */
  target: string;
  /** Such as "up 1 semitone". */
  shift: string;
  /** When to start the next song. */
  exit: string;
  /** Half of the blend, in beats: the point where the bass swaps. */
  half: number;
  /** The whole blend, in beats. */
  whole: number;
  /** How many beats to loop when holding a groove. */
  grooveLoop: number;
  /** How long each roll repeat lasts. */
  roll: string;
  /** How to take the bass out of the next song, for the end of a sentence. */
  noBass: string;
  /** How to hand the bass from the current song to the next one. */
  swapBass: string;
  /** Names for controls, which depend on the gear. */
  filterKnob: string;
  thinOut: string;
  /** Getting the echo ready before the moment comes. Whole sentence, no period. */
  echoSetup: string;
  /** Turning the reverb on while it's still silent. Whole sentence, no period. */
  reverbSetup: string;
  reverbHalf: string;
  reverbFull: string;
  noiseKnob: string;
  rollPads: string;
  keyShift: string;
  keyLock: string;
  brakeSetup: string;
};

export type MixType = {
  name: string;
  /** Safe mixes are simple and work with any song. Creative ones are the bold moves. */
  kind: "safe" | "creative";
  tempo: readonly TempoMatch[];
  key: readonly KeyMove[] | "fixable";
  energy: readonly EnergyMove[];
  controls?: Control[];
  /** Parts the songs must have. One from each list is enough. */
  needs?: { a?: SongPart[]; b?: SongPart[] };
  /**
   * How the songs meet. It decides which reason makes sense.
   * - blend: they play together for a while
   * - cut: one replaces the other on the beat
   * - stop: the beat stops in between
   */
  join: "blend" | "cut" | "stop";
  /** Both songs' vocals could play at once. */
  vocalsMayOverlap?: true;
  /** Both beats play together, but the steps don't deal with a tempo gap. */
  needsSameTempo?: true;
  /** A bold move that only pays off when the energy is high or clearly rising. */
  bigMomentOnly?: true;
  /** Never for two songs that blend easily, because it throws a smooth mix away. */
  notForEasyPairs?: true;
  /** The steps already say what to do about the tempo. */
  handlesTempo?: true;
  /** A big move that gets old fast, so it's kept rare. */
  showpiece?: true;
  /** Three ways to say it, so a mix that comes back sounds fresh. */
  lines: (blanks: Blanks) => [string, string, string];
  steps: (blanks: Blanks) => string[];
};

const CLOSE = ["close"] as const;
const CLOSE_TO_MEDIUM = ["close", "medium", "medium-double"] as const;
const MEDIUM_TO_FAR = ["medium", "medium-double", "far"] as const;
const NOT_FAR = ["close", "medium", "double", "medium-double"] as const;
const ANY_TEMPO = ["close", "medium", "double", "medium-double", "far"] as const;

const MATCH = ["match"] as const;
const MATCH_OR_LIFT = ["match", "lift"] as const;
const ANY_KEY = ["match", "lift", "clash"] as const;

const UP = ["up"] as const;
const DOWN = ["down"] as const;
const STEADY = ["steady"] as const;
const UP_OR_STEADY = ["up", "steady"] as const;
const STEADY_OR_DOWN = ["steady", "down"] as const;
const ANY_ENERGY = ["up", "steady", "down"] as const;

const mixTypes = {
  // ---- Smooth ----

  "tease-the-hook": {
    name: "Tease the hook",
    kind: "creative",
    tempo: CLOSE,
    key: MATCH,
    energy: UP_OR_STEADY,
    needs: { b: ["hook"] },
    join: "blend",
    bigMomentOnly: true,
    vocalsMayOverlap: true,
    lines: ({ a, b }) => [
      `Sneak in a hook from ${b} before anyone knows it's coming.`,
      `Let ${b} haunt ${a} for a while, then take over.`,
      `Give away a few seconds of ${b} early.`,
    ],
    steps: ({ a, b, half, noBass, swapBass }) => [
      `Find a short hook in ${b} with little bass and loop 4 beats of it.`,
      `Bring it in quietly under ${a} at the start of a phrase, ${noBass}.`,
      `After ${half} beats, on beat 1 of a phrase, release the loop and ${swapBass}. Then fade ${a} out.`,
    ],
  },
  "drum-bed": {
    name: "Drum bed",
    kind: "creative",
    tempo: CLOSE,
    key: ANY_KEY,
    energy: ANY_ENERGY,
    needs: { a: ["drums-only"] },
    join: "blend",
    lines: ({ a, b }) => [
      `Strip ${a} down to drums and lay ${b} on top.`,
      `Use ${a}'s drums as a bridge into ${b}.`,
      `Keep the beat, change everything else.`,
    ],
    steps: ({ a, b, grooveLoop, noBass, swapBass }) => [
      `Find the drums-only part of ${a} and loop ${grooveLoop} beats.`,
      `Bring ${b} in over the drums, ${noBass}.`,
      `At a new phrase, ${swapBass}. Then fade the drum loop out.`,
    ],
  },
  "late-bass-swap": {
    name: "Smooth blend",
    kind: "safe",
    tempo: CLOSE,
    key: MATCH,
    energy: ANY_ENERGY,
    join: "blend",
    vocalsMayOverlap: true,
    lines: ({ b }) => [
      `Hold ${b}'s bass back, then hand it over all at once.`,
      `Blend first, swap the bass halfway.`,
      `Let ${b} creep in, and save its bass for the switch.`,
    ],
    steps: ({ a, exit, half, b, noBass, swapBass }) => [
      `Set a hot cue on the first beat of ${b}'s intro, and get it ready ${noBass}.`,
      `On beat 1, ${exit}, hit the cue. Bring ${b}'s fader up over ${half / 4} bars.`,
      `On beat 1 after those ${half / 4} bars, ${swapBass}. Fade ${a} out over the next ${half / 4} bars, looping its beat if the song runs out.`,
    ],
  },
  "filter-handoff": {
    name: "Filter handoff",
    kind: "safe",
    tempo: CLOSE,
    key: MATCH_OR_LIFT,
    energy: STEADY_OR_DOWN,
    controls: ["filter"],
    join: "blend",
    vocalsMayOverlap: true,
    lines: ({ a, b }) => [
      `Thin out ${a} while ${b} opens up.`,
      `Cross the two songs with their filters.`,
      `Make ${a} float away as ${b} fills the room.`,
    ],
    steps: ({ a, b, exit, half, filterKnob }) => [
      `Turn ${b}'s ${filterKnob} to the right so it sounds thin, then start it ${exit}.`,
      `Over ${half} beats, bring ${b}'s knob back to the middle as you turn ${a}'s to the right.`,
      `Pull ${a}'s fader down once you only hear its highest sounds, then turn its knob back to the middle.`,
    ],
  },
  "key-nudge": {
    name: "Key nudge",
    kind: "creative",
    tempo: CLOSE,
    key: "fixable",
    energy: ANY_ENERGY,
    controls: ["key-shift"],
    join: "blend",
    vocalsMayOverlap: true,
    lines: ({ a, b, shift }) => [
      `Shift ${b} ${shift} so it fits ${a}.`,
      `Retune ${b} slightly and blend it like it was made for ${a}.`,
      `Fix the key clash first, then take your time.`,
    ],
    steps: ({ b, shift, exit, whole, keyShift }) => [
      `Shift ${b} ${shift} with ${keyShift}.`,
      `Check in your headphones that its vocal still sounds natural.`,
      `Start it ${exit} and blend over ${whole} beats. Leave ${b} shifted until you mix out of it.`,
    ],
  },
  "outro-stretch": {
    name: "Outro stretch",
    kind: "creative",
    tempo: CLOSE,
    key: MATCH,
    energy: STEADY_OR_DOWN,
    needs: { a: ["vocal-free-outro"] },
    join: "blend",
    lines: ({ a, b }) => [
      `Make ${a}'s ending as long as you need.`,
      `Loop ${a}'s groove and take the scenic route into ${b}.`,
      `Don't rush this one: stretch ${a} out.`,
    ],
    steps: ({ a, b, noBass, swapBass }) => [
      `Near the end of ${a}, loop 16 beats of groove without vocals.`,
      `Bring ${b} in underneath, ${noBass}, and wait for its first big section.`,
      `As that section starts, ${swapBass}, and fade the loop.`,
    ],
  },
  "intro-hold": {
    name: "Intro hold",
    kind: "creative",
    tempo: CLOSE,
    key: ANY_KEY,
    energy: UP_OR_STEADY,
    needs: { b: ["drum-intro"] },
    join: "blend",
    lines: ({ b }) => [
      `Keep ${b} waiting at the door until the moment is right.`,
      `Loop ${b}'s intro so its drop lands when you want it.`,
      `Hold ${b}'s intro, then let it go.`,
    ],
    steps: ({ a, b, grooveLoop, noBass, swapBass }) => [
      `Loop ${grooveLoop} beats of ${b}'s drum intro and mix it in, ${noBass}.`,
      `Let ${a} finish its phrase over the top.`,
      `On beat 1 of the next phrase, release the loop and ${swapBass}. Fade ${a} out before ${b}'s melody comes in.`,
    ],
  },
  "layer-by-layer": {
    name: "Layer by layer",
    kind: "safe",
    tempo: CLOSE,
    key: MATCH,
    energy: STEADY,
    controls: ["mid-eq"],
    join: "blend",
    vocalsMayOverlap: true,
    lines: ({ a, b }) => [
      `Trade the songs one EQ knob at a time.`,
      `Swap highs, then mids, then bass.`,
      `Take ${a} apart while you build ${b}.`,
    ],
    steps: ({ a, b, exit, half, swapBass }) => [
      `Turn ${b}'s low and mid EQ knobs all the way left, then start it on beat 1, ${exit}, so only its highs come in.`,
      `After ${half / 8} bars, swap the mids: turn ${a}'s mid and high EQ knobs left as you turn ${b}'s mid back to the middle.`,
      `After ${half / 8} more bars, ${swapBass}. Now ${a} is silent, so pull its fader down.`,
    ],
  },
  "shared-breakdown": {
    name: "Shared breakdown",
    kind: "creative",
    tempo: ANY_TEMPO,
    key: MATCH,
    energy: ANY_ENERGY,
    needs: { a: ["breakdown"], b: ["breakdown"] },
    join: "blend",
    vocalsMayOverlap: true,
    lines: ({ b }) => [
      `Let both songs go quiet together.`,
      `Meet in the breakdown, come out in ${b}.`,
      `Build suspense with two breakdowns at once.`,
    ],
    steps: ({ a, b }) => [
      `Set a hot cue at the start of ${b}'s breakdown.`,
      `Start it as ${a}'s breakdown begins, and cross the faders slowly.`,
      `Mute ${a} before its drums return, so ${b}'s beat is the one that comes back.`,
    ],
  },
  "backwards-start": {
    name: "Backwards start",
    kind: "creative",
    tempo: CLOSE,
    key: MATCH_OR_LIFT,
    energy: STEADY_OR_DOWN,
    controls: ["beat-jump"],
    needs: { b: ["quiet-intro"] },
    join: "blend",
    lines: ({ b }) => [
      `Line up ${b} from the middle, then jump back to its intro.`,
      `Use ${b}'s drums to sync, then rewind to the quiet part.`,
      `Get ${b}'s beatless intro in perfectly on time.`,
    ],
    steps: ({ a, b }) => [
      `In your headphones, match ${b} to ${a} at a point where ${b}'s drums are playing.`,
      `Use beat jump to move ${b} back into its intro.`,
      `Fade the intro in under ${a}, and take ${a} out as ${b}'s drums arrive.`,
    ],
  },
  "hat-swap": {
    name: "Hat swap",
    kind: "safe",
    tempo: CLOSE,
    key: MATCH_OR_LIFT,
    energy: ANY_ENERGY,
    join: "blend",
    vocalsMayOverlap: true,
    lines: ({ a, b }) => [
      `Trade ${a}'s hi-hats for ${b}'s, then trade the bass.`,
      `Trade the sparkle first, then the rest.`,
      `Stop the hi-hats from fighting.`,
    ],
    steps: ({ a, b, exit, swapBass }) => [
      `Turn ${b}'s low and high EQ knobs all the way left, then start it on beat 1, ${exit}.`,
      `On beat 1 of the next phrase, swap the hi-hats: turn ${a}'s high EQ knob left and ${b}'s back to the middle.`,
      `One phrase later, ${swapBass}. Then fade ${a} out.`,
    ],
  },
  "one-note-bridge": {
    name: "One-note bridge",
    kind: "creative",
    tempo: CLOSE,
    key: ["lift", "clash"],
    energy: UP_OR_STEADY,
    needs: { a: ["clean-note"] },
    join: "blend",
    bigMomentOnly: true,
    lines: ({ a, b }) => [
      `Boil ${a} down to one note, then open into ${b}.`,
      `Loop a single sound to hide the key change.`,
      `Use one beat of ${a} as a stepping stone.`,
    ],
    steps: ({ a, b }) => [
      `Find one note or chord in ${a} that sounds good over ${b} in your headphones.`,
      `For the last 4 beats of a phrase, loop just that beat.`,
      `Bring ${b} in on beat 1 and fade the loop out.`,
    ],
  },

  // ---- Punchy ----

  "loop-squeeze": {
    name: "Loop squeeze",
    kind: "creative",
    tempo: CLOSE_TO_MEDIUM,
    key: ANY_KEY,
    energy: UP,
    join: "cut",
    bigMomentOnly: true,
    lines: ({ a, b }) => [
      `Squeeze ${a} tighter and tighter, then burst into ${b}.`,
      `Turn ${a}'s last bar into a drum roll for ${b}.`,
      `Wind ${a} up and let ${b} hit.`,
    ],
    steps: ({ a, b, thinOut }) => [
      `Set a hot cue on ${b}'s drop. If it has none, use the first chorus.`,
      `Just before a drop or chorus in ${a}, loop 4 beats, then halve it to 2, then 1, ${thinOut} as you go.`,
      `On beat 1 of the next phrase, cut ${a} and hit the cue. Then turn ${a}'s knob back to the middle.`,
    ],
  },
  "drop-swap": {
    name: "Drop swap",
    kind: "creative",
    tempo: CLOSE,
    key: MATCH_OR_LIFT,
    energy: UP_OR_STEADY,
    needs: { a: ["build-up"], b: ["build-up"] },
    join: "blend",
    bigMomentOnly: true,
    vocalsMayOverlap: true,
    lines: ({ a, b }) => [
      `Build up ${a}, drop ${b}.`,
      `Fake them out with a drop swap.`,
      `Promise one drop and deliver the other.`,
    ],
    steps: ({ a, b, noBass }) => [
      `Set a hot cue 16 bars before each drop, and check both build-ups are the same length.`,
      `Start ${b} from its cue when ${a} reaches its own, ${noBass}.`,
      `On the drop, cut ${a} and turn ${b}'s low EQ knob back to the middle.`,
    ],
  },
  "double-drop": {
    name: "Double drop",
    kind: "creative",
    tempo: CLOSE,
    key: MATCH,
    energy: UP_OR_STEADY,
    needs: { a: ["build-up"], b: ["build-up"] },
    join: "blend",
    bigMomentOnly: true,
    vocalsMayOverlap: true,
    showpiece: true,
    lines: ({ a, b }) => [
      `Land both drops at once.`,
      `Stack ${a} and ${b} for one huge moment.`,
      `Two drops, one bassline, full send.`,
    ],
    steps: ({ a, b, noBass, swapBass }) => [
      `Set a hot cue 16 bars before each drop.`,
      `Start ${b} from its cue when ${a} reaches its own, ${noBass}.`,
      `Let both drops land with only ${a}'s bass. After 8 bars, ${swapBass}.`,
    ],
  },
  "hook-stabs": {
    name: "Hook stabs",
    kind: "creative",
    tempo: CLOSE,
    key: MATCH,
    energy: UP_OR_STEADY,
    needs: { a: ["hook"] },
    join: "blend",
    bigMomentOnly: true,
    lines: ({ a, b }) => [
      `Flick ${a}'s vocal in and out over ${b}'s drop.`,
      `Don't let ${a} go quietly.`,
      `Chop ${a} over the top of ${b}.`,
    ],
    steps: ({ a, b }) => [
      `Loop a short vocal from ${a} before you switch.`,
      `Drop ${b}, then tap the crossfader to flash the vocal in on the beat.`,
      `Do it three times, then stop the loop.`,
    ],
  },
  "drop-trade": {
    name: "Drop trade",
    kind: "creative",
    tempo: CLOSE,
    key: MATCH,
    energy: UP_OR_STEADY,
    needs: { a: ["build-up"], b: ["build-up"] },
    join: "cut",
    bigMomentOnly: true,
    lines: ({ a, b }) => [
      `Make ${a} and ${b} take turns.`,
      `Ping-pong between the two drops.`,
      `Remix the two drops live.`,
    ],
    steps: ({ a, b }) => [
      `Line up both drops and keep the songs in sync.`,
      `Swap from ${a} to ${b} with the crossfader every 8 beats.`,
      `After four swaps, stay on ${b}.`,
    ],
  },
  "slam-on-the-one": {
    name: "Slam on the one",
    kind: "safe",
    tempo: NOT_FAR,
    key: ANY_KEY,
    energy: UP_OR_STEADY,
    join: "cut",
    lines: ({ a, b }) => [
      `No blend, no warning: straight into ${b}.`,
      `Cut to ${b} the moment ${a} finishes its phrase.`,
      `Go hard and clean into ${b}.`,
    ],
    steps: ({ a, b }) => [
      `Set a hot cue on a big, recognizable moment in ${b}.`,
      `Count ${a}'s phrase to the end.`,
      `On beat 1 of the next phrase, hit the cue and slide the crossfader across in one move.`,
    ],
  },
  "filter-riser": {
    name: "Filter riser",
    kind: "creative",
    tempo: CLOSE_TO_MEDIUM,
    key: ANY_KEY,
    energy: UP,
    controls: ["filter"],
    join: "cut",
    bigMomentOnly: true,
    lines: ({ a, b }) => [
      `Sweep ${a} up into thin air, then bring ${b} in full.`,
      `Use the filter as a build-up.`,
      `Take the floor away before ${b} lands.`,
    ],
    steps: ({ a, b, filterKnob }) => [
      `Set a hot cue on ${b}'s drop. If it has none, use the first chorus.`,
      `Over the last 8 bars of ${a}'s phrase, slowly turn its ${filterKnob} to the right, to about 2 o'clock.`,
      `Cut ${a} on beat 1 of the next phrase and start ${b} at full sound. Then turn ${a}'s knob back to the middle.`,
    ],
  },
  "one-beat-blackout": {
    name: "One-beat blackout",
    kind: "creative",
    tempo: ANY_TEMPO,
    key: ANY_KEY,
    energy: UP,
    join: "stop",
    bigMomentOnly: true,
    lines: ({ b }) => [
      `Go silent for a beat, then hit ${b}.`,
      `Let the silence do the work.`,
      `Cut everything. Breathe. Drop ${b}.`,
    ],
    steps: ({ a, b }) => [
      `Set a hot cue on ${b}'s drop. If it has none, use the first chorus.`,
      `Cut ${a}'s fader right as the last beat of its phrase would hit.`,
      `Leave that beat empty, then hit the cue on beat 1.`,
    ],
  },
  "chorus-handover": {
    name: "Chorus handover",
    kind: "creative",
    tempo: ANY_TEMPO,
    key: ANY_KEY,
    energy: UP_OR_STEADY,
    join: "cut",
    notForEasyPairs: true,
    lines: ({ a, b }) => [
      `Let ${a} have its big moment, then pass the mic to ${b}.`,
      `Leave ${a} at its peak, not its outro.`,
      `Go from ${a}'s chorus straight into ${b}'s.`,
    ],
    steps: ({ a, b }) => [
      `Set a hot cue on beat 1 of ${b}'s first chorus or drop, so the energy doesn't dip.`,
      `Let ${a} play its chorus or drop all the way through.`,
      `On beat 1 right after it ends, hit the cue and slide the crossfader across in one move.`,
    ],
  },
  "fader-tease": {
    name: "Fader tease",
    kind: "creative",
    tempo: CLOSE,
    key: ANY_KEY,
    energy: UP_OR_STEADY,
    join: "cut",
    lines: ({ b }) => [
      `Flash ${b} at them before you commit.`,
      `Give them split-second glimpses of ${b}.`,
      `Chop ${b} in, pull it back, then let it go.`,
    ],
    steps: ({ a, b }) => [
      `Start ${b} on beat 1 of a phrase in ${a}, with its fader up and the crossfader on ${a}.`,
      `Near the end of the phrase, tap the crossfader toward ${b} for a beat at a time.`,
      `On beat 1 of the next phrase, slide the crossfader all the way to ${b}.`,
    ],
  },
  "drop-on-the-four": {
    name: "Drop on the four",
    kind: "creative",
    tempo: CLOSE_TO_MEDIUM,
    key: ANY_KEY,
    energy: UP_OR_STEADY,
    needs: { b: ["early-vocal"] },
    join: "cut",
    lines: ({ b }) => [
      `Come in one beat early and catch the whole vocal.`,
      `Let ${b}'s first words jump the line.`,
      `Start ${b} on beat four, not beat one.`,
    ],
    steps: ({ a, b }) => [
      `Set a hot cue one beat before the phrase in ${b} where the vocal comes in early.`,
      `Count ${a}'s last bar and hit the cue on beat four.`,
      `Slide the crossfader over as the new phrase lands.`,
    ],
  },
  "echo-fake-out": {
    name: "Echo fake-out",
    kind: "creative",
    tempo: CLOSE,
    key: ANY_KEY,
    energy: UP_OR_STEADY,
    controls: ["echo"],
    join: "cut",
    bigMomentOnly: true,
    lines: ({ a }) => [
      `Make them think ${a} is over, then bring it back once.`,
      `Fade ${a} into echo, return, then switch.`,
      `Say goodbye to ${a} twice.`,
    ],
    steps: ({ a, b, echoSetup }) => [
      `${echoSetup}.`,
      `Near the end of a phrase, turn the echo on and lower ${a}'s fader.`,
      `On the next first beat, turn the echo off and bring ${a} back at full volume.`,
      `One phrase later, do it again, but bring in ${b} instead.`,
    ],
  },
  "stutter-fill": {
    name: "Stutter fill",
    kind: "creative",
    tempo: NOT_FAR,
    key: ANY_KEY,
    energy: UP_OR_STEADY,
    controls: ["roll"],
    join: "cut",
    lines: ({ a, b }) => [
      `Stutter ${a}'s last beat, then snap into ${b}.`,
      `Add your own drum fill with a roll.`,
      `Glitch out of ${a}.`,
    ],
    steps: ({ a, b, roll, rollPads }) => [
      `Set a hot cue on beat 1 of ${b}'s main section, and find a ${roll}-beat roll ${rollPads}.`,
      `Hold it for the last beat of ${a}'s phrase.`,
      `On beat 1, let go, hit the cue and slide the crossfader across in one move.`,
    ],
  },
  "drum-fill-bridge": {
    name: "Drum fill bridge",
    kind: "creative",
    tempo: CLOSE_TO_MEDIUM,
    key: ANY_KEY,
    energy: UP_OR_STEADY,
    needs: { a: ["drum-fill"] },
    join: "cut",
    lines: ({ b }) => [
      `Borrow a drum fill to kick the door open for ${b}.`,
      `Let a fill announce the change.`,
      `Trigger the fill, land in ${b}.`,
    ],
    steps: ({ a, b }) => [
      `Set a hot cue on a drum fill in ${a}, and another on ${b}'s main section.`,
      `Trigger the fill so it ends with ${a}'s phrase.`,
      `On beat 1, hit ${b}'s cue and slide the crossfader across in one move.`,
    ],
  },
  "noise-riser": {
    name: "Noise riser",
    kind: "creative",
    tempo: ANY_TEMPO,
    key: ANY_KEY,
    energy: UP,
    controls: ["noise"],
    join: "cut",
    bigMomentOnly: true,
    lines: ({ a, b }) => [
      `Raise a wall of noise, then cut to ${b}.`,
      `Make your own riser with one knob.`,
      `Build a storm over ${a} and clear it with ${b}.`,
    ],
    steps: ({ a, b, noiseKnob }) => [
      `In rekordbox's FX panel, switch the CFX (Sound Color FX) from Filter to Noise. Set a hot cue on ${b}'s drop, or its first chorus if it has none.`,
      `Turn ${a}'s ${noiseKnob} slowly to the right, to about 2 o'clock, over the last 8 bars before the change.`,
      `On beat 1, cut ${a} and the noise together, and hit the cue. Then turn ${a}'s knob back to the middle.`,
    ],
  },
  "filter-wobble": {
    name: "Filter wobble",
    kind: "creative",
    tempo: CLOSE,
    key: ANY_KEY,
    energy: UP_OR_STEADY,
    controls: ["filter"],
    join: "cut",
    lines: ({ a, b }) => [
      `Rock ${a}'s filter in time, then swap.`,
      `Play the filter like an instrument.`,
      `Make ${a} breathe before ${b} arrives.`,
    ],
    steps: ({ a, b, filterKnob }) => [
      `Set a hot cue on beat 1 of ${b}'s main section, and put one hand on ${a}'s ${filterKnob}.`,
      `For the last 8 beats of a phrase, turn it a little left, then a little right, in time with the beat.`,
      `On beat 1 of the next phrase, hit the cue and slide the crossfader across. Then turn the knob back to the middle.`,
    ],
  },

  // ---- Tempo-changing ----

  "echo-exit": {
    name: "Echo exit",
    kind: "safe",
    tempo: ANY_TEMPO,
    key: ANY_KEY,
    energy: ANY_ENERGY,
    controls: ["echo"],
    join: "stop",
    notForEasyPairs: true,
    lines: ({ a, b }) => [
      `Let ${a} echo away and start ${b} clean.`,
      `Throw ${a}'s last word into an echo.`,
      `Leave a trail of ${a} and step into ${b}.`,
    ],
    steps: ({ a, b, echoSetup }) => [
      `${echoSetup}.`,
      `On a clear vocal or hit at the end of a phrase in ${a}, turn the echo on, then pull the fader down so only the tail is left.`,
      `After 8 beats, start ${b} at its own tempo from a hot cue. Turn the echo off once the tail is gone.`,
    ],
  },
  "reverb-wash": {
    name: "Reverb wash",
    kind: "creative",
    tempo: ANY_TEMPO,
    key: ANY_KEY,
    energy: DOWN,
    controls: ["reverb"],
    needs: { b: ["quiet-intro"] },
    join: "stop",
    notForEasyPairs: true,
    lines: ({ a, b }) => [
      `Dissolve ${a} into a cloud and let ${b} rise out of it.`,
      `Wash ${a} out and reset the room.`,
      `Blur ${a} until ${b} is ready.`,
    ],
    steps: ({ b, reverbSetup, reverbFull }) => [
      `${reverbSetup}.`,
      `At the end of a phrase, ${reverbFull}, then pull the fader down.`,
      `Bring ${b} in from its calm intro while the tail fades. Then turn the reverb off.`,
    ],
  },
  "breakdown-crossover": {
    name: "Breakdown crossover",
    kind: "creative",
    tempo: MEDIUM_TO_FAR,
    key: MATCH_OR_LIFT,
    energy: STEADY_OR_DOWN,
    needs: { a: ["breakdown"] },
    join: "blend",
    handlesTempo: true,
    vocalsMayOverlap: true,
    lines: ({ a, b }) => [
      `Change tempo while nobody can hear a beat.`,
      `Hide the tempo change inside ${a}'s breakdown.`,
      `Use ${a}'s quiet part as a doorway to ${b}.`,
    ],
    steps: ({ a, b }) => [
      `Wait for the part of ${a} with no drums.`,
      `Start ${b} at its own tempo from its softest opening section.`,
      `Mute ${a} before its drums come back.`,
    ],
  },
  "tempo-ride": {
    name: "Tempo ride",
    kind: "safe",
    tempo: ["medium"],
    key: MATCH_OR_LIFT,
    energy: ANY_ENERGY,
    join: "blend",
    handlesTempo: true,
    vocalsMayOverlap: true,
    lines: ({ aBpm, bBpm }) => [
      `Drive both songs from ${aBpm} to ${bBpm} together.`,
      `Move the whole room to ${bBpm} without a cut.`,
      `Change speed in plain sight.`,
    ],
    steps: ({ a, b, aBpm, bBpm, grooveLoop, keyLock }) => [
      `Set the tempo range to wide on both decks and turn on ${keyLock} too.`,
      `Turn on sync so ${b} starts at ${aBpm} BPM. Loop ${grooveLoop} beats of ${a}'s groove and blend ${b} in.`,
      `Make ${b} the master deck and move its tempo slowly to ${bBpm} BPM over at least 16 bars, so ${a} follows. Then fade ${a} out.`,
    ],
  },
  "smart-fader-glide": {
    name: "Smart Fader glide",
    kind: "safe",
    tempo: ["medium"],
    key: MATCH,
    energy: ANY_ENERGY,
    controls: ["smart-fader"],
    join: "blend",
    handlesTempo: true,
    vocalsMayOverlap: true,
    lines: ({ b, aBpm, bBpm }) => [
      `Let the controller carry the tempo from ${aBpm} to ${bBpm}.`,
      `Save your hands: glide into ${b} with Smart Fader.`,
      `One slow fader move, two tempos.`,
    ],
    steps: ({ b, exit, whole }) => [
      `Turn on Smart Fader and start ${b} ${exit}.`,
      `Take ${whole} beats to move the crossfader across. It shifts the tempo, bass and echo for you.`,
      `Turn it off afterwards so it doesn't surprise you in the next mix.`,
    ],
  },
  "borrowed-build": {
    name: "Borrowed build",
    kind: "creative",
    tempo: MEDIUM_TO_FAR,
    key: ANY_KEY,
    energy: UP,
    needs: { a: ["build-up"] },
    join: "cut",
    handlesTempo: true,
    bigMomentOnly: true,
    lines: ({ a, b, aBpm, bBpm }) => [
      `Use ${a}'s build-up to launch ${b}'s drop.`,
      `Build at ${aBpm}, land at ${bBpm}.`,
      `Let ${a} ask the question and ${b} answer it.`,
    ],
    steps: ({ a, b, bBpm }) => [
      `Turn off sync on ${b} so it plays at ${bBpm} BPM.`,
      `Set a hot cue on ${b}'s drop, or its first chorus if it has none, and let ${a} build all the way up.`,
      `Cut ${a} where its drop would land and hit ${b}.`,
    ],
  },
  "vinyl-brake": {
    name: "Vinyl brake",
    kind: "creative",
    tempo: MEDIUM_TO_FAR,
    key: ANY_KEY,
    energy: STEADY_OR_DOWN,
    join: "stop",
    lines: ({ a }) => [
      `Grind ${a} to a halt and start fresh.`,
      `Pull the plug on ${a}.`,
      `Stop ${a} like a record and switch the vibe.`,
    ],
    steps: ({ a, b, brakeSetup }) => [
      brakeSetup,
      `Pause ${a} on the last beat of a phrase so it winds down.`,
      `Start ${b} at its own tempo right as it stops.`,
    ],
  },
  spinback: {
    name: "Spinback",
    kind: "creative",
    tempo: MEDIUM_TO_FAR,
    key: ANY_KEY,
    energy: UP_OR_STEADY,
    join: "stop",
    bigMomentOnly: true,
    showpiece: true,
    lines: ({ a, b }) => [
      `Rewind ${a} and launch ${b}.`,
      `Spin ${a} out of the room.`,
      `One quick spinback, then all ${b}.`,
    ],
    steps: ({ a, b }) => [
      `Set a hot cue on a big moment in ${b}.`,
      `On beat 3 of the last bar in ${a}'s phrase, flick the top of the jog wheel backwards, then cut the fader.`,
      `Hit ${b} on the next beat 1.`,
    ],
  },
  "half-time-flip": {
    name: "Half-time flip",
    kind: "creative",
    tempo: ["double"],
    key: ANY_KEY,
    energy: ANY_ENERGY,
    join: "cut",
    lines: ({ aBpm, bBpm }) => [
      `${aBpm} and ${bBpm} lock together, so flip the speed.`,
      `Change the feel without losing the beat.`,
      `Same pulse, completely different speed.`,
    ],
    steps: ({ a, b }) => [
      `Set a hot cue on beat 1 of ${b}'s main section. One slow bar lasts as long as two fast ones.`,
      `Loop the last 2 beats of ${a}'s phrase while you get ready.`,
      `On beat 1 of the next phrase, hit the cue and slide the crossfader across in one move.`,
    ],
  },
  "double-time-tease": {
    name: "Double-time tease",
    kind: "creative",
    tempo: ["double"],
    key: MATCH,
    energy: UP,
    needs: { b: ["drums-only"] },
    join: "blend",
    lines: ({ b }) => [
      `Let ${b}'s drums hint at what's next.`,
      `Run two speeds at once for a few bars.`,
      `Sneak ${b}'s groove in at a different speed.`,
    ],
    steps: ({ a, b, noBass, swapBass }) => [
      `Loop 4 beats of ${b}'s drums, ${noBass}.`,
      `Play it quietly over ${a} for 8 bars.`,
      `At a new phrase, ${swapBass}. Then take ${a} out and release the loop.`,
    ],
  },
  "held-break": {
    name: "Held break",
    kind: "creative",
    tempo: ["medium", "double", "medium-double", "far"],
    key: MATCH_OR_LIFT,
    energy: UP,
    needs: { a: ["breakdown"] },
    join: "cut",
    handlesTempo: true,
    bigMomentOnly: true,
    lines: ({ a, b }) => [
      `Stretch ${a}'s breakdown until they're begging for the beat.`,
      `Hold the quiet part, then answer with ${b}.`,
      `Keep them hanging one phrase longer.`,
    ],
    steps: ({ a, b }) => [
      `At the end of ${a}'s breakdown, loop 4 beats with no drums.`,
      `Hold it for one extra phrase, no longer.`,
      `Cut the loop and hit ${b}'s drop, or its first chorus if it has none, at its own tempo.`,
    ],
  },
  "loop-slide": {
    name: "Loop slide",
    kind: "creative",
    tempo: MEDIUM_TO_FAR,
    key: ANY_KEY,
    energy: ANY_ENERGY,
    needs: { a: ["drums-only"] },
    join: "blend",
    handlesTempo: true,
    lines: ({ a, b, target }) => [
      `Loop ${a} and slide it to ${target}.`,
      `Bend ${a} until it runs at ${b}'s speed.`,
      `Let the tempo slider do the talking.`,
    ],
    steps: ({ a, b, target }) => [
      `Set the tempo range to wide and loop 4 beats of ${a}'s drums.`,
      `Move ${a}'s tempo slowly to ${target}.`,
      `Once they match, bring ${b} in at the next phrase and drop the loop.`,
    ],
  },
  "hidden-gear-change": {
    name: "Hidden gear change",
    kind: "creative",
    tempo: ["medium", "medium-double"],
    key: MATCH_OR_LIFT,
    energy: ANY_ENERGY,
    needs: { a: ["breakdown"] },
    join: "blend",
    handlesTempo: true,
    vocalsMayOverlap: true,
    lines: ({ a, b }) => [
      `Change speed while the drums are out.`,
      `Shift gears before anyone can count it.`,
      `Bring ${a}'s drums back at ${b}'s tempo.`,
    ],
    steps: ({ a, b, target }) => [
      `Wait for the moment in ${a} when the drums drop out.`,
      `Move ${a}'s tempo to ${target}, and finish before they return.`,
      `With both songs lined up, bring ${b} in at the next phrase.`,
    ],
  },

  // ---- Cool-down ----

  "low-sink": {
    name: "Low sink",
    kind: "safe",
    tempo: CLOSE,
    key: MATCH_OR_LIFT,
    energy: DOWN,
    controls: ["filter"],
    join: "blend",
    vocalsMayOverlap: true,
    lines: ({ a, b }) => [
      `Sink ${a} underwater and let ${b} surface.`,
      `Muffle ${a} until only ${b} is clear.`,
      `Turn the lights down on ${a}.`,
    ],
    steps: ({ a, b, filterKnob, noBass }) => [
      `Turn ${a}'s ${filterKnob} slowly to the left over 16 beats, so the highs disappear.`,
      `Start ${b}'s intro at the next phrase, ${noBass}.`,
      `On beat 1 of the phrase after that, cut ${a} completely, then turn ${b}'s low EQ knob and ${a}'s filter back to the middle.`,
    ],
  },
  "beatless-reset": {
    name: "Beatless reset",
    kind: "creative",
    tempo: ["medium", "double", "medium-double", "far"],
    key: ANY_KEY,
    energy: DOWN,
    controls: ["echo"],
    needs: { b: ["quiet-intro", "breakdown"] },
    join: "stop",
    lines: ({ b }) => [
      `Clear the air, then start again with ${b}.`,
      `Leave a pause so ${b} feels like a new chapter.`,
      `Let the beat stop before ${b} begins.`,
    ],
    steps: ({ a, b, echoSetup }) => [
      `Set a hot cue on a soft part of ${b} with no drums.`,
      `${echoSetup}.`,
      `At the end of a phrase in ${a}, turn the echo on and pull the fader down.`,
      `Let the tail ring for a few seconds, then fade ${b} in at its own tempo and turn the echo off.`,
    ],
  },
  "let-it-finish": {
    name: "Let it finish",
    kind: "safe",
    tempo: ANY_TEMPO,
    key: ANY_KEY,
    energy: STEADY_OR_DOWN,
    join: "stop",
    notForEasyPairs: true,
    lines: ({ a, b }) => [
      `Let ${a} have its ending, then start ${b} right on time.`,
      `No tricks: ${a} ends, ${b} begins.`,
      `Give ${a} a proper goodbye.`,
    ],
    steps: ({ a, b }) => [
      `Let ${a} play to the end of its last phrase.`,
      `Set a hot cue on beat 1 of ${b}'s first strong section.`,
      `Hit the cue exactly where ${a}'s next phrase would begin.`,
    ],
  },
  "diy-breakdown": {
    name: "DIY breakdown",
    kind: "creative",
    tempo: NOT_FAR,
    key: ANY_KEY,
    energy: STEADY_OR_DOWN,
    controls: ["filter", "reverb"],
    join: "blend",
    notForEasyPairs: true,
    vocalsMayOverlap: true,
    needsSameTempo: true,
    lines: ({ a, b }) => [
      `Make a breakdown where ${a} doesn't have one.`,
      `Turn ${a} into mist, then bring in ${b}.`,
      `Invent a quiet moment and let ${b} fill it.`,
    ],
    steps: ({ a, b, filterKnob, reverbSetup, reverbHalf }) => [
      `${reverbSetup}.`,
      `On beat 1 of ${a}'s last phrase, start turning ${a}'s ${filterKnob} to the right until the bass is gone.`,
      `For the last 16 beats, ${reverbHalf} and let ${a} float.`,
      `Bring ${b} in on beat 1 of the next phrase and fade ${a} away. Then turn the reverb off and ${a}'s filter back to the middle.`,
    ],
  },
} satisfies Record<string, MixType>;

export type MixId = keyof typeof mixTypes;

export const MIX_TYPES: Record<MixId, MixType> = mixTypes;

export const MIX_IDS = Object.keys(mixTypes) as MixId[];
