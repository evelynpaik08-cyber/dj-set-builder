import { describe, expect, test } from "vitest";
import type { Key, Song, SongPart } from "@/shared/song";
import { testPlaylist } from "@/shared/testPlaylist";
import { BOARDS, chosenGear, gearFor, otherGear, type BoardId, type Control, type Gear } from "./gear";
import { keyMove, shiftToFit, tempoMatch } from "./match";
import { MIX_IDS, MIX_TYPES, type MixId } from "./mixTypes";
import { suggestOrder } from "./order";
import { SHAPES, type Shape } from "./shapes";
import { editTips, pairId, regearTips, shortTitle, suggestTips, switchTip, updateTips, type Tip } from "./tips";

const flx4 = gearFor("ddj-flx4");
const basic = otherGear();

const song = (id: string, details: Partial<Song> = {}): Song => ({
  ...testPlaylist[0],
  id,
  title: `Song ${id}`,
  artists: [id],
  bpm: 128,
  key: "A minor",
  energy: 5,
  parts: [],
  ...details,
});

const ALL_PARTS: SongPart[] = [
  "drums-only", "breakdown", "build-up", "hook", "quiet-intro",
  "drum-intro", "vocal-free-outro", "drum-fill", "early-vocal", "clean-note",
];

/** Taps Switch until every mix that fits has come up. */
function everyTip(a: Song, b: Song, gear: Gear): Tip[] {
  const tips = suggestTips([a, b], { gear });
  const shown = tips.map((tip) => tip.mix);
  for (let i = 0; i < 70; i++) {
    const tip = switchTip(a, b, shown.at(-1)!, { gear, shown });
    tips.push(tip);
    shown.push(tip.mix);
  }
  return tips;
}
const everyMix = (a: Song, b: Song, gear = flx4) => new Set(everyTip(a, b, gear).map((t) => t.mix));

/** Pairs that cover every tempo, key and energy situation, plus missing info. */
const situations = [128, 134, 64, 67, 100, null].flatMap((bpm) =>
  (["A minor", "B minor", "Bb minor", "Eb major", null] as (Key | null)[]).flatMap((key) =>
    [2, 5, 9].map((energy) => ({ bpm, key, energy })),
  ),
);

describe("tempoMatch", () => {
  test("sorts pairs by how far apart they feel", () => {
    expect(tempoMatch(125, 126)).toBe("close");
    expect(tempoMatch(122, 128)).toBe("medium");
    expect(tempoMatch(75, 150)).toBe("double");
    expect(tempoMatch(140, 75)).toBe("medium-double");
    expect(tempoMatch(128, 174)).toBe("far");
  });
});

describe("keyMove", () => {
  test("knows a fit, a lift and a clash", () => {
    expect(keyMove("A minor", "E minor")).toBe("match");
    expect(keyMove("A minor", "B minor")).toBe("lift");
    expect(keyMove("A minor", "Bb minor")).toBe("lift");
    // Going down isn't a lift.
    expect(keyMove("B minor", "A minor")).toBe("clash");
    expect(keyMove("C major", "Eb major")).toBe("clash");
  });
});

describe("shiftToFit", () => {
  test("finds the smallest key change that fits", () => {
    expect(shiftToFit("A major", "Ab major")).toBe(1);
    expect(shiftToFit("Ab major", "A major")).toBe(-1);
  });
});

describe("the mix types", () => {
  test("match the inventory: 10 safe, 14 creative for almost any song, 21 that need a part", () => {
    const types = Object.values(MIX_TYPES);
    expect(types).toHaveLength(45);
    expect(types.filter((t) => t.kind === "safe")).toHaveLength(10);
    expect(types.filter((t) => t.kind === "creative" && !t.needs)).toHaveLength(14);
    expect(types.filter((t) => t.kind === "creative" && t.needs)).toHaveLength(21);
  });

  test("can all come up when the songs have every part", () => {
    const a = song("a", { parts: ALL_PARTS });
    const found = new Set(
      situations.flatMap((s) => [...everyMix(a, song("b", { ...s, parts: ALL_PARTS }))]),
    );
    expect(MIX_IDS.filter((id) => !found.has(id))).toEqual([]);
  });
});

