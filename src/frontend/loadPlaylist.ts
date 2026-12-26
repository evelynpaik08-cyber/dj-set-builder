import type { Song } from "@/shared/song";

export type Loaded = { songs: Song[]; leftOut: number; songDataDown: boolean };

/** Asks the backend for a playlist's songs. When it can't, the error says why in plain words. */
export async function loadPlaylist(link: string): Promise<Loaded> {
  const response = await fetch(`/api/playlist?link=${encodeURIComponent(link)}`).catch(() => {
    throw new Error("Segwave couldn't connect. Check your internet, then try again.");
  });
  const answer = await response.json().catch(() => null);
  if (response.ok && answer) return answer;
  throw new Error(answer?.error?.message ?? "Something went wrong on Segwave's side. Try again in a minute.");
}
