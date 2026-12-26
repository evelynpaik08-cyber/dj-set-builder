import type { Song } from "@/shared/song";

type Props = {
  songs: Song[];
  /** The current transition: this song and the one after it are playing. */
  spot: number;
};

const columns = "grid grid-cols-[1fr_auto] items-center gap-x-4 px-4 sm:grid-cols-[5fr_4fr_4rem_6rem] sm:px-6";

export function SongList({ songs, spot }: Props) {
  return (
    <section aria-label="Playlist">
      <div className={`${columns} hidden border-b border-groove pb-3 text-sm text-ink-soft sm:grid`} aria-hidden="true">
        <span>Song</span>
        <span>Artist</span>
        <span>BPM</span>
        <span>Key</span>
      </div>
      <ol>
        {songs.map((song, i) => {
          const current = i === spot || i === spot + 1;
          return (
            <li
              key={song.id}
              className={`${columns} min-h-14 border-b border-panel-high py-2.5 transition-colors duration-150 ${current ? "bg-panel" : ""}`}
            >
              <span className={`truncate font-medium ${current ? "text-accent" : ""}`}>{song.title}</span>
              <span className="col-start-1 truncate text-sm text-ink-soft sm:col-start-auto sm:text-base">
                {song.artists.join(", ")}
              </span>
              <span className="col-start-2 row-start-1 text-right tabular-nums sm:col-start-auto sm:row-start-auto sm:text-left">
                {song.bpm === null ? "?" : Math.round(song.bpm)}
                <span className="text-sm text-ink-soft sm:sr-only"> BPM</span>
              </span>
              <span className="col-start-2 row-start-2 text-right text-sm text-ink-soft sm:col-start-auto sm:row-start-auto sm:text-left sm:text-base sm:text-ink">
                {song.key ?? "?"}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
