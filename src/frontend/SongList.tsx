import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  type Modifier,
  PointerSensor,
  type UniqueIdentifier,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useRef, useState } from "react";
import { isTooFar } from "@/brain/match";
import type { Song } from "@/shared/song";
import { Cover } from "./Cover";
import type { Rating } from "./Guide";
import { DragIcon, EditIcon, LockIcon, ShuffleIcon, UndoIcon } from "./icons";
import { songLength } from "./songLength";
import { SongEditor, type SongDetails } from "./SongEditor";
import { SwapSong } from "./SwapSong";

type Props = {
  songs: Song[];
  /** The current transition: this song and the one after it are playing. */
  spot: number;
  tints: string[];
  /** How practice went, by transition. Transition 0 mixes into the second song. */
  ratings: (Rating | undefined)[];
  onPick: (song: number) => void;
  /** Moves a song from one place in the set to another. */
  onMove: (from: number, to: number) => void;
  /** The ids of songs that stay put when the rest are reshuffled. */
  locked: string[];
  onLock: (id: string) => void;
  onEdit: (id: string, details: SongDetails) => void;
  /** The best songs to put in one place of the set instead, best first. */
  swapOptions: (place: number) => Song[];
  onSwap: (place: number, song: Song) => void;
  onReshuffle: () => void;
  /** Missing when the order hasn't changed. */
  onUndo: (() => void) | undefined;
};

const row =
  "grid pr-1 grid-cols-[2.5rem_3rem_minmax(0,1fr)_5.25rem_2.25rem_2.25rem] md:px-4 md:grid-cols-[2rem_2.25rem_2.25rem_minmax(0,5fr)_minmax(0,3fr)_3.5rem_6rem_4.5rem_4.5rem_5rem_2rem_2rem]";

const cell = "flex min-w-0 items-center px-2";

/** Rough stands out, because it's the one that needs more practice. */
const Mark = ({ rating }: { rating: Rating }) => (
  <span className={`max-md:mr-1.5 ${rating === "rough" ? "rounded-sm bg-ink px-1 font-bold text-black" : "text-ink-soft"}`}>
    {rating === "rough" ? "Rough" : "Clean"}
  </span>
);

type RowProps = {
  song: Song;
  /** Its place in the set, from 0. */
  place: number;
  playing: "now" | "next" | undefined;
  tint: string;
  rating: Rating | undefined;
  locked: boolean;
  onPick: () => void;
  onLock: () => void;
  editing: boolean;
  /** Opens or closes the details. */
  onOpen: (open: boolean) => void;
  onEdit: (details: SongDetails) => void;
  /** Works out the best songs to put here instead. */
  swapOptions: () => Song[];
  onSwap: (song: Song) => void;
  /** True when its BPM is too far from the song before it. */
  bigJump: boolean;
};

