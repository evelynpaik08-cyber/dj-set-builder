import { useEffect, useRef, useState } from "react";
import { needsInfo, type Song } from "@/shared/song";
import { Cover } from "./Cover";
import { searchSongs, typedSong } from "./songData";
import { SpotifyMark } from "./Spotify";

type Props = {
  /** The ids of the songs already in the list. */
  inList: string[];
  onAdd: (song: Song) => void;
  /** Goes to loading a playlist instead. Missing when there already is one. */
  onUsePlaylist: (() => void) | undefined;
  onClose: () => void;
};

/** The best matches come first, and a short list keeps the playlist in view. */
const MOST_RESULTS = 5;

const field = "h-11 min-w-0 rounded bg-black px-3 text-base text-ink placeholder:text-[#a6a6a6] md:h-9 md:text-[15px]";
const mainButton =
  "h-11 shrink-0 cursor-pointer rounded bg-ink px-5 font-bold text-black transition-[background-color,scale] duration-150 hover:bg-ink-soft active:scale-97 aria-disabled:cursor-default aria-disabled:bg-key aria-disabled:text-ink-soft md:h-9";
const link =
  "cursor-pointer py-2.5 text-ink underline decoration-white/40 underline-offset-4 transition-colors duration-150 hover:decoration-ink md:py-1.5";

/** Opens above the list: search for a song, or type in one that Spotify doesn't have. */
export function AddSong({ inList, onAdd, onUsePlaylist, onClose }: Props) {
  const [words, setWords] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<Song[]>();
  const [problem, setProblem] = useState<string>();
  /** The song being typed in, when search doesn't have it. */
  const [typed, setTyped] = useState<{ title: string; artist: string }>();
  const first = useRef<HTMLInputElement>(null);
  const typing = Boolean(typed);

  useEffect(() => first.current?.focus({ preventScroll: true }), [typing]);

  const search = async () => {
    if (searching) return;
    if (!words.trim()) return first.current?.focus();
    setProblem(undefined);
    setSearching(true);
    try {
      const { songs, songDataDown } = await searchSongs(words);
      setResults(songs.slice(0, MOST_RESULTS));
      if (songDataDown) setProblem("Segwave couldn't look up BPMs and keys just now. You can add songs and fill those in yourself.");
      else if (songs.length === 0) setProblem("Spotify has nothing by that name. Check the spelling, or type the song in yourself.");
    } catch (error) {
      setProblem((error as Error).message);
    }
    setSearching(false);
  };

  return (
    <section
      aria-label="Add a song"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
      className="bg-key px-4 pt-3 pb-2 text-[15px] md:pl-31"
    >
      {typed ? (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (!typed.title.trim()) return first.current?.focus();
            onAdd(typedSong(typed.title, typed.artist));
            onClose();
          }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              ref={first}
              value={typed.title}
              onChange={(event) => setTyped({ ...typed, title: event.target.value })}
              autoComplete="off"
              placeholder="Song name"
              aria-label="Song name"
              className={`${field} flex-1 max-md:basis-full md:max-w-xs`}
            />
            <input
              value={typed.artist}
              onChange={(event) => setTyped({ ...typed, artist: event.target.value })}
              autoComplete="off"
              placeholder="Artist"
              aria-label="Artist"
              className={`${field} flex-1 md:max-w-xs`}
            />
            <button type="submit" className={mainButton}>
              Add
            </button>
          </div>
          <p className="flex flex-wrap items-center gap-x-4 text-ink-soft">
            You&apos;ll add its BPM and key next.
            <button type="button" onClick={() => setTyped(undefined)} className={link}>
              Back to search
            </button>
          </p>
        </form>
      ) : (
        <>
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              search();
            }}
            className="flex items-center gap-1.5"
          >
            <input
              ref={first}
              type="search"
              enterKeyHint="search"
              value={words}
              onChange={(event) => setWords(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              placeholder="Song name and artist"
              aria-label="Song name and artist"
              className={`${field} flex-1 md:max-w-lg`}
            />
            <button type="submit" aria-disabled={searching} className={mainButton}>
              {searching ? "Searching" : "Search"}
            </button>
          </form>
          {problem && (
            <p role="alert" className="mt-2 text-pretty">
              {problem}
            </p>
          )}
          {results && results.length > 0 && (
            <ul aria-label="Search results" className="mt-2 md:max-w-3xl">
              {results.map((song) => {
                const added = inList.includes(song.id);
                return (
                  <li key={song.id} className="flex h-13 items-center gap-3 md:h-9">
                    <span className="size-10 shrink-0 md:size-7">
                      <Cover song={song} />
                    </span>
                    <span className="min-w-0 flex-1 md:flex md:gap-3">
                      <span title={song.title} className="block truncate">{song.title}</span>
                      <span className="block truncate text-ink-soft max-md:text-[13px]">{song.artists.join(", ")}</span>
                    </span>
                    <span className="shrink-0 text-right font-mono text-[13px] whitespace-nowrap max-md:leading-4.5">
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
                      aria-disabled={added}
                      aria-label={added ? `${song.title} is in your list` : `Add ${song.title}`}
                      onClick={() => !added && onAdd(song)}
                      className="h-10 w-17 shrink-0 cursor-pointer rounded bg-key-high text-ink transition-colors duration-150 hover:bg-[#444] aria-disabled:cursor-default aria-disabled:bg-transparent aria-disabled:text-ink-soft md:h-7.5"
                    >
                      {added ? "Added" : "Add"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-0.5 flex flex-wrap items-center gap-x-4 text-ink-soft">
            {results && results.length > 0 && (
              <span className="flex items-center gap-2 max-md:py-1">
                <SpotifyMark color="#fff" />
                Songs from Spotify
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setProblem(undefined);
                setTyped({ title: words, artist: "" });
              }}
              className={link}
            >
              Not on Spotify? Type it in
            </button>
            {onUsePlaylist && (
              <button type="button" onClick={onUsePlaylist} className={link}>
                Use a Spotify playlist instead
              </button>
            )}
          </p>
        </>
      )}
    </section>
  );
}
