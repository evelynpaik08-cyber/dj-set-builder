import { useEffect, useMemo, useState } from "react";
import type { Song } from "@/shared/song";
import { type Hue, huesIn, tintsFor } from "./tint";

/** Covers are shrunk to this many pixels a side. That's plenty to find their colors. */
const SIZE = 48;

async function readCover(url: string): Promise<Hue[]> {
  const image = new Image();
  // Browsers only let a page read another site's picture when that site allows it.
  image.crossOrigin = "anonymous";
  image.src = url;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const paper = canvas.getContext("2d", { willReadFrequently: true });
  if (!paper) return [];
  paper.drawImage(image, 0, 0, SIZE, SIZE);
  return huesIn(paper.getImageData(0, 0, SIZE, SIZE).data);
}

/** One color for each song, from its cover. Covers that can't be read get a plain color. */
export function useTints(songs: Song[]): string[] {
  const [hues, setHues] = useState<Record<string, Hue[]>>({});

  // Sorted into one string, so that moving songs around doesn't read the covers again.
  const covers = [...new Set(songs.flatMap((song) => song.coverUrl ?? []))].sort().join("\n");

  useEffect(() => {
    let current = true;
    const urls = covers.split("\n").filter(Boolean);
    // All at once, so colors settle a single time.
    Promise.all(urls.map(async (url) => [url, await readCover(url).catch(() => [])] as const)).then((read) => {
      if (current) setHues(Object.fromEntries(read));
    });
    return () => {
      current = false;
    };
  }, [covers]);

  return useMemo(() => tintsFor(songs.map((song) => hues[song.coverUrl ?? ""])), [songs, hues]);
}
