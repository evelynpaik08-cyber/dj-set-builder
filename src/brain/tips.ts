import type { Song, SongPart } from "@/shared/song";
import type { Gear } from "./gear";
import { bpmGap, feltBpm, keyMove, shiftToFit, tempoMatch, type KeyMove, type TempoMatch } from "./match";
import { mixShape, type MixShape } from "./mixShapes";
import { MIX_IDS, MIX_TYPES, type Blanks, type EnergyMove, type MixId, type MixType } from "./mixTypes";
import { CHECK_VOCALS, MEET_IN_THE_MIDDLE } from "./stepGroups";

// Recommends how to mix each song into the next.
//
// It looks at the tempo, key, energy, gear and song parts to see which of the
// 45 mix types fit, then picks the one the person has gone longest without
// seeing. Nothing is written by AI: a tip is a mix type with its blanks filled in.

/** A 45-minute set of 15 songs has 14 transitions, and 8 of them lead with a creative mix. */
const CREATIVE_SHARE = 8 / 14;
const MAX_CREATIVE_IN_A_ROW = 2;

/** Energy has to change by more than this many levels to count as going up or down. */
const STEADY_ENERGY = 1;

/** From this energy on, a set should stay loud, so the DJ leaves before the outro. */
const HIGH_ENERGY = 7;

/** A song rising to at least this energy counts as a big moment, even below HIGH_ENERGY. */
const RISING_ENERGY = 5;

/** Two songs further apart than this many percent need a tempo in between. */
const MEET_IN_THE_MIDDLE_GAP = 5;

/** After a showpiece, this many transitions pass before another. */
const SHOWPIECE_REST = 4;

export type Tip = {
  mix: MixId;
  /** The mix type's name, such as "Loop squeeze". */
  name: string;
  kind: "safe" | "creative";
  /** The one-liner. */
  line: string;
  /** Why this mix suits these two songs. */
  why: string;
  steps: string[];
  /** What the mix does to both songs, for drawing it. */
  shape: MixShape;
};

export type TipOptions = {
  gear: Gear;
  /** Every mix type this person has been shown, oldest first, across all their sets. */
  shown?: MixId[];
};

type Pair = {
  a: Song;
  b: Song;
  /** Null when a BPM or key is missing. */
  tempo: TempoMatch | null;
  key: KeyMove | null;
  /** Semitones that would make the next song's key fit. */
  shift: number | null;
  energy: EnergyMove;
};

function compare(a: Song, b: Song): Pair {
  const change = b.energy - a.energy;
  return {
    a,
    b,
    tempo: a.bpm === null || b.bpm === null ? null : tempoMatch(a.bpm, b.bpm),
    key: a.key === null || b.key === null ? null : keyMove(a.key, b.key),
    shift: a.key === null || b.key === null ? null : shiftToFit(a.key, b.key),
    energy: change > STEADY_ENERGY ? "up" : change < -STEADY_ENERGY ? "down" : "steady",
  };
}

// ---- Which mixes fit ----

const EVERY_TEMPO: TempoMatch[] = ["close", "medium", "double", "medium-double", "far"];

const hasOneOf = (song: Song, parts: SongPart[] = []) =>
  parts.length === 0 || parts.some((part) => song.parts.includes(part));

/** Close in tempo with matching keys, so a smooth blend comes easily. */
const blendsEasily = ({ tempo, key }: Pair) => tempo === "close" && key === "match";

/** When a bold move pays off: the next song is loud, or clearly lifts the set. */
const isBigMoment = ({ b, energy }: Pair) =>
  b.energy >= HIGH_ENERGY || (energy === "up" && b.energy >= RISING_ENERGY);

/** Bold moves need a big moment. So does cutting between songs that would blend easily. */
function suitsTheMoment(type: MixType, pair: Pair): boolean {
  if (type.bigMomentOnly && !isBigMoment(pair)) return false;
  if (!blendsEasily(pair)) return true;
  return !type.notForEasyPairs && (type.join === "blend" || isBigMoment(pair));
}

