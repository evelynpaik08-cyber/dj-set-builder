import { useEffect, useRef, useState } from "react";
import { NOTES, type Key, type Song, type SongPart } from "@/shared/song";
import { SpotifyLink } from "./Spotify";

/** What people can correct. */
export type SongDetails = Pick<Song, "bpm" | "key" | "energy" | "parts">;

const KEYS = NOTES.flatMap((note): Key[] => [`${note} minor`, `${note} major`]);

const PARTS: Record<SongPart, string> = {
  "drums-only": "Drums-only section",
  breakdown: "Breakdown",
  "build-up": "Build-up",
  hook: "Short vocal hook",
  "quiet-intro": "Intro without drums",
  "drum-intro": "Drums-only intro",
  "vocal-free-outro": "Outro without vocals",
  "drum-fill": "Drum fill",
  "early-vocal": "Vocal starts before the beat",
  "clean-note": "One note on its own",
};

const SLOWEST = 40;
const FASTEST = 250;

type Props = {
  song: Song;
  onSave: (details: SongDetails) => void;
  onCancel: () => void;
  /** Shows songs that could go in this one's place. Missing where there is no set. */
  onSwap?: () => void;
  /** Takes the song out of the list. Missing where songs can't be removed. */
  onRemove?: () => void;
};

const field = "h-11 rounded bg-black px-2.5 font-mono text-base text-ink md:h-9 md:text-sm";

const link =
  "cursor-pointer py-2 text-ink underline decoration-white/40 underline-offset-4 transition-colors duration-150 hover:decoration-ink";

/** A song's details, opened under its row. Nothing changes until Save. */
export function SongEditor({ song, onSave, onCancel, onSwap, onRemove }: Props) {
  const [bpm, setBpm] = useState(song.bpm === null ? "" : String(Math.round(song.bpm * 10) / 10));
  const [key, setKey] = useState<Key | "">(song.key ?? "");
  const [energy, setEnergy] = useState(Math.round(song.energy));
  const [parts, setParts] = useState(song.parts);
  const [firstBpm] = useState(bpm);
  const form = useRef<HTMLFormElement>(null);
  const bpmField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bpmField.current?.focus({ preventScroll: true });
    // The whole row, so the song's name stays in view above its details.
    form.current?.parentElement?.scrollIntoView({ block: "nearest" });
  }, []);

  const typed = Number(bpm.trim().replace(",", "."));
  // Empty means unknown, which is allowed.
  const wrongBpm = bpm.trim() !== "" && !(typed >= SLOWEST && typed <= FASTEST);

  const save = () => {
    if (wrongBpm) return bpmField.current?.focus();
    onSave({
      // Numbers nobody touched keep their exact value, which can be finer than what's shown.
      bpm: bpm === firstBpm ? song.bpm : bpm.trim() === "" ? null : typed,
      key: key || null,
      energy: energy === Math.round(song.energy) ? song.energy : energy,
      parts,
    });
  };

  return (
    <form
      ref={form}
      aria-label={`Edit ${song.title}`}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel();
      }}
      className="relative px-4 pt-2 pb-4 text-[15px] text-ink-soft md:pt-1 md:pb-3 md:pl-32 md:text-sm"
    >
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <label className="flex flex-col gap-1">
          BPM
          <input
            ref={bpmField}
            value={bpm}
            onChange={(event) => setBpm(event.target.value)}
            inputMode="decimal"
            autoComplete="off"
            aria-invalid={wrongBpm}
            aria-describedby={wrongBpm ? "bpm-problem" : undefined}
            className={`${field} w-20`}
          />
        </label>
        <label className="flex flex-col gap-1">
          Key
          <select value={key} onChange={(event) => setKey(event.target.value as Key | "")} className={`${field} w-34 cursor-pointer`}>
            <option value="">Unknown</option>
            {KEYS.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 max-md:w-full">
          <span>
            Energy <span className="ml-1 font-mono text-ink">{energy}</span>
          </span>
          <input
            type="range"
            min={1}
            max={10}
            value={energy}
            onChange={(event) => setEnergy(Number(event.target.value))}
            className="h-11 w-full cursor-pointer accent-ink md:h-9 md:w-48"
          />
        </label>
      </div>
      {wrongBpm && (
        <p id="bpm-problem" role="alert" className="mt-2 text-ink">
          Type a BPM from {SLOWEST} to {FASTEST}, or leave it empty if you don&apos;t know it.
        </p>
      )}
      <fieldset className="mt-4 md:mt-3">
        <legend>Tick the parts you know this song has. Each one unlocks more mixes under Switch.</legend>
        <div className="mt-1.5 grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-x-4 md:grid-cols-[repeat(auto-fill,minmax(13rem,1fr))]">
          {(Object.keys(PARTS) as SongPart[]).map((part) => (
            <label key={part} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-ink md:min-h-7">
              <input
                type="checkbox"
                checked={parts.includes(part)}
                onChange={() => setParts(parts.includes(part) ? parts.filter((other) => other !== part) : [...parts, part])}
                className="size-4 shrink-0 cursor-pointer accent-ink"
              />
              {PARTS[part]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-2 flex flex-wrap items-center gap-x-6">
        {song.link && (
          <SpotifyLink href={song.link} white>
            Listen on Spotify
          </SpotifyLink>
        )}
        {onSwap && (
          <button type="button" onClick={onSwap} className={link}>
            Swap for another song
          </button>
        )}
        {onRemove && (
          <button type="button" onClick={onRemove} className={link}>
            Remove from list
          </button>
        )}
      </div>
      {/* On wide screens these sit at the end of the first line, so more songs stay in view. */}
      <div className="mt-3 flex gap-1.5 md:absolute md:top-6 md:right-6 md:mt-0">
        <button
          type="submit"
          className="h-11 w-24 cursor-pointer rounded bg-ink font-bold text-black transition-[background-color,scale] duration-150 hover:bg-ink-soft active:scale-97 md:h-9"
        >
          Save
        </button>
        <button type="button" onClick={onCancel} className="h-11 w-24 cursor-pointer rounded text-ink-soft transition-colors duration-150 hover:text-ink md:h-9">
          Cancel
        </button>
      </div>
    </form>
  );
}
