import { needsInfo, type Song } from "@/shared/song";
import { Cover } from "./Cover";

type Props = {
  label: string;
  songs: Song[];
  /** What the button beside each song says, such as "Add". */
  action: string;
  /** What it says once a song is taken, such as "Added". */
  done?: string;
  isDone?: (song: Song) => boolean;
  onChoose: (song: Song) => void;
};

/** A short list of songs, each with a button to take it. */
export function SongChoices({ label, songs, action, done = "", isDone = () => false, onChoose }: Props) {
  return (
    <ul aria-label={label} className="mt-2 md:max-w-3xl">
      {songs.map((song) => {
        const taken = isDone(song);
        return (
          <li key={song.id} className="flex h-13 items-center gap-3 md:h-9">
            <span className="size-10 shrink-0 md:size-7">
              <Cover song={song} />
            </span>
            <span className="min-w-0 flex-1 text-ink md:flex md:gap-3">
              <span title={song.title} className="block truncate">{song.title}</span>
              <span className="block truncate text-ink-soft max-md:text-[13px]">{song.artists.join(", ")}</span>
            </span>
            <span className="shrink-0 text-right font-mono text-[13px] whitespace-nowrap text-ink max-md:leading-4.5">
              {needsInfo(song) ? (
                <span className="font-sans">Needs info</span>
              ) : (
                <>
                  {Math.round(song.bpm!)}
                  <span className="sr-only"> BPM</span>
                  <span className="text-ink-soft max-md:block md:ml-4 md:inline-block md:w-18 md:text-left">{song.key}</span>
                </>
              )}
            </span>
            <button
              type="button"
              aria-disabled={taken}
              aria-label={taken ? `${song.title}: ${done}` : `${action} ${song.title}`}
              onClick={() => !taken && onChoose(song)}
              className="h-10 w-17 shrink-0 cursor-pointer rounded bg-key-high text-ink transition-colors duration-150 hover:bg-[#444] aria-disabled:cursor-default aria-disabled:bg-transparent aria-disabled:text-ink-soft md:h-7.5"
            >
              {taken ? done : action}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
