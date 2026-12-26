import { arrayMove } from "@dnd-kit/sortable";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { chosenGear, type GearChoice } from "@/brain/gear";
import { feltBpm, isTooFar } from "@/brain/match";
import { reshuffle, swapOptions } from "@/brain/order";
import type { Shape } from "@/brain/shapes";
import { editTips, pairId, regearTips, songNames, switchTip, updateTips } from "@/brain/tips";
import type { Song } from "@/shared/song";
import { CopySet } from "./CopySet";
import { EnergyMeter } from "./EnergyMeter";
import { AskGear, GearButton } from "./GearPicker";
import { Guide, Practice, type Rating } from "./Guide";
import { BackIcon } from "./icons";
import type { Progress } from "./saved";
import type { SongDetails } from "./SongEditor";
import { SongList } from "./SongList";
import { SpotifyLink } from "./Spotify";
import { BottomBar, HeaderButton, Stage } from "./Stage";
import { Turntable } from "./Turntable";
import { useSwipe } from "./useSwipe";
import { useTints } from "./useTints";

type Props = {
  /** The playlist's page on Spotify, if it has one. */
  address?: string;
  /** What to call it when it has no page. */
  name?: string;
  /** How the energy moves through the set. Reshuffling keeps to it. */
  shape: Shape;
  /** A new set, or one from an earlier visit. It has at least two songs. */
  start: Progress;
  /** Everything that should still be here on the next visit. */
  onProgress: (progress: Progress) => void;
  /** The playlist the set came from, for swapping songs. Empty once another playlist is loaded. */
  spares: Song[];
  /** The board someone plays on. "skipped" when they were asked and didn't say. */
  gear: GearChoice | "skipped" | undefined;
  onGear: (gear: GearChoice | "skipped") => void;
  /** Goes back to picking songs. */
  onNewSet: () => void;
  /** A correction, which should also count for the next set. */
  onEdit: (id: string, details: SongDetails) => void;
};

