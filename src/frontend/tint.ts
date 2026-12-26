// Gives each song a color taken from its own album cover. Every color has the
// same lightness and a low strength, so it stays quiet and readable on black.

/** One color family found in a cover. */
export type Hue = {
  /** On the color wheel, 0 to 360. */
  angle: number;
  /** How strong the color is. 0 is gray. */
  strength: number;
  /** How much of the cover has it. */
  share: number;
};

const GROUPS = 24;
/** Two neighbors closer than this look alike, so the second gets another color. */
const TOO_CLOSE = 50;
/** When a cover only has the color of the song before it, its color moves this far away. */
const PUSHED_APART = 75;
/** A cover's other colors only count if there is at least this much of them, next to its main one. */
const ENOUGH = 0.25;

const LIGHTNESS = 0.79;
const WEAKEST = 0.06;
const STRONGEST = 0.105;

/** For songs without a cover, or with a gray one: blue, clay and green. */
const PLAIN = [230, 40, 140].map((angle) => ({ angle, strength: WEAKEST }));

const apart = (a: number, b: number) => {
  const gap = Math.abs(a - b) % 360;
  return Math.min(gap, 360 - gap);
};

const linear = (value: number) => {
  const v = value / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

/** The cover's colors, biggest first. Takes pixels as red, green, blue, alpha. */
export function huesIn(pixels: ArrayLike<number>): Hue[] {
  const sums = Array.from({ length: GROUPS }, () => ({ a: 0, b: 0, weight: 0 }));
  let seen = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, blue] = [linear(pixels[i]), linear(pixels[i + 1]), linear(pixels[i + 2])];
    // OKLab, a way to describe color that matches how eyes see it.
    const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * blue);
    const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * blue);
    const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * blue);
    const light = 0.2105 * l + 0.7936 * m - 0.0041 * s;
    const a = 1.978 * l - 2.4286 * m + 0.4506 * s;
    const b = 0.0259 * l + 0.7828 * m - 0.8087 * s;
    seen += 1;
    const weight = Math.hypot(a, b);
    // Very dark, very light and gray pixels don't show a color.
    if (light < 0.42 || light > 0.88 || weight < 0.02) continue;
    const angle = (Math.atan2(b, a) * 180) / Math.PI + 360;
    const group = sums[Math.floor(((angle % 360) / 360) * GROUPS) % GROUPS];
    group.a += a * weight;
    group.b += b * weight;
    group.weight += weight;
  }
  return sums
    .map((sum, i) => {
      // Neighboring groups count too, so a color on a border isn't split in half.
      const near = [sums.at(i - 1)!, sum, sums[(i + 1) % GROUPS]];
      const total = (part: "a" | "b" | "weight") => near.reduce((t, group) => t + group[part], 0);
      const [a, b, weight] = [total("a"), total("b"), total("weight")];
      return {
        angle: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
        strength: weight ? Math.hypot(a, b) / weight : 0,
        share: seen ? weight / seen : 0,
      };
    })
    .filter((hue) => hue.share > 0.002)
    .sort((x, y) => y.share - x.share);
}

const css = ({ angle, strength }: Pick<Hue, "angle" | "strength">) =>
  `oklch(${LIGHTNESS} ${Math.min(STRONGEST, Math.max(WEAKEST, strength)).toFixed(3)} ${angle.toFixed(1)})`;

/** The nearest color that nobody would mix up with the one before it. */
function pushApart(hue: Hue, before: number): Pick<Hue, "angle" | "strength"> {
  // Orange after red goes further toward yellow, not back past red.
  const above = (hue.angle - before + 360) % 360 < 180;
  return { angle: (before + (above ? PUSHED_APART : -PUSHED_APART) + 360) % 360, strength: hue.strength };
}

/**
 * One color for each song, in set order. It comes from the song's own cover if it can,
 * but songs next to each other never look alike.
 */
export function tintsFor(covers: (Hue[] | undefined)[]): string[] {
  /** The last song's color. */
  let before: number | null = null;
  const free = (hue: { angle: number }) => before === null || apart(hue.angle, before) > TOO_CLOSE;

  return covers.map((hues = [], i) => {
    if (hues.length) {
      const own = hues.find((hue) => hue.share >= hues[0].share * ENOUGH && free(hue)) ?? pushApart(hues[0], before!);
      before = own.angle;
      return css(own);
    }
    // A song without a color leaves the next song's own color free for it.
    const next = covers[i + 1]?.[0];
    const choices = PLAIN.filter(free);
    const pick = choices.find((hue) => !next || apart(hue.angle, next.angle) > TOO_CLOSE) ?? choices[0];
    before = pick.angle;
    return css(pick);
  });
}
