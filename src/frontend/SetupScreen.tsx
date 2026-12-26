import { useEffect, useRef, useState } from "react";
import { setMinutes } from "@/brain/order";
import type { Shape } from "@/brain/shapes";
import { needsInfo, type Song } from "@/shared/song";
import { AddSong } from "./AddSong";
import { Cover } from "./Cover";
import { EmptyBeats, EmptyDeck } from "./EmptyDecks";
import { ShapeMeter } from "./EnergyMeter";
import { CheckIcon, EditIcon, PlusIcon } from "./icons";
import { SongEditor, type SongDetails } from "./SongEditor";
import { SpotifyLink } from "./Spotify";
import { BottomBar, HeaderButton, Middle, Stage } from "./Stage";
import { songLength } from "./songLength";

/** What the person wants from their set. */
export type Wishes = { mustPlays: string[]; minutes: number; shape: Shape };

const SHAPE_NAMES: Record<Shape, string> = {
  "slow-build": "Slow build",
  waves: "Waves",
  "high-energy": "High energy",
};

const STEP = 15;
const LONGEST = 180;

type Props = {
  /** The playlist's page on Spotify, if it has one. */
  address?: string;
  /** What to call it when it has no page. */
  name?: string;
  /** True when the songs were picked one by one. */
  byHand?: boolean;
  songs: Song[];
  /** Something people should know about the playlist, such as songs that were left out. */
  notice?: string;
  wishes: Wishes;
  onChange: (wishes: Wishes) => void;
  onAdd: (song: Song) => void;
  onRemove: (id: string) => void;
  onEdit: (id: string, details: SongDetails) => void;
  onMake: () => void;
  onChangePlaylist: () => void;
  /** Missing when there is no set yet. */
  onBackToSet: (() => void) | undefined;
};

const row =
  "grid pr-1 grid-cols-[3rem_3rem_minmax(0,1fr)_5.25rem_2.5rem] md:px-4 md:grid-cols-[4rem_2.25rem_minmax(0,5fr)_minmax(0,3fr)_3.5rem_6rem_4.5rem_4.5rem_2rem]";
const cell = "flex min-w-0 items-center px-2";
const stepper = "key grid h-11 w-12 place-items-center text-xl leading-none md:h-9";

/** About how many songs fit in the time. */
function songCount(usable: Song[], minutes: number, mustPlays: number): number {
  if (usable.length === 0) return 0;
  const fits = Math.round((minutes * usable.length) / setMinutes(usable));
  return Math.min(usable.length, Math.max(fits, mustPlays, 2));
}

