import type { Song } from "@/shared/song";
import { Cover } from "./Cover";
import type { Rating } from "./Guide";

/** 212000 becomes "3:32". */
const length = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor((ms % 60_000) / 1000)).padStart(2, "0")}`;

type Props = {
  songs: Song[];
  /** The current transition: this song and the one after it are playing. */
  spot: number;
  tints: string[];
  /** How practice went, by transition. Transition 0 mixes into the second song. */
  ratings: Partial<Record<number, Rating>>;
  onPick: (song: number) => void;
};

const row =
  "grid px-2.5 grid-cols-[3.25rem_minmax(0,1fr)_3rem_5.5rem] md:px-4 md:grid-cols-[2.25rem_2.25rem_minmax(0,5fr)_minmax(0,3fr)_3.5rem_6rem_4.5rem_7.5rem_4.5rem]";

const cell = "flex min-w-0 items-center px-2";

/** Rough stands out, because it's the one that needs more practice. */
const Mark = ({ rating }: { rating: Rating }) => (
  <span className={`max-md:mr-1.5 ${rating === "rough" ? "rounded-sm bg-ink px-1 font-bold text-black" : "text-ink-soft"}`}>
    {rating === "rough" ? "Rough" : "Clean"}
  </span>
);

export function SongList({ songs, spot, tints, ratings, onPick }: Props) {
  return (
    <section aria-label="Playlist">
      <div
        className={`${row} h-8 bg-black text-xs text-ink-dim md:sticky md:top-0 md:z-10`}
        aria-hidden="true"
      >
        <span className={`${cell} col-start-2 md:col-start-3`}>Song</span>
        <span className={`${cell} max-md:hidden`}>Artist</span>
        <span className={cell}>BPM</span>
        <span className={cell}>Key</span>
        <span className={`${cell} max-md:hidden`}>Length</span>
        <span className={`${cell} max-md:hidden`}>Energy</span>
        <span className={`${cell} max-md:hidden`}>Mix in</span>
      </div>
      <ol className="pb-1">
        {songs.map((song, i) => {
          const rating = ratings[i - 1];
          const tint = i === spot || i === spot + 1 ? tints[i] : undefined;
          return (
            <li
              key={song.id}
              data-spot={i}
              aria-current={i === spot ? "true" : undefined}
              className={`${row} relative h-13 transition-colors duration-150 hover:bg-key text-[15px] md:h-9 md:text-[15px]`}
              style={tint ? { backgroundColor: `color-mix(in oklab, ${tint} 28%, #000)` } : undefined}
            >
              <span
                className="grid place-items-center font-mono text-xs text-ink-dim max-md:hidden"
                style={{ color: tint }}
              >
                {i + 1}
              </span>
              <span className="grid place-items-center">
                <span className="size-10 md:size-7">
                  <Cover song={song} />
                </span>
              </span>
              <span className={`${cell} max-md:flex-col max-md:items-start max-md:justify-center`}>
                {/* The button's click area covers the whole row. */}
                <button
                  type="button"
                  onClick={() => onPick(i)}
                  className="max-w-full cursor-pointer truncate text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ink"
                  style={{ color: tint }}
                >
                  {song.title}
                </button>
                <span className="max-w-full truncate text-[13px] text-ink-dim md:hidden">
                  {rating && <Mark rating={rating} />}
                  {song.artists.join(", ")}
                </span>
              </span>
              <span className={`${cell} text-ink-soft max-md:hidden`}>
                <span className="truncate">{song.artists.join(", ")}</span>
              </span>
              <span className={`${cell} pt-0.5 font-mono text-[13px]`}>
                {song.bpm === null ? "?" : Math.round(song.bpm)}
                <span className="sr-only"> BPM</span>
              </span>
              <span className={`${cell} pt-0.5 font-mono text-[13px] whitespace-nowrap`}>{song.key ?? "?"}</span>
              <span className={`${cell} pt-0.5 font-mono text-[13px] text-ink-soft max-md:hidden`}>
                {song.durationMs ? length(song.durationMs) : <span title="Length unknown">–</span>}
              </span>
              <span className={`${cell} max-md:hidden`} aria-hidden="true">
                {Array.from({ length: 10 }, (_, light) => (
                  <span
                    key={light}
                    className="mr-0.5 h-2 flex-1 bg-[#333]"
                    style={light < Math.round(song.energy) ? { backgroundColor: tint ?? "#a8a8a8" } : undefined}
                  />
                ))}
              </span>
              <span className={`${cell} text-[13px] max-md:hidden`}>{rating && <Mark rating={rating} />}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
