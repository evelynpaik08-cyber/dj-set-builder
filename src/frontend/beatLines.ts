import type { Part } from "@/brain/mixShapes";

// Draws a song's part of a mix as a row of thin lines, like the waveform in DJ
// software. The app can't hear songs, so this is a made-up drum pattern: a kick on
// every beat, hi-hats between them, and some melody.

/** The height of a row. Lines are centered on half of it. */
export const ROW = 100;

/** A number from 0 to 1 that looks random but is always the same for the same place. */
const wobble = (place: number, seed: number) => {
  const x = Math.sin(place * 127.1 + seed * 311.7) * 43758.5;
  return x - Math.floor(x);
};

/** A number for each song, so that no two look the same. */
const seedOf = (id: string) => [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 997, 7);

/**
 * Three sets of lines, as SVG paths. The bass is drawn tall, with the mids and
 * highs (rest) in front of it. Where the bass is off, they are in thin instead,
 * to be drawn darker. One beat is one unit wide.
 */
export function beatLines(parts: Part[], songId: string, linesPerBeat: number) {
  const seed = seedOf(songId);
  const [bass, rest, thin]: string[][] = [[], [], []];

  for (const { from, to, sound, volume, loop } of parts) {
    const [low, mid, high] = ["l", "m", "h"].map((band) => sound.includes(band));
    for (let line = 0; line < (to - from) * linesPerBeat; line++) {
      const passed = (line + 0.01) / linesPerBeat;
      // A loop plays the same beats again. Rolls repeat faster than once a beat.
      const place = loop ? passed % loop : passed;
      const beat = Math.floor(place);
      const inBeat = place - beat;
      const at = loop ? beat : beat + from;

      const kick = low ? Math.exp(-inBeat * 2.1) * (0.86 + 0.14 * wobble(at, seed)) : 0;
      const melody = mid
        ? 0.18 + 0.18 * wobble(Math.floor(at / 2), seed + 1) + 0.1 * wobble(at + Math.floor(inBeat * linesPerBeat) / linesPerBeat, seed)
        : 0;
      const hat = high && inBeat > 0.45 ? 0.42 * Math.exp(-(inBeat - 0.45) * 7) : 0;
      const clap = high && beat % 2 === 1 ? 0.36 * Math.exp(-inBeat * 6) : 0;

      const loud = volume[0] + (volume[1] - volume[0]) * (passed / (to - from));
      const x = (from + (line + 0.5) / linesPerBeat).toFixed(2);
      const draw = (size: number) => {
        const half = (size * loud * ROW) / 2;
        return half < 0.5 ? "" : `M${x} ${(ROW / 2 - half).toFixed(1)}v${(half * 2).toFixed(1)}`;
      };
      const front = Math.max(melody, hat, clap);
      if (kick > front) bass.push(draw(kick));
      (low ? rest : thin).push(draw(front));
    }
  }
  return { bass: bass.join(""), rest: rest.join(""), thin: thin.join("") };
}
