import type { Mark } from "./mixShapes";
import type { Tip } from "./tips";

/** How these extra steps start, whatever the mix is. */
export const MEET_IN_THE_MIDDLE = "Meet in the middle: ";
export const CHECK_VOCALS = "Check that the vocals";

/** Steps that belong together, under one short title. */
export type StepGroup = {
  title: string;
  steps: { number: number; text: string }[];
  /** The beat they start on. Missing for steps that have no moment of their own. */
  beat?: number;
  /** Before the first beat that matters, on a beat, or any time. */
  when: "before" | "on" | "anytime";
};

/**
 * Sorts a tip's steps by when they happen, so each one can be shown at its place in
 * the picture. A step without a beat of its own joins the step before it.
 */
export function stepGroups({ steps, shape: { marks } }: Pick<Tip, "steps" | "shape">): StepGroup[] {
  const groups: StepGroup[] = [];
  steps.forEach((text, i) => {
    const number = i + 1;
    if (text.startsWith(MEET_IN_THE_MIDDLE)) {
      const rest = text.slice(MEET_IN_THE_MIDDLE.length);
      const sentence = rest[0].toUpperCase() + rest.slice(1);
      groups.push({ title: "Meet in the middle", steps: [{ number, text: sentence }], when: "anytime" });
      return;
    }
    if (text.startsWith(CHECK_VOCALS)) {
      groups.push({ title: "Check the vocals", steps: [{ number, text }], when: "anytime" });
      return;
    }
    const mark = marks.find(({ step }) => step === number);
    if (mark) groups.push({ title: mark.label, steps: [{ number, text }], beat: mark.beat, when: "on" });
    else if (groups.length) groups.at(-1)!.steps.push({ number, text });
    else groups.push({ title: "Before the mix", steps: [{ number, text }], when: "before" });
  });
  return groups;
}

/** Marks for a second moment inside a step, such as the end of a fade. */
export const laterMarks = (marks: Mark[]) => marks.filter((mark, i) => mark.step === marks[i - 1]?.step);
