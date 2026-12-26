import type { Song } from "@/shared/song";
import { Cover } from "./Cover";

type Props = {
  songs: Song[];
  /** The current transition: this song and the one after it are playing. */
  spot: number;
  tints: string[];
};

const row =
  "grid grid-cols-[3.25rem_minmax(0,1fr)_3.25rem_5.25rem] md:grid-cols-[2.75rem_minmax(0,5fr)_minmax(0,3fr)_4.5rem_6.5rem_8rem]";

/** Cells reach the full height of their row, so the lines between columns join up. */
const cell = "flex min-w-0 items-center border-l border-line px-2 md:px-3";

export function SongList({ songs, spot, tints }: Props) {
  return (
    <section aria-label="Playlist">
      <div
        className={`${row} h-8 border-b border-black bg-[#2b2b2b] text-sm text-ink-soft md:sticky md:top-0 md:z-10`}
        aria-hidden="true"
      >
        <span className={`${cell} col-start-2`}>Song</span>
        <span className={`${cell} max-md:hidden`}>Artist</span>
        <span className={cell}>BPM</span>
        <span className={cell}>Key</span>
        <span className={`${cell} max-md:hidden`}>Energy</span>
      </div>
      <ol>
        {songs.map((song, i) => {
          const tint = i === spot || i === spot + 1 ? tints[i] : undefined;
          return (
            <li
              key={song.id}
              data-spot={i}
              aria-current={i === spot ? "true" : undefined}
              className={`${row} h-14 scroll-mt-8 text-base even:bg-row md:h-9 md:text-[15px]`}
              style={tint ? { backgroundColor: `color-mix(in oklab, ${tint} 30%, #000)` } : undefined}
            >
              <span className="grid place-items-center">
                <span className="size-11 md:size-7">
                  <Cover song={song} />
                </span>
              </span>
              <span className={`${cell} max-md:flex-col max-md:items-start max-md:justify-center`}>
                <span className="max-w-full truncate" style={{ color: tint }}>
                  {song.title}
                </span>
                <span className="max-w-full truncate text-[13px] text-ink-dim md:hidden">{song.artists.join(", ")}</span>
              </span>
              <span className={`${cell} text-ink-soft max-md:hidden`}>
                <span className="truncate">{song.artists.join(", ")}</span>
              </span>
              <span className={cell}>
                {song.bpm === null ? "?" : Math.round(song.bpm)}
                <span className="sr-only"> BPM</span>
              </span>
              <span className={`${cell} whitespace-nowrap`}>{song.key ?? "?"}</span>
              <span className={`${cell} max-md:hidden`} aria-hidden="true">
                <span className="h-1 flex-1 bg-[#303030]">
                  <span className="block h-full" style={{ width: `${song.energy * 10}%`, backgroundColor: tint ?? "#b0b0b0" }} />
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
