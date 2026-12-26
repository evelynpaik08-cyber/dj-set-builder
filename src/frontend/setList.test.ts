import { describe, expect, it } from "vitest";
import { otherGear } from "@/brain/gear";
import { pairId, suggestTips } from "@/brain/tips";
import type { Song } from "@/shared/song";
import { testPlaylist } from "@/shared/testPlaylist";
import { setListText, spotifyLinks } from "./setList";

const [first, second, third] = testPlaylist;
const typed: Song = { ...second, id: "typed-1", title: "My remix", artists: [], bpm: null, key: null, link: null };

describe("setListText", () => {
  it("lists every song in order, with the mix into it", () => {
    const [tip] = suggestTips([first, second], { gear: otherGear() });
    expect(setListText([first, second], { [pairId(first, second)]: tip })).toBe(
      ["1. Porch Light - Mira Vale (122 BPM, A minor)", `   Mix: ${tip.name}`, "2. Slow Elevator - Otto Fen (123 BPM, E minor)"].join("\n"),
    );
  });

  it("leaves out what isn't known", () => {
    expect(setListText([typed], {})).toBe("1. My remix");
  });
});

describe("spotifyLinks", () => {
  it("keeps the set's order", () => {
    expect(spotifyLinks([third, first])).toEqual({ links: [third.link, first.link], skipped: [] });
  });

  it("says where each skipped song goes", () => {
    const other = { ...typed, id: "typed-2", title: "Another edit" };
    expect(spotifyLinks([typed, first, other])).toEqual({
      links: [first.link],
      skipped: [
        { title: "My remix", after: null },
        { title: "Another edit", after: "Porch Light" },
      ],
    });
  });
});