export function SetScreen({ address, name, shape, start, onProgress, spares, gear: choice, onGear, onNewSet, onEdit }: Props) {
  const [songs, setSongs] = useState(start.songs);
  /** The current transition, and the one shown before it, so records know which way to turn. */
  const [{ spot, from }, setPlace] = useState({ spot: start.spot, from: start.spot });
  const [tips, setTips] = useState(start.tips);
  const [shown, setShown] = useState(start.shown);
  const [ratings, setRatings] = useState(start.ratings);
  const [replaced, setReplaced] = useState(start.replaced);
  const [locked, setLocked] = useState(start.locked);
  const [earlier, setEarlier] = useState(start.earlier);
  const [seen, setSeen] = useState(start.seen);
  const list = useRef<HTMLDivElement>(null);
  const tints = useTints(songs);

  const picked = choice === "skipped" ? undefined : choice;
  const gear = chosenGear(picked);

  const report = useEffectEvent(onProgress);
  useEffect(() => {
    report({ songs, spot, tips, shown, ratings, replaced, locked, earlier, seen });
  }, [songs, spot, tips, shown, ratings, replaced, locked, earlier, seen]);

  const last = songs.length - 2;
  const pair = pairId(songs[spot], songs[spot + 1]);
  const tip = tips[pair];
  const goTo = useCallback(
    (pick: (now: number) => number) =>
      setPlace((place) => {
        const to = Math.min(last, Math.max(0, pick(place.spot)));
        return to === place.spot ? place : { spot: to, from: place.spot };
      }),
    [last],
  );
  const move = (step: number) => goTo((now) => now + step);
  const swipe = useSwipe(move);

  // On wide screens the list scrolls by itself, so keep the current songs in view.
  // The song before them stays visible too.
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>(`[data-spot="${Math.max(0, spot - 1)}"]`);
    // After a drag, the list stays where the person is looking.
    if (spot === from || !box || !row || box.scrollHeight <= box.clientHeight) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top: row.offsetTop - 30, behavior: calm ? "instant" : "smooth" });
  }, [spot, from]);

  /** Shows the mix into a song. The first song has none, so it shows the mix out of it. */
  const pick = (song: number) => {
    goTo(() => song - 1);
    // On phones the guide is above the list, out of view.
    window.scrollTo({ top: 0 });
  };

  /** Tapping a rating again takes it off. */
  const rate = (rating: Rating) =>
    setRatings({ ...ratings, [pair]: ratings[pair] === rating ? undefined : rating });

  const switchMix = () => {
    const before = replaced[pair] ?? [];
    const tried = before.map(({ tip }) => tip.mix);
    const other = switchTip(songs[spot], songs[spot + 1], tip.mix, { gear, shown }, tried);
    setReplaced({ ...replaced, [pair]: [...before, { tip, rating: ratings[pair] }] });
    setTips({ ...tips, [pair]: other });
    setShown([...shown, other.mix]);
    // The rating was for the old mix.
    setRatings({ ...ratings, [pair]: undefined });
  };

  /** Brings back the mix from before the last switch, with its rating. */
  const undoSwitch = () => {
    const before = replaced[pair]?.at(-1);
    if (!before) return;
    setReplaced({ ...replaced, [pair]: replaced[pair]?.slice(0, -1) });
    setTips({ ...tips, [pair]: before.tip });
    setRatings({ ...ratings, [pair]: before.rating });
  };

  /**
   * Shows the songs in a new order. After a move by hand, the song playing now keeps
   * playing. After a reshuffle, the screen stays at the same place in the set.
   */
  const reorder = (moved: Song[], byHand: boolean) => {
    const nextTips = updateTips(moved, tips, { gear, shown });
    const added = Object.keys(nextTips).filter((id) => !tips[id]);
    setSongs(moved);
    setTips(nextTips);
    setShown([...shown, ...added.map((id) => nextTips[id].mix)]);
    const to = byHand ? Math.min(last, moved.indexOf(songs[spot])) : spot;
    setPlace({ spot: to, from: to });
  };

  const ids = songs.map((song) => song.id);

  const moveSong = (start: number, end: number) => {
    setEarlier([...earlier, { ids, byHand: true }]);
    reorder(arrayMove(songs, start, end), true);
  };

  const reshuffleSongs = () => {
    const alreadyShown = [...seen, ids];
    const moved = reshuffle(songs, { shape, lockedIds: locked, alreadyShown });
    setSeen([...alreadyShown, moved.map((song) => song.id)]);
    setEarlier([...earlier, { ids, byHand: false }]);
    reorder(moved, false);
  };

  const undoOrder = () => {
    const before = earlier.at(-1);
    if (!before) return;
    setEarlier(earlier.slice(0, -1));
    // Only the order goes back. Corrections to songs stay.
    const known = before.swappedOut ? [...songs, before.swappedOut] : songs;
    reorder(before.ids.map((id) => known.find((song) => song.id === id)!), before.byHand);
  };

  const swapSong = (place: number, song: Song) => {
    const swappedOut = songs[place];
    setEarlier([...earlier, { ids, byHand: false, swappedOut }]);
    setLocked(locked.filter((id) => id !== swappedOut.id));
    reorder(songs.with(place, song), false);
  };

  const editSong = (id: string, details: SongDetails) => {
    const edited = songs.map((song) => (song.id === id ? { ...song, ...details } : song));
    const nextTips = editTips(edited, tips, id, { gear, shown });
    const changed = Object.keys(nextTips).filter((pair) => tips[pair]?.mix !== nextTips[pair].mix);
    setSongs(edited);
    onEdit(id, details);
    setTips(nextTips);
    setShown([...shown, ...changed.map((pair) => nextTips[pair].mix)]);
    // A new mix hasn't been practiced yet. Earlier mixes may not fit the corrected song.
    setRatings({ ...ratings, ...Object.fromEntries(changed.map((pair) => [pair, undefined])) });
    setReplaced(Object.fromEntries(Object.entries(replaced).filter(([pair]) => !pair.split(" ").includes(id))));
  };

  const pickGear = (next: GearChoice) => {
    const workedOn = Object.keys({ ...ratings, ...replaced }).filter((id) => ratings[id] || replaced[id]?.length);
    const nextTips = regearTips(songs, tips, workedOn, { gear: chosenGear(next), shown });
    const changed = Object.keys(nextTips).filter((id) => tips[id]?.mix !== nextTips[id].mix);
    onGear(next);
    setTips(nextTips);
    setShown([...shown, ...changed.map((id) => nextTips[id].mix)]);
    setRatings({ ...ratings, ...Object.fromEntries(changed.map((id) => [id, undefined])) });
    // Earlier mixes may need controls that the new board doesn't have.
    setReplaced({});
  };

  const toggleLock = (id: string) =>
    setLocked(locked.includes(id) ? locked.filter((other) => other !== id) : [...locked, id]);

  // The same keys are named in the buttons' tooltips.
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (event.target instanceof Element && event.target.closest("input, select, textarea")) return;
    const action = {
      arrowleft: () => move(-1),
      arrowright: () => move(1),
      c: () => rate("clean"),
      r: () => rate("rough"),
      s: switchMix,
    }[event.key.toLowerCase()];
    if (!action) return;
    event.preventDefault();
    action();
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  const [now, next] = [songs[spot], songs[spot + 1]];
  const names = songNames(now, next);
  const turn = Math.sign(spot - from);
  return (
    <div className="pb-24 md:flex md:h-dvh md:flex-col md:pb-0">
      <Stage
        header={
          <>
            {address ? <SpotifyLink href={address} short>Open Spotify</SpotifyLink> : <p className="truncate max-md:hidden">{name}</p>}
            <CopySet songs={songs} tips={tips} />
            <GearButton gear={picked} onPick={pickGear} />
            <HeaderButton onClick={onNewSet}>New set</HeaderButton>
          </>
        }
        now={<Turntable song={now} tag="Now" tint={tints[spot]} turn={turn} />}
        next={<Turntable song={next} tag="Next" feltBpm={now.bpm && next.bpm && feltBpm(now.bpm, next.bpm)} tint={tints[spot + 1]} turn={turn} />}
        tints={[tints[spot], tints[spot + 1]]}
        decks={swipe}
      >
        <Guide
          tip={tip}
          bigJump={isTooFar(now, next)}
          spot={spot}
          place={`${spot + 1}/${last + 1}${spot === last ? " last mix" : ""}`}
          songs={[
            { id: now.id, name: names[0], tint: tints[spot] },
            { id: next.id, name: names[1], tint: tints[spot + 1] },
          ]}
          onSwitch={switchMix}
          onUndo={replaced[pair]?.length ? undoSwitch : undefined}
        >
          <Practice rating={ratings[pair]} onRate={rate} />
        </Guide>
      </Stage>

      <BottomBar>
        <EnergyMeter songs={songs} spot={spot} tints={tints} />
        <div className="self-center max-md:hidden">
          <Practice rating={ratings[pair]} onRate={rate} />
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            aria-label="Back to the last transition"
            title="Back (left arrow)"
            disabled={spot === 0}
            onClick={() => move(-1)}
            className="key grid w-12 place-items-center rounded"
          >
            <BackIcon />
          </button>
          <button
            type="button"
            // After the last mix there is nothing to load, so it goes back to the first.
            onClick={() => (spot === last ? goTo(() => 0) : move(1))}
            title={spot === last ? "Back to the first mix" : "Load the next mix (right arrow)"}
            // Restart is a plain button, so it isn't mistaken for one more Load.
            className={`w-22 rounded text-[17px] font-bold md:w-32 ${
              spot === last
                ? "key"
                : "cursor-pointer bg-(--next) text-black transition-[background-color,filter,scale] duration-150 hover:brightness-110 active:scale-97 active:brightness-90"
            }`}
            style={{ "--next": tints[spot + 1] } as React.CSSProperties}
          >
            {spot === last ? "Restart" : "Load"}
          </button>
        </div>
      </BottomBar>

      {!choice && <AskGear onPick={pickGear} onSkip={() => onGear("skipped")} />}

      <div ref={list} className="relative max-md:mt-8 md:min-h-20 md:flex-1 md:overflow-y-auto">
        <SongList
          songs={songs}
          spot={spot}
          tints={tints}
          ratings={songs.slice(1).map((song, i) => ratings[pairId(songs[i], song)])}
          onPick={pick}
          onMove={moveSong}
          locked={locked}
          onLock={toggleLock}
          onEdit={editSong}
          swapOptions={(place) => swapOptions(songs, place, { songs: spares, shape })}
          onSwap={swapSong}
          onReshuffle={reshuffleSongs}
          onUndo={earlier.length ? undoOrder : undefined}
        />
      </div>
    </div>
  );
}
