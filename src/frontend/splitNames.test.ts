import { expect, test } from "vitest";
import { splitNames } from "./splitNames";

const marked = (text: string, names: string[]) =>
  splitNames(text, names).map(({ text: part, name }) => (name === null ? part : `[${name}:${part}]`)).join("");

test("finds both songs, also before an apostrophe", () => {
  expect(marked("Fade Left on Loud into Heat Map's intro.", ["Left on Loud", "Heat Map"])).toBe(
    "Fade [0:Left on Loud] into [1:Heat Map]'s intro.",
  );
});

test("picks the longer name when one song's name starts with the other's", () => {
  expect(marked("Start Heat Map (my edit) over Heat Map.", ["Heat Map", "Heat Map (my edit)"])).toBe(
    "Start [1:Heat Map (my edit)] over [0:Heat Map].",
  );
});

test("skips names inside other words", () => {
  expect(marked("One phone, Ones and One", ["One", "x"])).toBe("[0:One] phone, Ones and [0:One]");
});
