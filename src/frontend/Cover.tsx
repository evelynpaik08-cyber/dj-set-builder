import { useState } from "react";
import type { Song } from "@/shared/song";

/** Always square, still and uncovered, because Spotify's design rules ask for that. */
export function Cover({ song }: { song: Song }) {
  /** An address that didn't load, so the plain drawing takes its place. */
  const [broken, setBroken] = useState<string>();
  if (song.coverUrl && song.coverUrl !== broken) {
    return (
      // Covers are already small, so Next.js doesn't need to resize them.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={song.coverUrl} onError={() => setBroken(song.coverUrl ?? undefined)} alt="" className="size-full rounded object-contain" />
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="size-full rounded bg-key-high text-ink-dim" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="20" cy="20" r="11" />
      <circle cx="20" cy="20" r="3" />
    </svg>
  );
}
