export type Piece = {
  text: string;
  /** Which name this is, or null for ordinary words. */
  name: number | null;
};

const LETTER = /[\p{L}\p{N}]/u;

/** Controls and counts: the words someone looks for when they glance at a step mid-mix. */
export const KEY_WORDS =
  /\b((?:(?:low|mid|high) EQ(?: knobs?)?|hot cues?|crossfader|jog wheel|tempo slider|[\d/]+[- ](?:beats?|bars?))\b)/i;

/** Cuts a sentence around song names, so each name can have its song's color. */
export function splitNames(text: string, names: string[]): Piece[] {
  // Longest first, so "Heat Map (my edit)" isn't mistaken for "Heat Map".
  const order = names.map((_, i) => i).sort((a, b) => names[b].length - names[a].length);
  const pieces: Piece[] = [];
  let plain = "";
  let at = 0;
  while (at < text.length) {
    // Only whole words count, so a song called "One" doesn't light up in "Phone".
    const found = LETTER.test(text[at - 1] ?? "")
      ? undefined
      : order.find((i) => names[i] && text.startsWith(names[i], at) && !LETTER.test(text[at + names[i].length] ?? ""));
    if (found === undefined) {
      plain += text[at];
      at += 1;
      continue;
    }
    if (plain) pieces.push({ text: plain, name: null });
    plain = "";
    pieces.push({ text: names[found], name: found });
    at += names[found].length;
  }
  if (plain) pieces.push({ text: plain, name: null });
  return pieces;
}
