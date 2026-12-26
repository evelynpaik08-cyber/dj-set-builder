import { DEFAULT_ENERGY, type Song } from "@/shared/song";

export type Loaded = { songs: Song[]; leftOut: number; songDataDown: boolean };

/** Asks the backend for songs. When it can't, the error says why in plain words. */
async function ask(address: string): Promise<Loaded> {
  const response = await fetch(address).catch(() => {
    throw new Error("Segwave couldn't connect. Check your internet, then try again.");
  });
  const answer = await response.json().catch(() => null);
  if (response.ok && answer) return answer;
  throw new Error(answer?.error?.message ?? "Something went wrong on Segwave's side. Try again in a minute.");
}

export const loadPlaylist = (link: string) => ask(`/api/playlist?link=${encodeURIComponent(link)}`);
export const searchSongs = (words: string) => ask(`/api/search?q=${encodeURIComponent(words)}`);

/** A song someone typed in, such as an edit or an unreleased remix. Its BPM and key come next. */
export function typedSong(title: string, artist: string): Song {
  return {
    id: `typed-${crypto.randomUUID()}`,
    title: title.trim(),
    artists: artist.trim() ? [artist.trim()] : [],
    durationMs: null,
    bpm: null,
    key: null,
    energy: DEFAULT_ENERGY,
    intensity: null,
    sound: null,
    link: null,
    coverUrl: null,
    parts: [],
  };
}
