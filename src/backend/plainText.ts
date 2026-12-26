import { needsInfo } from "@/shared/song";
import type { SongResults } from "./songData";

/** A plain list for checking the song data by eye, before there are screens. */
export function asPlainText(
  { songs, leftOut, songDataDown }: SongResults,
  { showEnergy }: { showEnergy: boolean },
): string {
  const ready = songs.filter((song) => !needsInfo(song)).length;
  const summary = [`${songs.length} songs. ${ready} have both BPM and key.`];
  if (songDataDown) {
    summary.push("ReccoBeats didn't answer, so some BPMs and keys are missing. Try again soon.");
  }
  if (leftOut > 0) summary.push(`The playlist is too long, so ${leftOut} songs were left out.`);

  const list = songs.map((song, i) => {
    const facts = [
      song.bpm === null ? "BPM ?" : `${song.bpm} BPM`,
      song.key ?? "key ?",
      ...(showEnergy ? [`energy ${song.energy}`] : []),
      ...(needsInfo(song) ? ["NEEDS INFO"] : []),
    ];
    return `${i + 1}. ${song.title} - ${song.artists.join(", ")}\n   ${facts.join(" | ")}`;
  });
  return `${[...summary, "", ...list].join("\n")}\n`;
}