function fits(type: MixType, pair: Pair, gear: Gear): boolean {
  const { a, b, tempo, key, shift, energy } = pair;
  // Without a BPM, only mixes that work at any tempo are safe to suggest.
  const tempoFits = tempo ? type.tempo.includes(tempo) : EVERY_TEMPO.every((t) => type.tempo.includes(t));
  // Without a key, assume the worst.
  const keyFits =
    type.key === "fixable" ? key !== "match" && shift !== null : type.key.includes(key ?? "clash");
  return (
    suitsTheMoment(type, pair) &&
    tempoFits &&
    keyFits &&
    type.energy.includes(energy) &&
    (type.controls ?? []).every((control) => gear.controls.has(control)) &&
    hasOneOf(a, type.needs?.a) &&
    hasOneOf(b, type.needs?.b)
  );
}

function fittingMixes(pair: Pair, gear: Gear): MixId[] {
  const mixes = MIX_IDS.filter((id) => fits(MIX_TYPES[id], pair, gear));
  // Any song can simply play to its end, so there's always a safe mix to offer.
  return mixes.some((id) => MIX_TYPES[id].kind === "safe") ? mixes : [...mixes, "let-it-finish"];
}

// ---- Which one to show ----

/** Turns words into a number, so ties look random but always break the same way. */
function scramble(words: string): number {
  let mixed = 2166136261;
  for (let i = 0; i < words.length; i++) {
    mixed = Math.imul(mixed ^ words.charCodeAt(i), 16777619);
  }
  return mixed >>> 0;
}

/** The mix this person has gone longest without seeing. A plain smooth blend goes first when it fits. */
function leastRecent(mixes: MixId[], { a, b }: Pair, shown: MixId[]): MixId {
  const order = (id: MixId) => [
    shown.lastIndexOf(id),
    id === "late-bass-swap" ? -1 : scramble(`${a.id} ${b.id} ${id}`),
  ];
  return mixes.reduce((best, id) => {
    const [bestSeen, bestTie] = order(best);
    const [seen, tie] = order(id);
    return seen < bestSeen || (seen === bestSeen && tie < bestTie) ? id : best;
  });
}

/**
 * Picks which transitions lead with a creative mix: the ones with the most
 * energy or the biggest change, but never more than two in a row.
 *
 * It goes through the set once, keeping the best plan so far for each count of
 * creative mixes and each length of the current run (called dynamic programming).
 */
function creativeSpots(pairs: Pair[], possible: boolean[]): Set<number> {
  type Plan = { spots: number[]; size: number };
  const wanted = Math.round(pairs.length * CREATIVE_SHARE);
  let plans = new Map<string, Plan>([["0 0", { spots: [], size: 0 }]]);

  pairs.forEach(({ a, b }, spot) => {
    const size = Math.max(a.energy, b.energy) + Math.abs(b.energy - a.energy);
    const next = new Map<string, Plan>();
    const keep = (run: number, plan: Plan) => {
      const state = `${plan.spots.length} ${run}`;
      if (plan.size > (next.get(state)?.size ?? -1)) next.set(state, plan);
    };
    for (const [state, plan] of plans) {
      const run = Number(state.split(" ")[1]);
      keep(0, plan);
      if (possible[spot] && run < MAX_CREATIVE_IN_A_ROW && plan.spots.length < wanted) {
        keep(run + 1, { spots: [...plan.spots, spot], size: plan.size + size });
      }
    }
    plans = next;
  });

  const [best] = [...plans.values()].sort(
    (x, y) => y.spots.length - x.spots.length || y.size - x.size,
  );
  return new Set(best.spots);
}

// ---- Writing the tip ----

