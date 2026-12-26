import type { Song } from "@/shared/song";

const BARS = 9;

/** Bar heights that look random but always come out the same for one song. */
function barsFor(id: string): number[] {
  let mixed = 7;
  for (const letter of id) mixed = (mixed * 31 + letter.charCodeAt(0)) >>> 0;
  return Array.from({ length: BARS }, () => {
    mixed = (Math.imul(mixed, 1664525) + 1013904223) >>> 0;
    return 14 + (mixed / 2 ** 32) * 50;
  });
}

/** Always square, still and uncovered, because Spotify's design rules ask for that. */
export function Cover({ song }: { song: Song }) {
  if (song.coverUrl) {
    return (
      // Covers are already small, so Next.js doesn't need to resize them.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={song.coverUrl} alt="" className="size-full object-contain" />
    );
  }
  return (
    <svg viewBox="0 0 100 100" className="size-full bg-panel-high text-ink-soft" aria-hidden="true">
      {barsFor(song.id).map((height, i) => (
        <rect key={i} x={16.5 + i * 8} y={50 - height / 2} width="3" height={height} rx="1.5" fill="currentColor" />
      ))}
    </svg>
  );
}