describe("gear", () => {
  const supported = (gear: Gear) =>
    MIX_IDS.filter((id) => (MIX_TYPES[id].controls ?? []).every((c) => gear.controls.has(c))).length;

  test("supports as many mix types as the board research found", () => {
    expect(supported(flx4)).toBe(45);
    expect(supported(gearFor("ddj-flx2"))).toBe(41);
    expect(supported(gearFor("mixtrack-pro-fx"))).toBe(40);
    expect(supported(basic)).toBe(30);
    expect(supported(otherGear(["filter", "echo"]))).toBe(37);
  });

  test("leaves out rekordbox-only mixes in other software", () => {
    expect(gearFor("ddj-flx4", "Serato").controls.has("smart-fader")).toBe(false);
  });

  test("tips never name a control the board doesn't have", () => {
    const words: [Control, RegExp][] = [
      ["filter", /filter/i],
      ["echo", /echo effect|to echo/i],
      ["reverb", /reverb/i],
      ["key-shift", /key shift/i],
      ["beat-jump", /beat jump/i],
      ["smart-fader", /smart fader/i],
    ];
    const setups = [basic, ...(Object.keys(BOARDS) as BoardId[]).map((id) => gearFor(id))];
    for (const gear of setups) {
      const missing = words.filter(([control]) => !gear.controls.has(control));
      const text = situations
        .flatMap((s) => everyTip(song("a"), song("b", s), gear))
        .flatMap((tip) => [tip.line, ...tip.steps])
        .join(" ");
      for (const [, word] of missing) expect(text).not.toMatch(word);
      if (gear.software !== "rekordbox") expect(text).not.toMatch(/rekordbox/);
      if (!gear.beatFx) expect(text).not.toMatch(/Beat FX/);
    }
  });
});

describe("control names", () => {
  const stepsOn = (gear: Gear) =>
    situations
      .flatMap((s) => everyTip(song("a"), song("b", s), gear))
      .flatMap((tip) => tip.steps)
      .join("\n");

  test("use the name printed on the board", () => {
    expect(stepsOn(flx4)).toContain("CFX knob");
    expect(stepsOn(flx4)).not.toMatch(/color knob|filter knob|FILTER knob/);
    expect(stepsOn(gearFor("ddj-400"))).toContain("FILTER knob");
    expect(stepsOn(otherGear(["filter"]))).toContain("filter knob");
  });

  test("say left, right or middle for knobs, never up or down", () => {
    for (const gear of [flx4, gearFor("mixtrack-pro-fx"), basic]) {
      const knobSteps = stepsOn(gear).split("\n").filter((step) => /knob/.test(step));
      expect(knobSteps.length).toBeGreaterThan(0);
      for (const step of knobSteps) expect(step).not.toMatch(/(knob|Filter\)) (up|down)|EQ (up|down)/);
    }
  });
});

