import type { Song } from "@/shared/song";
import { Cover } from "./Cover";

type Props = {
  songs: Song[];
  /** The current transition: this song and the one after it are playing. */
  spot: number;
  tints: string[];
};

const row =
  "grid grid-cols-[2.5rem_minmax(0,1fr)_2.5rem_5rem] items-center gap-x-3 px-4 md:grid-cols-[2rem_minmax(0,5fr)_minmax(0,3fr)_4rem_6rem_6rem] md:gap-x-5 md:px-5 lg:px-6";

export function SongList({ songs, spot, tints }: Props) {
  return (
    <section aria-label="Playlist">
      <div
        className={`${row} h-8 border-b border-line bg-black text-xs text-ink-dim md:sticky md:top-0 md:z-10`}
        aria-hidden="true"
      >
        <span className="col-start-2">Song</span>
        <span className="hidden md:block">Artist</span>
        <span>BPM</span>
        <span>Key</span>
        <span className="hidden md:block">Energy</span>
      </div>
      <ol>
        {songs.map((song, i) => {
          const tint = i === spot || i === spot + 1 ? tints[i] : undefined;
          return (
            <li
              key={song.id}
              data-spot={i}
              aria-current={i === spot ? "true" : undefined}
              className={`${row} h-14 scroll-mt-8 border-b border-line-soft text-[15px] md:h-[42px] md:text-sm`}
              style={tint ? { backgroundColor: `color-mix(in oklab, ${tint} 17%, #000)` } : undefined}
            >
              <span className="size-10 md:size-8">
                <Cover song={song} />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium" style={{ color: tint }}>
                  {song.title}
                </span>
                <span className="block truncate text-[13px] text-ink-dim md:hidden">{song.artists.join(", ")}</span>
              </span>
              <span className="hidden truncate text-ink-dim md:block">{song.artists.join(", ")}</span>
              <span className="pt-0.5 font-mono text-sm text-ink-soft md:text-[13px]">
                {song.bpm === null ? "?" : Math.round(song.bpm)}
                <span className="sr-only"> BPM</span>
              </span>
              <span className="pt-0.5 font-mono text-sm whitespace-nowrap text-ink-soft md:text-[13px]">{song.key ?? "?"}</span>
              <span className="hidden h-0.5 bg-[#2a2a2a] md:block" aria-hidden="true">
                <span className="block h-full" style={{ width: `${song.energy * 10}%`, backgroundColor: tint ?? "#b0b0b0" }} />
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