/** Between loading a playlist and seeing the set: must-plays, length and energy shape. */
export function SetupScreen({ address, name, byHand, songs, notice, wishes, onChange, onAdd, onRemove, onEdit, onMake, onChangePlaylist, onBackToSet }: Props) {
  const { mustPlays, minutes, shape } = wishes;
  const heading = useRef<HTMLHeadingElement>(null);
  const [startsEmpty] = useState(songs.length === 0);

  // The screen just changed, so keyboards and screen readers start from its heading.
  useEffect(() => {
    window.scrollTo({ top: 0 });
    // With an empty list, the search field already has the focus.
    if (!startsEmpty) heading.current?.focus({ preventScroll: true });
  }, [startsEmpty]);

  /** The songs a set can use: ones with a BPM and key, and every must-play. */
  const usable = songs.filter((song) => !needsInfo(song) || mustPlays.includes(song.id));
  const count = songCount(usable, minutes, mustPlays.length);
  const tooFew = usable.length < 2;

  return (
    <div className="pb-24 md:flex md:h-dvh md:flex-col md:pb-0">
      <Stage
        compact
        header={
          <>
            {address ? <SpotifyLink href={address} short>Open Spotify</SpotifyLink> : <p className="truncate max-md:hidden">{name}</p>}
            <HeaderButton onClick={onChangePlaylist}>
              {byHand ? "Load playlist" : <>Change<span className="max-md:sr-only"> playlist</span></>}
            </HeaderButton>
            {onBackToSet && (
              <HeaderButton onClick={onBackToSet}>
                Back<span className="max-md:sr-only"> to set</span>
              </HeaderButton>
            )}
          </>
        }
        now={<EmptyDeck tag="Now" />}
        next={<EmptyDeck tag="Next" />}
      >
        <Middle labelledBy="setup">
          <h2 id="setup" ref={heading} tabIndex={-1} className="text-[26px] leading-8 font-bold tracking-tight outline-none md:text-3xl md:leading-11">
            Set it up
          </h2>
          <div className="max-md:hidden">
            <EmptyBeats />
          </div>
          <p className="mt-1.5 text-pretty text-ink-soft md:mt-5">
            Pick your must-plays. Segwave fills in the rest.
          </p>
          <div className="mt-4 grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-y-3 text-[15px]">
            <p id="set-length" className="text-ink-dim">
              Length
            </p>
            <div role="group" aria-labelledby="set-length" className="flex items-center gap-0.5">
              <button
                type="button"
                aria-label="Shorter"
                disabled={minutes <= STEP}
                onClick={() => onChange({ ...wishes, minutes: minutes - STEP })}
                className={`${stepper} rounded-l`}
              >
                −
              </button>
              <p aria-live="polite" className="grid h-11 w-24 place-items-center bg-key font-mono md:h-9">
                {minutes} min
              </p>
              <button
                type="button"
                aria-label="Longer"
                disabled={minutes >= LONGEST}
                onClick={() => onChange({ ...wishes, minutes: minutes + STEP })}
                className={`${stepper} rounded-r`}
              >
                +
              </button>
              <p className="ml-3 min-w-0 text-[13px] text-ink-dim">
                {count === 0 ? "" : count === usable.length ? `all ${count} songs` : `about ${count} songs`}
              </p>
            </div>
            <p id="set-energy" className="text-ink-dim">
              Energy
            </p>
            <div role="group" aria-labelledby="set-energy" className="flex gap-0.5">
              {(Object.keys(SHAPE_NAMES) as Shape[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={option === shape}
                  onClick={() => onChange({ ...wishes, shape: option })}
                  className="key h-11 px-3 whitespace-nowrap first:rounded-l last:rounded-r focus-visible:z-10 aria-pressed:bg-ink aria-pressed:font-bold aria-pressed:text-black max-[22.5rem]:px-2 max-[22.5rem]:text-[13px] md:h-9 md:px-5"
                >
                  {SHAPE_NAMES[option]}
                </button>
              ))}
            </div>
          </div>
          {(notice || tooFew) && (
            <p role="status" className="mt-3 text-[13px] leading-snug text-pretty text-ink">
              {tooFew ? songs.length < 2 ? "Add at least two songs to make a set." : "A set needs at least two songs with a BPM and key. Use a song's pencil to add them." : notice}
            </p>
          )}
        </Middle>
      </Stage>

      <BottomBar>
        <ShapeMeter shape={shape} count={Math.max(2, count)} />
        <button
          type="button"
          disabled={tooFew}
          onClick={onMake}
          className="w-32 cursor-pointer rounded bg-ink text-[17px] font-bold text-black transition-[background-color,scale] duration-150 hover:bg-ink-soft active:scale-97 disabled:scale-100 disabled:cursor-default disabled:bg-panel disabled:text-[#5c5c5c] md:w-46"
        >
          Make set
        </button>
      </BottomBar>

      <div className="relative max-md:mt-3 md:min-h-20 md:flex-1 md:overflow-y-auto">
        <PickList
          songs={songs}
          picked={mustPlays}
          onPick={(id) =>
            onChange({ ...wishes, mustPlays: mustPlays.includes(id) ? mustPlays.filter((other) => other !== id) : [...mustPlays, id] })
          }
          onAdd={onAdd}
          onUsePlaylist={byHand ? onChangePlaylist : undefined}
          onRemove={onRemove}
          onEdit={onEdit}
        />
      </div>
    </div>
  );
}

type PickListProps = {
  songs: Song[];
  picked: string[];
  onPick: (id: string) => void;
  onAdd: (song: Song) => void;
  /** Missing when the songs already come from a playlist. */
  onUsePlaylist: (() => void) | undefined;
  onRemove: (id: string) => void;
  onEdit: (id: string, details: SongDetails) => void;
};

