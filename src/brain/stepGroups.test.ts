import { expect, test } from "vitest";
import { mixShape } from "./mixShapes";
import { MIX_IDS, MIX_TYPES, type Blanks } from "./mixTypes";
import { CHECK_VOCALS, laterMarks, MEET_IN_THE_MIDDLE, stepGroups } from "./stepGroups";

const extras = [`${MEET_IN_THE_MIDDLE}move each song.`, `${CHECK_VOCALS} don't overlap.`];

/** Every mix type's steps, with "x" in the blanks. */
const all = MIX_IDS.map((mix) => {
  const blanks = new Proxy({ half: 16, whole: 32, grooveLoop: 8 }, { get: (known, name) => Reflect.get(known, name) ?? "x" });
  const shape = mixShape(mix, { half: 16, whole: 32, grooveLoop: 8 });
  const steps = [...MIX_TYPES[mix].steps(blanks as unknown as Blanks), ...extras];
  return { mix, steps, shape, groups: stepGroups({ steps, shape }) };
});

test("every step is shown once, in order", () => {
  for (const { mix, steps, groups } of all) {
    expect(groups.flatMap((group) => group.steps.map((step) => step.number)), mix).toEqual(steps.map((_, i) => i + 1));
  }
});

test("steps go from before the mix, along the beats, to any time", () => {
  for (const { mix, groups } of all) {
    const before = groups.filter((group) => group.when === "before");
    const on = groups.filter((group) => group.when === "on");
    expect(groups.map((group) => group.when), mix).toEqual([
      ...before.map(() => "before"),
      ...on.map(() => "on"),
      "anytime",
      "anytime",
    ]);
    expect(before.length, mix).toBeLessThanOrEqual(1);
    expect(on.length, mix).toBeGreaterThanOrEqual(1);
    on.forEach((group, i) => expect(group.beat, mix).toBeGreaterThan(on[i - 1]?.beat ?? -1));
  }
});

test("every mark either starts a group or is a later moment in one", () => {
  for (const { mix, shape, groups } of all) {
    const starts = groups.flatMap((group) => group.beat ?? []);
    const later = laterMarks(shape.marks).map((mark) => mark.beat);
    expect([...starts, ...later].sort((a, b) => a - b), mix).toEqual(shape.marks.map((mark) => mark.beat));
  }
});

test("the extra steps have titles that don't repeat their text", () => {
  const [meet, vocals] = all[0].groups.slice(-2);
  expect(meet).toMatchObject({ title: "Meet in the middle", steps: [{ text: "Move each song." }] });
  expect(vocals.title).toBe("Check the vocals");
});
