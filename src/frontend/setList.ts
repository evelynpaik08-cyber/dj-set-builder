import { pairId, type Tip } from "@/brain/tips";
import type { Song } from "@/shared/song";

const byline = ({ title, artists }: Song) => [title, artists.join(", ")].filter(Boolean).join(" - ");

/** The set as plain text: every song in order, with the mix that leads into it. */
export function setListText(songs: Song[], tips: Record<string, Tip>): string {
  return songs
    .flatMap((song, i) => {
      const facts = [song.bpm !== null && `${Math.round(song.bpm)} BPM`, song.key].filter(Boolean).join(", ");
      const line = `${i + 1}. ${byline(song)}${facts && ` (${facts})`}`;
      const mix = i > 0 && tips[pairId(songs[i - 1], song)]?.name;
      return mix ? [`   Mix: ${mix}`, line] : [line];
    })
    .join("\n");
}

export type Skipped = {
  title: string;
  /** The song right before it in the set. Null for the first song. */
  after: string | null;
};

/** Links to paste into a Spotify playlist, and the songs that Spotify doesn't have. */
export function spotifyLinks(songs: Song[]): { links: string[]; skipped: Skipped[] } {
  return {
    links: songs.flatMap((song) => song.link ?? []),
    // Placed by song and not by number, because the numbers shift with every skipped song.
    skipped: songs.flatMap((song, i) => (song.link ? [] : [{ title: song.title, after: songs[i - 1]?.title ?? null }])),
  };
}
