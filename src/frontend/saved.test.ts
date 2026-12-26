import { describe, expect, it } from "vitest";
import { otherGear } from "@/brain/gear";
import { suggestOrder } from "@/brain/order";
import { suggestTips } from "@/brain/tips";
import { testPlaylist } from "@/shared/testPlaylist";
import { addEdit, applyEdits, openSaved, startProgress, type Session } from "./saved";

const { songs } = suggestOrder({ songs: testPlaylist, mustPlays: [], minutes: 45, shape: "waves" });
const progress = startProgress(songs, suggestTips(songs, { gear: otherGear() }));
const session: Session = {
  screen: "set",
  playlist: { songs: testPlaylist },
  wishes: { mustPlays: [songs[0].id], minutes: 45, shape: "waves" },
  edits: {},
  set: { number: 1, shape: "waves" },
};
const open = (savedSession: unknown, savedProgress: unknown) =>
  openSaved(JSON.stringify(savedSession), JSON.stringify(savedProgress));

describe("opening what was saved", () => {
  it("brings back everything", () => {
    expect(open(session, progress)).toEqual({ session, progress });
  });

  it("turns the ratings from older versions into flags", () => {
    const [first, second] = Object.keys(progress.tips);
    const opened = open(session, { ...progress, flagged: undefined, ratings: { [first]: "rough", [second]: "clean" } });
    expect(opened?.progress).toEqual({ ...progress, flagged: [first] });
  });

  it("starts fresh when nothing is saved or it can't be read", () => {
    expect(openSaved(null, null)).toBeUndefined();
    expect(openSaved("{oops", "{}")).toBeUndefined();
    expect(open({ screen: "set" }, progress)).toBeUndefined();
  });

  it("keeps the playlist when the set no longer works", () => {
    const [pair, tip] = Object.entries(progress.tips)[0];
    const unknownMix = { ...progress, tips: { ...progress.tips, [pair]: { ...tip, mix: "no-such-mix" } } };
    for (const broken of [null, {}, unknownMix, { ...progress, spot: 99 }, { ...progress, tips: {} }]) {
      const opened = open(session, broken);
      expect(opened?.session).toMatchObject({ screen: "setup", playlist: { songs: testPlaylist } });
      expect(opened?.session.set).toBeUndefined();
      expect(opened?.progress).toBeUndefined();
    }
  });
});

describe("the board", () => {
  it("is forgotten when it's no longer on the list", () => {
    const gear = { board: "ddj-flx4", software: "Serato" } as const;
    expect(open({ ...session, gear }, progress)?.session.gear).toEqual(gear);
    expect(open({ ...session, gear: { board: "gone" } }, progress)?.session.gear).toBeUndefined();
    expect(open({ ...session, gear: "skipped" }, progress)?.session.gear).toBe("skipped");
  });
});

describe("a new set", () => {
  it("remembers the mixes shown in earlier sets, up to a limit", () => {
    const tips = suggestTips(songs, { gear: otherGear() });
    const { shown } = startProgress(songs, tips, Array(1000).fill("smooth-blend"));
    expect(shown).toHaveLength(500);
    expect(shown.slice(-tips.length)).toEqual(tips.map((tip) => tip.mix));
  });
});

describe("corrections", () => {
  const [song, other] = testPlaylist;
  const { key, energy, parts } = song;

  it("keeps only what changed, and adds later changes", () => {
    const once = addEdit({}, song, { bpm: 99, key, energy, parts });
    expect(once).toEqual({ [song.id]: { bpm: 99 } });
    const twice = addEdit(once, { ...song, bpm: 99 }, { bpm: 99, key, energy, parts: ["breakdown", "hook"] });
    expect(twice).toEqual({ [song.id]: { bpm: 99, parts: ["breakdown", "hook"] } });
  });

  it("counts when the song is loaded again", () => {
    expect(applyEdits([song, other], { [song.id]: { bpm: 99 } })).toEqual([{ ...song, bpm: 99 }, other]);
  });
});