/** Drops guests, remix and edition names: "Got Away (feat. Someone) - VIP Mix" becomes "Got Away". */
export function shortTitle(title: string): string {
  const short = title
    .replace(/\s*[([](?:feat\.?|ft\.?|featuring|with)\s[^)\]]*[)\]]/gi, "")
    .replace(/\s+(?:feat\.|ft\.|featuring)\s.*?(?=\s-\s|$)/i, "")
    .replace(/\s+(?:-\s+|[([])(?:[^-()[\]]*\s)?(?:remix|mix|edit|version|extended|vip)[)\]]?$/i, "")
    .replace(/\s+-\s*$/, "")
    .trim();
  return short || title;
}

/** What tips call the two songs: short titles, unless both would look the same. */
export function songNames(a: Song, b: Song): [string, string] {
  let [aName, bName] = [shortTitle(a.title), shortTitle(b.title)];
  if (aName === bName) [aName, bName] = [a.title, b.title];
  if (aName === bName) [aName, bName] = [`${aName} (first)`, `${bName} (second)`];
  return [aName, bName];
}

const bpmText = (bpm: number | null) => (bpm === null ? "?" : String(Math.round(bpm)));

function blanksFor({ a, b, key, shift, energy, tempo }: Pair, type: MixType, gear: Gear): Blanks {
  const { controls, software, beatFx, filterKnob, smartCfx } = gear;
  const rekordbox = software === "rekordbox";
  const [aName, bName] = songNames(a, b);

  // In double time, the current song lines up with twice or half the next song's BPM.
  const doubled = tempo === "double" || tempo === "medium-double";
  const lineUp = b.bpm !== null && a.bpm !== null && doubled ? (a.bpm > b.bpm ? 2 : 0.5) : 1;
  const target =
    lineUp === 1
      ? `${bpmText(b.bpm)} BPM`
      : `${bpmText(b.bpm! * lineUp)} BPM, ${lineUp === 2 ? "double" : "half"} of ${bName}'s ${bpmText(b.bpm)}`;

  const long = energy === "steady" && (key === "match" || type.key === "fixable");
  const half = long ? 32 : 16;
  const echoBeats = { up: "1/2 beat", steady: "3/4 beat", down: "1 beat" }[energy];
  const filter = !rekordbox
    ? filterKnob
    : `${filterKnob} (set to Filter${smartCfx ? ", with SMART CFX off" : ""})`;
  const semitones = Math.abs(shift ?? 0);

  return {
    a: aName,
    b: bName,
    aBpm: bpmText(a.bpm),
    bBpm: bpmText(b.bpm),
    target,
    shift: `${(shift ?? 0) > 0 ? "up" : "down"} ${semitones} semitone${semitones === 1 ? "" : "s"}`,
    exit:
      b.energy >= HIGH_ENERGY && energy !== "down"
        ? `right after ${aName}'s last drop or chorus`
        : `as ${aName}'s outro begins`,
    half,
    whole: half * 2,
    grooveLoop: energy === "steady" ? 16 : 8,
    roll: energy === "up" ? "1/4" : "1/2",
    noBass: `with ${bName}'s low EQ knob all the way left`,
    swapBass: `swap the bass: turn ${aName}'s low EQ knob all the way left and ${bName}'s back to the middle`,
    // Turning right removes the bass, and turning left removes the highs.
    filterKnob: filter,
    thinOut: controls.has("filter")
      ? `turning ${aName}'s ${filter} to the right`
      : `turning ${aName}'s low EQ knob to the left`,
    // Beat FX is silent unless it's on the right channel with LEVEL/DEPTH turned up.
    echoSetup: beatFx
      ? `Set Beat FX to Echo: ${echoBeats}, ${aName}'s channel, LEVEL/DEPTH at about 3 o'clock`
      : `Set your echo effect on ${aName} to ${echoBeats}`,
    reverbSetup: beatFx
      ? `Set Beat FX to Reverb on ${aName}'s channel and turn it on, with LEVEL/DEPTH all the way left`
      : `Turn on your reverb effect for ${aName}, with its amount at zero`,
    reverbHalf: beatFx ? "turn LEVEL/DEPTH to the middle" : "turn the reverb up halfway",
    reverbFull: beatFx ? "turn LEVEL/DEPTH all the way right" : "turn the reverb all the way up",
    noiseKnob: smartCfx ? `${filterKnob} (with SMART CFX off)` : filterKnob,
    rollPads: rekordbox ? "in your Pad FX" : "in your effects or pads",
    keyShift: rekordbox ? "the Key Shift pads" : "your key shift control",
    keyLock: rekordbox
      ? "Master Tempo, which keeps the key the same,"
      : "key lock, which keeps the key the same,",
    brakeSetup:
      rekordbox
        ? "Before your set, open Preferences in rekordbox, then the Controller tab, and turn the deck's stop time to about 10 o'clock."
        : "Before your set, find the stop time (or brake) setting in your DJ software and make it slow, so a paused song takes about a beat to stop.",
  };
}