function SongRow({ song, place, playing, tint: ownTint, rating, locked, onPick, onLock, editing, onOpen, onEdit, swapOptions, onSwap, bigJump }: RowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: song.id,
    disabled: editing,
  });
  const pencil = useRef<HTMLButtonElement>(null);
  /** The songs to swap in, once someone asks for them. */
  const [swaps, setSwaps] = useState<Song[]>();
  const close = () => {
    onOpen(false);
    setSwaps(undefined);
    pencil.current?.focus();
  };
  const tint = playing && ownTint;
  return (
    <li
      ref={setNodeRef}
      data-spot={place}
      aria-current={playing === "now" ? "true" : undefined}
      className={`relative scroll-mt-8 max-md:scroll-mb-24 ${isDragging ? "z-20 bg-key-high" : editing ? "bg-key" : "hover:bg-key"}`}
      style={{
        backgroundColor: tint && !isDragging ? `color-mix(in oklab, ${tint} 28%, #000)` : undefined,
        transform: CSS.Translate.toString(transform),
        transition: [transition, "background-color 150ms"].filter(Boolean).join(", "),
      }}
    >
      <div className={`${row} relative h-13 text-[15px] md:h-8`}>
      {/* Only the handle drags, so scrolling and clicking never move a song by accident. */}
      <button
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Move ${song.title}`}
        title="Drag to move"
        className={`relative z-10 grid touch-none place-items-center transition-colors duration-150 hover:text-ink focus-visible:-outline-offset-2 ${isDragging ? "cursor-grabbing text-ink" : "cursor-grab text-[#767676]"}`}
      >
        <DragIcon />
      </button>
      <span className="grid place-items-center font-mono text-xs text-ink-dim max-md:hidden" style={{ color: tint }}>
        {place + 1}
      </span>
      <span className="grid place-items-center">
        <span className="size-10 md:size-6.5">
          <Cover song={song} />
        </span>
      </span>
      <span className={`${cell} max-md:flex-col max-md:items-start max-md:justify-center md:gap-3`}>
        {/* The button's click area covers the whole row, except the handle. */}
        <button
          type="button"
          onClick={onPick}
          title={song.title}
          className="max-w-full cursor-pointer truncate text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ink"
          style={{ color: tint }}
        >
          {song.title}
        </button>
        {bigJump && (
          <span title="The BPM is too far from the song before it. Swap one of them, or put a song in between." className="shrink-0 text-[13px] whitespace-nowrap text-ink max-md:hidden">
            Big BPM jump
          </span>
        )}
        <span className="max-w-full truncate text-[13px] text-ink-dim md:hidden">
          {bigJump && <span className="mr-1.5 text-ink">Big BPM jump</span>}
          {rating && <Mark rating={rating} />}
          {song.artists.join(", ")}
        </span>
      </span>
      <span className={`${cell} text-ink-soft max-md:hidden`}>
        <span className="truncate">{song.artists.join(", ")}</span>
      </span>
      {/* On phones the key sits under the BPM, which leaves room for the song's name. */}
      <span className="flex flex-col justify-center font-mono text-[13px] whitespace-nowrap md:contents">
        <span className={`${cell} md:pt-0.5`}>
          {song.bpm === null ? "?" : Math.round(song.bpm)}
          <span className="sr-only"> BPM</span>
        </span>
        <span className={`${cell} max-md:text-ink-soft md:pt-0.5`}>{song.key ?? "?"}</span>
      </span>
      <span className={`${cell} pt-0.5 font-mono text-[13px] text-ink-soft max-md:hidden`}>
        {songLength(song)}
      </span>
      <span className={`${cell} pt-0.5 font-mono text-[13px] text-ink-soft max-md:hidden`}>{Math.round(song.energy)}</span>
      <span className={`${cell} text-[13px] max-md:hidden`}>{rating && <Mark rating={rating} />}</span>
      <button
        type="button"
        onClick={onLock}
        aria-pressed={locked}
        aria-label={`Lock ${song.title}`}
        title={locked ? "Unlock" : "Lock in place, so Reshuffle doesn't move it"}
        className={`relative z-10 grid cursor-pointer place-items-center transition-colors duration-150 hover:text-ink focus-visible:-outline-offset-2 ${locked ? "text-ink" : "text-[#767676]"}`}
      >
        <LockIcon shut={locked} />
      </button>
      <button
        ref={pencil}
        type="button"
        onClick={() => {
          setSwaps(undefined);
          onOpen(!editing);
        }}
        aria-expanded={editing}
        aria-label={`Edit ${song.title}`}
        title="Edit or swap this song"
        className={`relative z-10 grid cursor-pointer place-items-center transition-colors duration-150 hover:text-ink focus-visible:-outline-offset-2 ${editing ? "text-ink" : "text-[#767676]"}`}
      >
        <EditIcon />
      </button>
      </div>
      {editing && swaps && <SwapSong options={swaps} onSwap={onSwap} onCancel={close} />}
      {editing && !swaps && (
        <SongEditor
          song={song}
          onCancel={close}
          onSwap={() => setSwaps(swapOptions())}
          onSave={(details) => {
            onEdit(details);
            close();
          }}
        />
      )}
    </li>
  );
}

/** Songs only move up and down. */
const upAndDown: Modifier = ({ transform }) => ({ ...transform, x: 0 });

export function SongList({ songs, spot, tints, ratings, onPick, onMove, locked, onLock, onEdit, swapOptions, onSwap, onReshuffle, onUndo }: Props) {
  /** The song whose details are open. */
  const [editing, setEditing] = useState<string>();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const placeOf = (id: UniqueIdentifier) => songs.findIndex((song) => song.id === id);
  const titleOf = (id: UniqueIdentifier) => songs[placeOf(id)]?.title;
  const drop = ({ active, over }: DragEndEvent) => {
    if (over && over.id !== active.id) onMove(placeOf(active.id), placeOf(over.id));
  };

  const tooFewLoose = songs.length - locked.length < 2;

  return (
    <section aria-label="Playlist">
      <div className="bg-black md:sticky md:top-0 md:z-30">
      {/* On wide screens these share a line with the column names, to leave room for songs. */}
      <div className="flex gap-1.5 px-4 pb-2 text-[13px] md:absolute md:inset-y-0.5 md:left-43 md:p-0">
        <button
          type="button"
          onClick={onReshuffle}
          disabled={tooFewLoose}
          title={tooFewLoose ? "Unlock at least two songs to reshuffle" : "Try another order. Locked songs stay in place"}
          className="key flex items-center gap-2 rounded px-3 max-md:h-11 max-md:text-[15px] md:px-2.5"
        >
          <ShuffleIcon />
          Reshuffle
        </button>
        {onUndo && (
          <button
            type="button"
            onClick={onUndo}
            aria-label="Undo the last change to the order"
            title="Bring back the order before this"
            className="key flex items-center gap-2 rounded px-3 max-md:h-11 max-md:text-[15px] md:px-2.5"
          >
            <UndoIcon />
            Undo
          </button>
        )}
      </div>
      <div className={`${row} h-8 text-xs text-ink-dim md:h-8`} aria-hidden="true">
        <span className={`${cell} col-start-3 md:col-start-4`}>Song</span>
        <span className={`${cell} max-md:hidden`}>Artist</span>
        <span className={cell}>
          BPM<span className="md:hidden">, key</span>
        </span>
        <span className={`${cell} max-md:hidden`}>Key</span>
        <span className={`${cell} max-md:hidden`}>Length</span>
        <span className={`${cell} max-md:hidden`}>Energy</span>
        <span className={`${cell} max-md:hidden`}>Practice</span>
      </div>
      </div>
      <DndContext
        // A fixed id keeps the server's page and the browser's the same.
        id="playlist"
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[upAndDown]}
        // The list scrolls by itself only close to its edge, and slowly, because it can be short.
        autoScroll={{ threshold: { x: 0, y: 0.12 }, acceleration: 4 }}
        onDragEnd={drop}
        accessibility={{
          screenReaderInstructions: {
            draggable: "Press space to pick up the song, the up and down arrows to move it, and space again to drop it. Escape cancels.",
          },
          announcements: {
            onDragStart: ({ active }) => `Picked up ${titleOf(active.id)}, number ${placeOf(active.id) + 1}.`,
            onDragOver: ({ over }) => (over ? `Now number ${placeOf(over.id) + 1} of ${songs.length}.` : undefined),
            onDragEnd: ({ active, over }) => (over ? `${titleOf(active.id)} is now number ${placeOf(over.id) + 1}.` : undefined),
            onDragCancel: ({ active }) => `${titleOf(active.id)} went back to its place.`,
          },
        }}
      >
        <SortableContext items={songs} strategy={verticalListSortingStrategy}>
          <ol className="pb-1">
            {songs.map((song, i) => (
              <SongRow
                key={song.id}
                song={song}
                place={i}
                playing={i === spot ? "now" : i === spot + 1 ? "next" : undefined}
                tint={tints[i]}
                rating={ratings[i - 1]}
                locked={locked.includes(song.id)}
                onPick={() => onPick(i)}
                onLock={() => onLock(song.id)}
                editing={editing === song.id}
                onOpen={(open) => setEditing(open ? song.id : undefined)}
                onEdit={(details) => onEdit(song.id, details)}
                swapOptions={() => swapOptions(i)}
                onSwap={(other) => {
                  setEditing(undefined);
                  onSwap(i, other);
                  // The row starts over with the new song, so put the focus back on its pencil.
                  requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-spot="${i}"] [aria-expanded]`)?.focus());
                }}
                bigJump={i > 0 && isTooFar(songs[i - 1], song)}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
    </section>
  );
}
