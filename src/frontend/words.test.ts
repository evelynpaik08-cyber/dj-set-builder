import { expect, test } from "vitest";
import { wordsIn } from "./words";

test("explains only the DJ words a guide uses", () => {
  const words = wordsIn("Set a hot cue, then turn the low EQ knob left at the next phrase.").map(({ word }) => word);
  expect(words).toEqual(["Phrase", "Low EQ knob", "Hot cue"]);
});