/** The reason for the mix, in one or two sentences, so people start to notice patterns. */
function reason({ a, b, tempo, key, energy }: Pair, type: MixType, blanks: Blanks): string {
  const felt = bpmText(feltBpm(a.bpm ?? 0, b.bpm ?? 0) ?? 0);
  const tempoReasons: Record<TempoMatch, string> = {
    close:
      type.join === "blend" ? `${blanks.a} and ${blanks.b} are close enough in tempo to blend.`
      : key === "clash" ? "The tempos are close but the keys clash, so switch quickly instead of blending."
      : energy === "up" ? "The tempos are close and the energy goes up, so a quick switch hits harder."
      : "The tempos are close, so the beat carries straight through the switch.",
    medium: `${blanks.aBpm} to ${blanks.bBpm} BPM is a noticeable jump, so make it part of the move.`,
    double: `After ${blanks.aBpm} BPM, ${blanks.bBpm} feels like ${felt}, so the beats can line up.`,
    "medium-double": `After ${blanks.aBpm} BPM, ${blanks.bBpm} feels like ${felt}, so this is a smaller jump than it looks.`,
    far: `${blanks.aBpm} and ${blanks.bBpm} BPM are too far apart for a normal blend.`,
  };
  const stopReason =
    energy === "down"
      ? "The energy drops here, so a pause in the beat feels natural."
      : "The beat stops in between, so the tempos don't have to match.";
  const tempoReason =
    type.join === "stop" && tempo !== "far" ? stopReason
    : tempo ? tempoReasons[tempo]
    : "One BPM is missing, so this is a mix that works at any tempo.";

  // The full key reason only matters while both songs are playing.
  if (type.join !== "blend") return tempoReason;
  const keyReasons: Record<KeyMove, string> = {
    match: "The keys fit, so melodies can overlap.",
    lift: "The key change adds a lift. Keep the overlap short.",
    clash: "The keys clash, so keep the melodies apart.",
  };
  const keyReason =
    type.key === "fixable" ? `The keys don't fit yet, but moving ${blanks.b} ${blanks.shift} fixes that.`
    : key ? keyReasons[key]
    : "One key is missing, so check in your headphones that the melodies don't clash.";
  return `${tempoReason} ${keyReason}`;
}

/**
 * What to do about the tempo before starting the next song, or null when the
 * mix deals with it or the beat stops in between.
 */