// These come from comparing the tips with DJ guides and the DDJ-FLX4 manual.
describe("steps people would get stuck on", () => {
  const stepsFor = (gear: Gear) => {
    const a = song("a", { parts: ALL_PARTS });
    const tips = situations.flatMap((s) => everyTip(a, song("b", { ...s, parts: ALL_PARTS }), gear));
    return new Map(tips.map((tip) => [tip.mix, tip.steps.join(" ")]));
  };
  const onFlx4 = stepsFor(flx4);

  test("Beat FX steps say which channel, how strong, and when to turn it off", () => {
    for (const id of ["echo-exit", "echo-fake-out", "beatless-reset", "reverb-wash", "diy-breakdown"] as const) {
      expect(onFlx4.get(id)).toMatch(/Beat FX to .*Song a's channel.*LEVEL\/DEPTH.*off/);
    }
  });

  test("a filter move ends with the knob back in the middle", () => {
    for (const gear of [flx4, gearFor("mixtrack-pro-fx")]) {
      for (const [id, steps] of gear === flx4 ? onFlx4 : stepsFor(gear)) {
        if (/(CFX|filter) knob/.test(steps)) expect(`${id}: ${steps}`).toMatch(/middle/);
      }
    }
  });

  test("filter tips on the FLX4 say to turn SMART CFX off", () => {
    expect(onFlx4.get("filter-riser")).toContain("SMART CFX off");
    expect(onFlx4.get("noise-riser")).toContain("SMART CFX off");
    expect(stepsFor(gearFor("ddj-400")).get("filter-riser")).not.toContain("SMART CFX");
  });
});

/** Songs whose keys never fit the next one, so a smooth blend is never the easy answer. */
const inClashingKeys = (i: number, energy: number) =>
  song(`${i}`, { energy, key: i % 2 ? "Eb major" : "A minor" });

describe("two songs that blend easily", () => {
  const [porchLight, slowElevator] = testPlaylist;
  const parts = { parts: ALL_PARTS };

  test("Slow Elevator into Porch Light is a smooth blend, step by step", () => {
    for (const gear of [flx4, basic]) {
      const [tip] = suggestTips([slowElevator, porchLight], { gear });
      expect(tip.name).toBe("Smooth blend");
      expect(tip.steps[0]).toContain("Match Porch Light to Slow Elevator's 123 BPM");
      expect(tip.steps[1]).toMatch(/On beat 1.*over 8 bars/);
      expect(tip.steps[2]).toContain("swap the bass");
    }
  });

  test("always blend when the set is calm, even after tapping Switch", () => {
    for (const gear of [flx4, basic]) {
      for (const [from, to] of [[2, 1.5], [2, 4.5], [6, 6], [6, 3]]) {
        const tips = everyTip(song("a", { ...parts, energy: from }), song("b", { ...parts, energy: to }), gear);
        for (const { mix } of tips) expect(MIX_TYPES[mix].join, mix).toBe("blend");
      }
    }
  });

  test("can still get a bold move at a big moment, but never a mix meant for songs that clash", () => {
    const loud = everyMix(song("a", { energy: 9 }), song("b", { energy: 9 }));
    expect(loud).toContain("fader-tease");
    for (const mix of ["chorus-handover", "echo-exit", "let-it-finish"] as const) expect(loud).not.toContain(mix);
  });
});

test("chorus handover is for songs whose keys or tempos clash", () => {
  const a = song("a");
  expect(everyMix(a, song("b", { key: "Eb major" }))).toContain("chorus-handover");
  expect(everyMix(a, song("b", { bpm: 100 }))).toContain("chorus-handover");
});

test("cuts say what to do about the tempo", () => {
  const cuts = situations
    .filter((s) => s.bpm !== null)
    .flatMap((s) => everyTip(song("a"), song("b", s), flx4))
    .filter((tip) => MIX_TYPES[tip.mix].join === "cut");
  for (const tip of cuts) expect(tip.steps[0], tip.mix).toMatch(/^(Match .* BPM|Turn (off sync|sync off))/);
});

describe("suggestTips", () => {
  test("gives one tip per transition, whatever the songs are", () => {
    for (const gear of [flx4, basic]) {
      const tips = suggestTips(testPlaylist, { gear });
      expect(tips).toHaveLength(testPlaylist.length - 1);
      for (const tip of tips) {
        expect(tip.steps.length).toBeGreaterThanOrEqual(3);
        expect([tip.line, tip.why, ...tip.steps].join(" ")).not.toMatch(/undefined|NaN|null|\?/);
      }
    }
    expect(suggestTips([], { gear: flx4 })).toEqual([]);
    expect(suggestTips([song("a")], { gear: flx4 })).toEqual([]);
  });

  test("leads 8 of 14 with a creative mix, never more than two in a row", () => {
    const songs = Array.from({ length: 15 }, (_, i) => inClashingKeys(i, 1 + ((i * 7) % 10)));
    const kinds = suggestTips(songs, { gear: flx4 }).map((tip) => tip.kind);
    expect(kinds.filter((kind) => kind === "creative")).toHaveLength(8);
    expect(kinds.join(" ")).not.toContain("creative creative creative");
  });

  test("puts the creative mixes at the big energy moments", () => {
    const energies = [2, 2, 2, 2, 9, 9, 2, 2];
    const songs = energies.map((energy, i) => inClashingKeys(i, energy));
    const kinds = suggestTips(songs, { gear: flx4 }).map((tip) => tip.kind);
    expect(kinds[3]).toBe("creative");
    expect(kinds[5]).toBe("creative");
    expect(kinds[1]).toBe("safe");
  });

  test("only uses a mix that needs a song part when the song has it", () => {
    const [a, b] = [song("a"), song("b", { key: "Eb major" })];
    expect(everyMix(a, b)).not.toContain("drum-bed");
    expect(everyMix({ ...a, parts: ["drums-only"] }, b)).toContain("drum-bed");
  });

  test("keeps long blends away from clashing keys and far-apart tempos", () => {
    expect(everyMix(song("a"), song("b"))).toContain("late-bass-swap");
    expect(everyMix(song("a"), song("b", { key: "Eb major" }))).not.toContain("late-bass-swap");
    expect(everyMix(song("a"), song("b", { bpm: 100 }))).not.toContain("late-bass-swap");
  });

  test("picks mixes the person hasn't seen lately", () => {
    const energies = [3, 5, 5, 7, 7, 9, 9, 8, 5, 5, 7, 7, 9, 9, 9];
    const songs = energies.map((energy, i) => inClashingKeys(i, energy));
    const first = suggestTips(songs, { gear: flx4 }).map((tip) => tip.mix);
    const second = suggestTips(songs, { gear: flx4, shown: first }).map((tip) => tip.mix);
    expect(second).not.toEqual(first);
    const creative = first.filter((id) => MIX_TYPES[id].kind === "creative");
    expect(new Set(creative).size).toBe(creative.length);
  });

  test("rewords a mix that comes back", () => {
    const lineAfter = (shown: MixId[]) =>
      switchTip(song("a"), song("b", { bpm: 100, energy: 9 }), "spinback", { gear: basic, shown }).line;
    expect(lineAfter(["let-it-finish"])).not.toBe(lineAfter([]));
  });

  test("moves the tempo to double or half when that's what lines up", () => {
    const a = song("a", { bpm: 140, parts: ["breakdown"] });
    const tips = everyTip(a, song("b", { bpm: 75 }), flx4);
    const tip = tips.find((t) => t.mix === "hidden-gear-change");
    expect(tip?.steps[1]).toContain("150 BPM, double of Song b's 75");
  });
});

describe("switchTip", () => {
  test("always offers a safe mix after a creative one", () => {
    const creative = MIX_IDS.filter((id) => MIX_TYPES[id].kind === "creative");
    for (const gear of [flx4, basic]) {
      for (const s of situations) {
        for (const current of creative) {
          expect(switchTip(song("a"), song("b", s), current, { gear }).kind).toBe("safe");
        }
      }
    }
  });

  test("gives a different mix whenever another one fits", () => {
    for (const s of situations) {
      const [a, b] = [song("a"), song("b", s)];
      const [tip] = suggestTips([a, b], { gear: flx4 });
      expect(switchTip(a, b, tip.mix, { gear: flx4 }).mix).not.toBe(tip.mix);
    }
  });

  test("tries every mix that fits before one comes back", () => {
    for (const s of situations) {
      const [a, b] = [song("a"), song("b", s)];
      const count = everyMix(a, b).size;
      const tried = suggestTips([a, b], { gear: flx4 }).map((tip) => tip.mix);
      while (tried.length < count) {
        tried.push(switchTip(a, b, tried.at(-1)!, { gear: flx4, shown: tried }, tried).mix);
      }
      expect(new Set(tried).size).toBe(count);
    }
  });

  test("draws marks only for steps the guide has", () => {
    for (const s of situations) {
      for (const tip of everyTip(song("a", { parts: ALL_PARTS }), song("b", { ...s, parts: ALL_PARTS }), flx4)) {
        for (const mark of tip.shape.marks) expect(tip.steps[mark.step - 1], tip.mix).toBeDefined();
      }
    }
  });
});

test("never suggests the same mix twice in a row", () => {
  for (const gear of [flx4, basic]) {
    const songs = Array.from({ length: 15 }, (_, i) => song(`${i}`, { energy: 9 }));
    const mixes = suggestTips(songs, { gear }).map((tip) => tip.mix);
    mixes.forEach((mix, i) => expect(mix).not.toBe(mixes[i - 1]));
  }
});

describe("shortTitle", () => {
  test("drops guests, remixes and edition names", () => {
    expect(shortTitle("Got Away (feat. Royal & the Serpent)")).toBe("Got Away");
    expect(shortTitle("Take It - Extended Mix")).toBe("Take It");
    expect(shortTitle("Take It (feat. Someone) - Some One Remix")).toBe("Take It");
    expect(shortTitle("HUMBLE. (Skrillex Remix)")).toBe("HUMBLE.");
    expect(shortTitle("Shake It - feat. Someone")).toBe("Shake It");
  });

  test("keeps everything else", () => {
    for (const title of ["Summer 91 (Looking Back)", "In the Mix", "Remix", "Half-Time Version"]) {
      expect(shortTitle(title)).toBe(title);
    }
  });

  test("keeps full titles when both would look the same", () => {
    const [a, b] = [song("a", { title: "Glow" }), song("b", { title: "Glow - Extended Mix" })];
    expect(everyTip(a, b, flx4).some((tip) => tip.line.includes("Glow - Extended Mix"))).toBe(true);
  });
});

test("tips fit the sets the app suggests", () => {
  for (const shape of Object.keys(SHAPES) as Shape[]) {
    const { songs } = suggestOrder({ songs: testPlaylist, shape });
    expect(suggestTips(songs, { gear: flx4 })).toHaveLength(songs.length - 1);
  }
});

describe("updateTips", () => {
  const songs = ["a", "b", "c", "d"].map((id) => song(id));
  const [a, b, c, d] = songs;
  const start = updateTips(songs, {}, { gear: flx4 });

  test("gives every pair a tip", () => {
    expect(Object.keys(start)).toEqual([pairId(a, b), pairId(b, c), pairId(c, d)]);
  });

  test("keeps the tips of pairs that stay together, and of old pairs", () => {
    const moved = updateTips([a, c, d, b], start, { gear: flx4, shown: Object.values(start).map((tip) => tip.mix) });
    for (const pair of Object.keys(start)) expect(moved[pair]).toBe(start[pair]);
    expect(moved[pairId(a, c)]).toBeDefined();
    expect(moved[pairId(d, b)]).toBeDefined();
  });
});

describe("editTips", () => {
  const [a, b, c, d] = ["a", "b", "c", "d"].map((id) => song(id));
  const blend = switchTip(a, b, "hat-swap", { gear: flx4, shown: MIX_IDS.filter((id) => id !== "late-bass-swap") });
  const start = { ...updateTips([a, b, c, d], {}, { gear: flx4 }), [pairId(a, b)]: blend };

  test("keeps a mix that still fits, and leaves other pairs alone", () => {
    expect(blend.mix).toBe("late-bass-swap");
    const edited = editTips([a, { ...b, bpm: 129 }, c, d], start, "b", { gear: flx4 });
    expect(edited[pairId(a, b)].mix).toBe("late-bass-swap");
    expect(edited[pairId(c, d)]).toBe(start[pairId(c, d)]);
  });

  test("replaces a mix that no longer fits", () => {
    const edited = editTips([a, { ...b, bpm: 100, key: "Eb major" }, c, d], start, "b", { gear: flx4 });
    expect(edited[pairId(a, b)].mix).not.toBe("late-bass-swap");
    expect(edited[pairId(a, b)].why).not.toMatch(/undefined|NaN/);
  });
});

describe("regearTips", () => {
  const { songs } = suggestOrder({ songs: testPlaylist, shape: "waves" });
  const pairs = songs.slice(1).map((b, i) => pairId(songs[i], b));
  const start = updateTips(songs, {}, { gear: flx4 });

  test("only uses controls the new board has", () => {
    const tips = regearTips(songs, start, pairs, { gear: basic });
    for (const id of pairs) expect(MIX_TYPES[tips[id].mix].controls ?? []).toEqual([]);
  });

  test("keeps mixes someone worked on when the board can do them", () => {
    const basicStart = updateTips(songs, {}, { gear: basic });
    const shown = pairs.map((id) => basicStart[id].mix);
    const tips = regearTips(songs, basicStart, [pairs[0]], { gear: flx4, shown });
    expect(tips[pairs[0]].mix).toBe(basicStart[pairs[0]].mix);
    // The rest get a chance to use the new controls.
    expect(pairs.some((id) => MIX_TYPES[tips[id].mix].controls?.length)).toBe(true);
  });
});

describe("chosenGear", () => {
  test("uses basic controls until someone picks a board", () => {
    expect(chosenGear()).toEqual(basic);
    expect(chosenGear({ board: "other", ticked: ["echo"] }).controls).toEqual(new Set(["echo"]));
  });

  test("follows the board and software", () => {
    expect(chosenGear({ board: "ddj-flx4" })).toEqual(flx4);
    expect(chosenGear({ board: "ddj-flx4", software: "Serato" }).software).toBe("Serato");
  });
});
