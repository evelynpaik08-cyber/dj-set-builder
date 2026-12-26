import type { Song } from "@/shared/song";
import { bpmGap, camelot, keyMatch } from "./match";
import type { SuggestedSet } from "./order";
import type { Tip } from "./tips";

const KEY_WORDS = { fits: "keys fit", close: "keys are close", clashes: "KEYS CLASH" };

function between(a: Song, b: Song): string {
  const step = b.energy - a.energy;
  return [
    a.bpm === null || b.bpm === null ? "BPM gap ?" : `BPM ${bpmGap(a.bpm, b.bpm).toFixed(1)}% apart`,
    a.key === null || b.key === null ? "key match ?" : KEY_WORDS[keyMatch(a.key, b.key)],
    `energy ${step < 0 ? "-" : "+"}${Math.abs(step).toFixed(1)}`,
  ].join(", ");
}

const tipLines = ({ name, kind, line, why, steps }: Tip) => [
  "",
  `      ${name.toUpperCase()} (${kind})`,
  `      ${line}`,
  `      Why: ${why}`,
  ...steps.map((step, i) => `        ${i + 1}) ${step}`),
  "",
];

/** A suggested set and how to mix it, to read and judge before there are screens. */
export function setAsPlainText({ songs, minutes, tooFarAfter }: SuggestedSet, tips: Tip[]): string {
  const lines = songs.flatMap((song, i) => {
    const facts = [
      song.bpm === null ? "BPM ?" : `${song.bpm} BPM`,
      song.key === null ? "key ?" : `${song.key} (${camelot(song.key)})`,
      `energy ${song.energy}`,
    ];
    const next = songs[i + 1];
    return [
      `${i + 1}. ${song.title} - ${song.artists.join(", ")}`,
      `   ${facts.join(" | ")}`,
      ...(next ? [`      ↓ ${between(song, next)}`] : []),
      ...(tooFarAfter.includes(i) ? ["      ↓ Too far apart in BPM, and no song fits in between."] : []),
      ...(tips[i] ? tipLines(tips[i]) : []),
    ];
  });
  return [`${songs.length} songs, about ${Math.round(minutes)} minutes.`, "", ...lines, ""].join("\n");
}
