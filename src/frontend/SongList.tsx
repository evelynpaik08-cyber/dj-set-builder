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
import type { Song } from "@/shared/song";
import { Cover } from "./Cover";
import type { Rating } from "./Guide";
import { DragIcon } from "./icons";

/** 212000 becomes "3:32". */
const length = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor((ms % 60_000) / 1000)).padStart(2, "0")}`;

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
};

const row =
  "grid pr-2.5 grid-cols-[2.5rem_3rem_minmax(0,1fr)_3rem_5.5rem] md:px-4 md:grid-cols-[2rem_2.25rem_2.25rem_minmax(0,5fr)_minmax(0,3fr)_3.5rem_6rem_4.5rem_4.5rem_5rem]";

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
  onPick: () => void;
};

function SongRow({ song, place, playing, tint: ownTint, rating, onPick }: RowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: song.id,
  });
  const tint = playing && ownTint;
  return (
    <li
      ref={setNodeRef}
      data-spot={place}
      aria-current={playing === "now" ? "true" : undefined}
      className={`${row} relative scroll-mt-8 h-13 text-[15px] md:h-9 ${isDragging ? "z-20 bg-key-high" : "hover:bg-key"}`}
      style={{
        backgroundColor: tint && !isDragging ? `color-mix(in oklab, ${tint} 28%, #000)` : undefined,
        transform: CSS.Translate.toString(transform),
        transition: [transition, "background-color 150ms"].filter(Boolean).join(", "),
      }}
    >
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
        <span className="size-10 md:size-7">
          <Cover song={song} />
        </span>
      </span>
      <span className={`${cell} max-md:flex-col max-md:items-start max-md:justify-center`}>
        {/* The button's click area covers the whole row, except the handle. */}
        <button
          type="button"
          onClick={onPick}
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
      <span className={`${cell} pt-0.5 font-mono text-[13px] text-ink-soft max-md:hidden`}>{Math.round(song.energy)}</span>
      <span className={`${cell} text-[13px] max-md:hidden`}>{rating && <Mark rating={rating} />}</span>
    </li>
  );
}

/** Songs only move up and down. */
const upAndDown: Modifier = ({ transform }) => ({ ...transform, x: 0 });

export function SongList({ songs, spot, tints, ratings, onPick, onMove }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const placeOf = (id: UniqueIdentifier) => songs.findIndex((song) => song.id === id);
  const titleOf = (id: UniqueIdentifier) => songs[placeOf(id)]?.title;
  const drop = ({ active, over }: DragEndEvent) => {
    if (over && over.id !== active.id) onMove(placeOf(active.id), placeOf(over.id));
  };

  return (
    <section aria-label="Playlist">
      <div
        className={`${row} h-8 bg-black text-xs text-ink-dim md:sticky md:top-0 md:z-30`}
        aria-hidden="true"
      >
        <span className={`${cell} col-start-3 md:col-start-4`}>Song</span>
        <span className={`${cell} max-md:hidden`}>Artist</span>
        <span className={cell}>BPM</span>
        <span className={cell}>Key</span>
        <span className={`${cell} max-md:hidden`}>Length</span>
        <span className={`${cell} max-md:hidden`}>Energy</span>
        <span className={`${cell} max-md:hidden`}>Practice</span>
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
                onPick={() => onPick(i)}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
    </section>
  );
}