/** The whole playlist, with a tick box for each must-play. */
function PickList({ songs, picked, onPick, onAdd, onUsePlaylist, onRemove, onEdit }: PickListProps) {
  const [editing, setEditing] = useState<string>();
  // With no songs yet, adding one is the only thing to do.
  const [adding, setAdding] = useState(songs.length === 0);
  const addButton = useRef<HTMLButtonElement>(null);
  const pencils = useRef<Record<string, HTMLButtonElement | null>>({});
  const close = (id: string) => {
    setEditing(undefined);
    pencils.current[id]?.focus();
  };

  return (
    <section aria-label="Your playlist">
      <div className="bg-black md:sticky md:top-0 md:z-30">
      {/* On wide screens this shares a line with the column names, to leave room for songs. */}
      <div className="flex px-4 pb-2 text-[13px] md:absolute md:inset-y-0.5 md:left-43 md:p-0">
        <button
          ref={addButton}
          type="button"
          aria-expanded={adding}
          onClick={() => setAdding(!adding)}
          className="key flex items-center gap-2 rounded px-3 max-md:h-11 max-md:text-[15px] md:px-2.5"
        >
          {!adding && <PlusIcon />}
          {adding ? "Done adding" : "Add song"}
        </button>
      </div>
      <div className={`${row} h-8 text-xs text-ink-dim`} aria-hidden="true">
        <span className="grid place-items-center whitespace-nowrap">
          <span className="max-md:hidden">Must play</span>
          <span className="md:hidden">Must</span>
        </span>
        <span className={`${cell} col-start-3`}>Song</span>
        <span className={`${cell} max-md:hidden`}>Artist</span>
        <span className={cell}>
          BPM<span className="md:hidden">, key</span>
        </span>
        <span className={`${cell} max-md:hidden`}>Key</span>
        <span className={`${cell} max-md:hidden`}>Length</span>
        <span className={`${cell} max-md:hidden`}>Energy</span>
      </div>
      </div>
      {adding && (
        <AddSong
          onUsePlaylist={onUsePlaylist}
          inList={songs.map((song) => song.id)}
          onAdd={(song) => {
            onAdd(song);
            // It will be in the set, so this is the moment to fill in what's missing.
            if (needsInfo(song)) setEditing(song.id);
          }}
          onClose={() => {
            setAdding(false);
            addButton.current?.focus();
          }}
        />
      )}
      <ul className="pb-1">
        {songs.map((song) => {
          const ticked = picked.includes(song.id);
          const open = editing === song.id;
          return (
            <li key={song.id} data-song={song.id} className={`scroll-mt-8 transition-colors duration-150 max-md:scroll-mb-24 ${ticked || open ? "bg-key" : "hover:bg-panel"}`}>
              <div className={`${row} relative h-13 text-[15px] md:h-8`}>
                <span className="grid place-items-center">
                  {/* The label's click area covers the whole row, except the pencil. */}
                  <input
                    id={`must-${song.id}`}
                    type="checkbox"
                    checked={ticked}
                    onChange={() => {
                      onPick(song.id);
                      // A must-play is always used, so this is the moment to fill in what's missing.
                      if (!ticked && needsInfo(song)) setEditing(song.id);
                    }}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`grid size-5 place-items-center rounded-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink md:size-4.5 ${ticked ? "bg-ink text-black" : "border border-[#767676]"}`}
                  >
                    {ticked && <CheckIcon />}
                  </span>
                </span>
                <span className="grid place-items-center">
                  <span className="size-10 md:size-6.5">
                    <Cover song={song} />
                  </span>
                </span>
                <span className={`${cell} max-md:flex-col max-md:items-start max-md:justify-center md:gap-3`}>
                  <label htmlFor={`must-${song.id}`} title={song.title} className={`max-w-full cursor-pointer truncate after:absolute after:inset-0 ${ticked ? "font-bold" : ""}`}>
                    {song.title}
                  </label>
                  <span className="max-w-full truncate text-[13px] text-ink-dim md:shrink-0">
                    {needsInfo(song) && <span className="text-ink max-md:mr-1.5">Needs info</span>}
                    <span className="md:hidden">{song.artists.join(", ")}</span>
                  </span>
                </span>
                <span className={`${cell} text-ink-soft max-md:hidden`}>
                  <span className="truncate">{song.artists.join(", ")}</span>
                </span>
                <span className="flex flex-col justify-center font-mono text-[13px] whitespace-nowrap md:contents">
                  <span className={`${cell} md:pt-0.5`}>
                    {song.bpm === null ? "?" : Math.round(song.bpm)}
                    <span className="sr-only"> BPM</span>
                  </span>
                  <span className={`${cell} max-md:text-ink-soft md:pt-0.5`}>{song.key ?? "?"}</span>
                </span>
                <span className={`${cell} pt-0.5 font-mono text-[13px] text-ink-soft max-md:hidden`}>{songLength(song)}</span>
                <span className={`${cell} pt-0.5 font-mono text-[13px] text-ink-soft max-md:hidden`}>{Math.round(song.energy)}</span>
                <button
                  ref={(button) => {
                    pencils.current[song.id] = button;
                  }}
                  type="button"
                  onClick={() => setEditing(open ? undefined : song.id)}
                  aria-expanded={open}
                  aria-label={`Edit ${song.title}`}
                  title="Edit BPM, key, energy and parts"
                  className={`relative z-10 grid cursor-pointer place-items-center transition-colors duration-150 hover:text-ink focus-visible:-outline-offset-2 ${open ? "text-ink" : "text-[#767676]"}`}
                >
                  <EditIcon />
                </button>
              </div>
              {open && (
                <SongEditor
                  song={song}
                  onCancel={() => close(song.id)}
                  onRemove={() => {
                    setEditing(undefined);
                    onRemove(song.id);
                    addButton.current?.focus();
                  }}
                  onSave={(details) => {
                    onEdit(song.id, details);
                    close(song.id);
                  }}
                />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
