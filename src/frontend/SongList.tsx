import type { Song } from "@/shared/song";
import { Cover } from "./Cover";

/** 212000 becomes "3:32". */
const length = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor((ms % 60_000) / 1000)).padStart(2, "0")}`;

type Props = {
  songs: Song[];
  /** The current transition: this song and the one after it are playing. */
  spot: number;
  tints: string[];
};

const row =
  "grid grid-cols-[3.25rem_minmax(0,1fr)_3rem_5.5rem] md:grid-cols-[2.25rem_2.25rem_minmax(0,5fr)_minmax(0,3fr)_3.5rem_6rem_4.5rem_7.5rem]";

/** Cells reach the full height of their row, so the lines between columns join up. */
const cell = "flex min-w-0 items-center border-l border-line px-2";

export function SongList({ songs, spot, tints }: Props) {
  return (
    <section aria-label="Playlist">
      <div
        className={`${row} raised h-[26px] border-b border-black text-xs font-bold text-ink-soft md:sticky md:top-0 md:z-10`}
        aria-hidden="true"
      >
        <span className={`${cell} col-start-2 md:col-start-3`}>Song</span>
        <span className={`${cell} max-md:hidden`}>Artist</span>
        <span className={cell}>BPM</span>
        <span className={cell}>Key</span>
        <span className={`${cell} max-md:hidden`}>Length</span>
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
              className={`${row} h-13 text-[15px] even:bg-row md:h-[30px] md:text-sm`}
              style={tint ? { backgroundColor: `color-mix(in oklab, ${tint} 34%, #000)` } : undefined}
            >
              <span
                className="grid place-items-center font-mono text-xs text-ink-dim max-md:hidden"
                style={tint ? { backgroundColor: tint, color: "#000" } : undefined}
              >
                {i + 1}
              </span>
              <span className="grid place-items-center">
                <span className="size-10 md:size-6">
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
              <span className={`${cell} font-mono text-[13px]`}>
                {song.bpm === null ? "?" : Math.round(song.bpm)}
                <span className="sr-only"> BPM</span>
              </span>
              <span className={`${cell} font-mono text-[13px] whitespace-nowrap`}>{song.key ?? "?"}</span>
              <span className={`${cell} font-mono text-[13px] text-ink-soft max-md:hidden`}>
                {song.durationMs ? length(song.durationMs) : "?"}
              </span>
              <span className={`${cell} max-md:hidden`} aria-hidden="true">
                <span className="lights h-2 flex-1 bg-[#2b2b2b]">
                  <span className="block h-full" style={{ width: `${Math.round(song.energy) * 10}%`, backgroundColor: tint ?? "#b0b0b0" }} />
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