function tempoStep({ a, b, tempo }: Pair, type: MixType, { a: aName, b: bName, aBpm }: Blanks): string | null {
  if (a.bpm === null || b.bpm === null || type.handlesTempo || type.join === "stop") return null;
  if (tempo === "close" || (type.join === "blend" && tempo === "medium" && bpmGap(a.bpm, b.bpm) <= MEET_IN_THE_MIDDLE_GAP)) {
    return `Match ${bName} to ${aName}'s ${aBpm} BPM.`;
  }
  if (tempo === "double") {
    return `Match ${bName} to ${bpmText(a.bpm > b.bpm ? a.bpm / 2 : a.bpm * 2)} BPM, ${a.bpm > b.bpm ? "half" : "double"} of ${aName}'s ${aBpm}.`;
  }
  return type.join === "cut" ? `Turn sync off, so ${bName} plays at its own ${bpmText(b.bpm)} BPM.` : null;
}

/** A title such as "HUMBLE." already ends its sentence, so it doesn't need another period. */
const tidy = (text: string, names: string[]) =>
  names.reduce((t, name) => (/[.!?]$/.test(name) ? t.replaceAll(`${name}.`, name) : t), text);

function writeTip(id: MixId, pair: Pair, { gear, shown = [] }: TipOptions): Tip {
  const type = MIX_TYPES[id];
  const blanks = blanksFor(pair, type, gear);
  const { a, b } = pair;
  const steps = type.steps(blanks);
  // It joins the first step, so the numbers on the drawing still match.
  const tempo = tempoStep(pair, type, blanks);
  if (tempo) steps[0] = `${tempo} ${steps[0]}`;

  if (type.needsSameTempo && a.bpm !== null && b.bpm !== null && bpmGap(a.bpm, b.bpm) > MEET_IN_THE_MIDDLE_GAP) {
    steps.push(
      `${MEET_IN_THE_MIDDLE}move each song about halfway in tempo, then ease ${blanks.b} back to its own.`,
    );
  }
  if (type.vocalsMayOverlap) {
    steps.push(`${CHECK_VOCALS} don't overlap. If they do, wait for a gap.`);
  }

  const timesShown = shown.filter((mix) => mix === id).length;
  const write = (text: string) => tidy(text, [blanks.a, blanks.b]);
  return {
    mix: id,
    name: type.name,
    kind: type.kind,
    line: write(type.lines(blanks)[timesShown % 3]),
    why: write(reason(pair, type, blanks)),
    steps: steps.map(write),
    shape: mixShape(id, blanks),
  };
}

// ---- The front door ----

/**
 * One tip for each transition, in set order. Afterwards, add the tips' `mix`
 * values to the end of `shown`, so the next set doesn't repeat them.
 */
export function suggestTips(songs: Song[], { gear, shown = [] }: TipOptions): Tip[] {
  const pairs = songs.slice(1).map((song, i) => compare(songs[i], song));
  const options = pairs.map((pair) => fittingMixes(pair, gear));
  const possible = options.map((mixes) =>
    mixes.some((id) => MIX_TYPES[id].kind === "creative" && !MIX_TYPES[id].showpiece),
  );

  const pickMixes = (creative: Set<number>) => {
    const seen = [...shown];
    return pairs.map((pair, i) => {
      const kind = creative.has(i) ? "creative" : "safe";
      const resting = seen.slice(-SHOWPIECE_REST).some((id) => MIX_TYPES[id].showpiece);
      const mixes = options[i].filter(
        (id) => MIX_TYPES[id].kind === kind && !(resting && MIX_TYPES[id].showpiece),
      );
      // Never the same mix twice in a row when a safe one can go there instead.
      const last = seen.at(-1);
      const fresh = mixes.filter((id) => id !== last);
      const safe = options[i].filter((id) => MIX_TYPES[id].kind === "safe" && id !== last);
      const mix = leastRecent([fresh, safe, mixes].find((list) => list.length > 0)!, pair, seen);
      seen.push(mix);
      return mix;
    });
  };

  // Some transitions have only one or two creative mixes that fit. When one would
  // repeat within the set, lead with a safe mix there and a creative one elsewhere,
  // as long as the set still gets as many creative mixes.
  let creative = creativeSpots(pairs, possible);
  let mixes = pickMixes(creative);
  for (;;) {
    const repeat = mixes.findIndex((mix, i) => creative.has(i) && mixes.indexOf(mix) < i);
    if (repeat === -1) break;
    possible[repeat] = false;
    const next = creativeSpots(pairs, possible);
    if (next.size < creative.size) break;
    creative = next;
    mixes = pickMixes(creative);
  }

  return pairs.map((pair, i) =>
    writeTip(mixes[i], pair, { gear, shown: [...shown, ...mixes.slice(0, i)] }),
  );
}

