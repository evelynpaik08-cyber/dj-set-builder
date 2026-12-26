import { describe, expect, test } from "vitest";
import { MIX_IDS } from "@/brain/mixTypes";
import { mixShape } from "@/brain/mixShapes";
import { placeWords } from "./placeWords";

describe("placeWords", () => {
  test("hangs words from their own lines when there is room", () => {
    const places = placeWords([{ at: 0.1, needs: 0.3 }, { at: 0.5, needs: 0.3 }]);
    expect(places.map(({ edge, side }) => [edge, side])).toEqual([[0.1, "right"], [0.5, "right"]]);
  });

  test("puts words on the left of a line when the next line is right behind it", () => {
    const [first, second] = placeWords([{ at: 0.475, needs: 0.3 }, { at: 0.5, needs: 0.2 }]);
    expect(first).toMatchObject({ edge: 0.475, side: "left" });
    expect(second).toMatchObject({ edge: 0.5, side: "right" });
  });

  test("moves words sideways when nothing else fits", () => {
    const places = placeWords([{ at: 0.05, needs: 0.3 }, { at: 0.1, needs: 0.3 }, { at: 0.5, needs: 0.3 }]);
    expect(places[0].edge).toBeLessThan(0.05);
    expect(places[2].edge).toBeGreaterThanOrEqual(0.5);
  });

  test("never lets words overlap or leave the picture, in any mix", () => {
    for (const mix of MIX_IDS) {
      const { beats, marks } = mixShape(mix, { half: 16, whole: 32, grooveLoop: 16 });
      for (const needs of [0.13, 0.3, 0.45]) {
        const places = placeWords(marks.map(({ beat }) => ({ at: beat / beats, needs })));
        places.forEach(({ start, end }, i) => {
          expect(start, mix).toBeGreaterThanOrEqual((places[i - 1]?.end ?? 0) - 1e-9);
          expect(end, mix).toBeGreaterThan(start);
          expect(end, mix).toBeLessThanOrEqual(1 + 1e-9);
        });
      }
    }
  });
});
