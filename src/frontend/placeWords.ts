// Decides where each step's words go under the beats. Words hang from their beat's
// line. When two lines are too close for that, words can sit on the left of their
// line instead, or move sideways a little.

/** All numbers are shares of the picture's width: 0 is its left edge and 1 its right. */
export type Item = {
  /** Where the line is. */
  at: number;
  /** The least room its words need. */
  needs: number;
};

export type Place = {
  /** Where the words' edge is. It's the same as `at`, unless they had to move. */
  edge: number;
  start: number;
  end: number;
  /** Which side of the edge the words are on. */
  side: "right" | "left";
};

const GAP = 0.02;
/** Words on the left of a line are harder to read, so that has to save this much moving. */
const LEFT_COST = 0.05;

/** Finds the places that keep words closest to their lines, in order and without overlaps. */
export function placeWords(items: Item[], { from = 0, to = 1, widest = 1, gap = GAP } = {}): Place[] {
  // If everything together is too wide, it all gets a little tighter.
  const total = items.reduce((sum, item) => sum + item.needs, 0) + gap * (items.length - 1);
  const squeeze = Math.min(1, (to - from) / total);
  const needs = items.map((item) => item.needs * squeeze);
  const space = gap * squeeze;

  let best: { cost: number; starts: number[]; left: boolean[] } | undefined;
  for (let sides = 0; sides < 2 ** items.length; sides++) {
    const left = items.map((_, i) => Boolean(sides & (1 << i)));
    const wanted = items.map((item, i) => (left[i] ? item.at - needs[i] : item.at));
    // Taking away the room before each one turns "no overlaps" into "in order".
    const before = needs.map((_, i) => needs.slice(0, i).reduce((sum, need) => sum + need + space, 0));
    const last = to - before.at(-1)! - needs.at(-1)!;
    const spots = [from, last, ...wanted.map((start, i) => start - before[i])].filter((x) => x >= from - 1e-9 && x <= last + 1e-9);
    const search = (picked: number[], cost: number) => {
      if (best && cost >= best.cost) return;
      const i = picked.length;
      if (i === items.length) {
        best = { cost, starts: picked.map((x, n) => x + before[n]), left };
        return;
      }
      for (const x of spots) {
        if (x < (picked[i - 1] ?? -Infinity)) continue;
        search([...picked, x], cost + Math.abs(x + before[i] - wanted[i]) + (left[i] ? LEFT_COST : 0));
      }
    };
    search([], 0);
  }

  const { starts, left } = best!;
  return items.map((_, i) => {
    let [start, end] = [starts[i], starts[i] + needs[i]];
    // Then the words spread into any room that's left on their side.
    if (left[i]) start = Math.max(i ? starts[i - 1] + needs[i - 1] + space : from, end - widest);
    else end = Math.max(end, Math.min(i + 1 < items.length ? starts[i + 1] - space : to, start + widest));
    return { edge: left[i] ? end : start, start, end, side: left[i] ? "left" : "right" };
  });
}