/** A name for two songs in a row. Tips and practice belong to the pair, wherever it is in the set. */
export const pairId = (a: Song, b: Song) => `${a.id} ${b.id}`;

/**
 * For when songs move: tips by pair, with new ones for pairs that have none yet.
 * Pairs that stay together keep their tip. So do old pairs, in case they meet again.
 */
export function updateTips(songs: Song[], tips: Record<string, Tip>, options: TipOptions): Record<string, Tip> {
  const fresh = suggestTips(songs, options).map((tip, i) => [pairId(songs[i], songs[i + 1]), tip]);
  return { ...Object.fromEntries(fresh), ...tips };
}

/**
 * For when a song's details are corrected. Its pairs keep their mix if it still
 * fits, with the new numbers filled in. The rest get another mix.
 */
export function editTips(songs: Song[], tips: Record<string, Tip>, editedId: string, options: TipOptions): Record<string, Tip> {
  // Old pairs with this song are left out, so they get a fresh tip if they meet again.
  const kept = Object.fromEntries(Object.entries(tips).filter(([id]) => !id.split(" ").includes(editedId)));
  songs.slice(1).forEach((b, i) => {
    const a = songs[i];
    const tip = tips[pairId(a, b)];
    if (!tip || (a.id !== editedId && b.id !== editedId)) return;
    const pair = compare(a, b);
    if (fittingMixes(pair, options.gear).includes(tip.mix)) {
      kept[pairId(a, b)] = { ...writeTip(tip.mix, pair, options), line: tip.line };
    }
  });
  return updateTips(songs, kept, options);
}

/**
 * For when someone picks another board. Mixes they already worked on stay if the
 * board can do them, with its own controls named. The rest are picked again, so
 * the new board's controls get used. `workedOn` lists pairs, as `pairId` names them.
 */
export function regearTips(songs: Song[], tips: Record<string, Tip>, workedOn: string[], options: TipOptions): Record<string, Tip> {
  const kept: Record<string, Tip> = {};
  songs.slice(1).forEach((b, i) => {
    const pair = compare(songs[i], b);
    const id = pairId(songs[i], b);
    const mix = tips[id]?.mix;
    if (mix && workedOn.includes(id) && fittingMixes(pair, options.gear).includes(mix)) {
      kept[id] = writeTip(mix, pair, options);
    }
  });
  return updateTips(songs, kept, options);
}

/**
 * For the Switch button: another way to mix the same two songs. After a creative
 * mix it offers a safe one first. After a safe one it offers whichever fitting mix
 * the person has gone longest without seeing. Add each result to `shown`, and pass
 * the mixes already `tried` on these two songs, so nothing comes back until every
 * mix that fits has had a turn.
 */
export function switchTip(a: Song, b: Song, current: MixId, options: TipOptions, tried: MixId[] = []): Tip {
  const pair = compare(a, b);
  const others = fittingMixes(pair, options.gear).filter((id) => id !== current);
  // Nothing else fits, so keep the mix that's there.
  if (others.length === 0) return writeTip(current, pair, options);
  const untried = others.filter((id) => !tried.includes(id));
  const safe = untried.filter((id) => MIX_TYPES[id].kind === "safe");
  const mixes =
    MIX_TYPES[current].kind === "creative" && safe.length ? safe
    : untried.length ? untried
    : others;
  return writeTip(leastRecent(mixes, pair, options.shown ?? []), pair, options);
}
