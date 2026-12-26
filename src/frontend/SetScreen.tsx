import { arrayMove } from "@dnd-kit/sortable";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { chosenGear, type GearChoice } from "@/brain/gear";
import { feltBpm, isTooFar } from "@/brain/match";
import { reshuffle, staysPut, swapOptions } from "@/brain/order";
import type { Shape } from "@/brain/shapes";
import { editTips, pairId, regearTips, songNames, switchTip, updateTips } from "@/brain/tips";
import type { Song } from "@/shared/song";
import { CopySet } from "./CopySet";
import { EmptyDeck } from "./EmptyDecks";
import { EnergyMeter } from "./EnergyMeter";
import { AskGear, GearButton } from "./GearPicker";
import { Guide, NeedsWork } from "./Guide";
import { BackIcon } from "./icons";
import { PracticeAnswers, PracticeFinished, PracticeList, type PracticeMix } from "./Practice";
import type { Progress } from "./saved";
import type { SongDetails } from "./SongEditor";
import { SongList } from "./SongList";
import { SplitNote } from "./SplitNote";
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

type Practice = {
  /** The pairs that were flagged when it started. */
  pairs: string[];
  /** Which one is on the decks. One past the last means it's finished. */
  at: number;
  /** Where the set was before, to go back to. */
  spot: number;
};

export function SetScreen({ address, name, shape, start, onProgress, spares, gear: choice, onGear, onNewSet, onEdit }: Props) {
  const [songs, setSongs] = useState(start.songs);
  /** Going through the flagged mixes, in set order. It starts over after a refresh, but flags are saved. */
  const [practice, setPractice] = useState<Practice>();
  /** The current transition, and the one shown before it, so records know which way to turn. */
  const [{ spot, from }, setPlace] = useState({ spot: start.spot, from: start.spot });
  const [tips, setTips] = useState(start.tips);
  const [shown, setShown] = useState(start.shown);
  const [flagged, setFlagged] = useState(start.flagged);
  const [replaced, setReplaced] = useState(start.replaced);
  const [locked, setLocked] = useState(start.locked);
  const [earlier, setEarlier] = useState(start.earlier);
  const [seen, setSeen] = useState(start.seen);
  /** The flagged mixes that the last move split up, for a note about it. */
  const [split, setSplit] = useState<{ mixes: [string, string][]; songs: Song[]; spot: number; flagged: string[] }>();
  const hideSplit = useCallback(() => setSplit(undefined), []);
  const list = useRef<HTMLDivElement>(null);
  const tints = useTints(songs);

  const picked = choice === "skipped" ? undefined : choice;
  const gear = chosenGear(picked);

  const report = useEffectEvent(onProgress);
  useEffect(() => {
    report({ songs, spot, tips, shown, flagged, replaced, locked, earlier, seen });
  }, [songs, spot, tips, shown, flagged, replaced, locked, earlier, seen]);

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
  const pairs = songs.slice(1).map((song, i) => pairId(songs[i], song));
  const flaggedNow = pairs.filter((id) => flagged.includes(id));

  /** Goes to one of the flagged mixes, or to the end screen after the last one. */
  const practiceAt = (current: Practice, at: number) => {
    if (at < 0 || at > current.pairs.length) return;
    setPractice({ ...current, at });
    if (at < current.pairs.length) goTo(() => pairs.indexOf(current.pairs[at]));
    window.scrollTo({ top: 0 });
  };

  const startPractice = () => {
    setSplit(undefined);
    practiceAt({ pairs: flaggedNow, at: 0, spot: practice?.spot ?? spot }, 0);
  };

  const leavePractice = () => {
    if (!practice) return;
    setPractice(undefined);
    goTo(() => practice.spot);
    // The button that did this is gone, so the keyboard goes on from the song list.
    requestAnimationFrame(() => list.current?.focus({ preventScroll: true }));
  };

  const move = (step: number) => {
    if (!practice) goTo((now) => now + step);
    // The end screen has its own buttons.
    else if (practice.at < practice.pairs.length) practiceAt(practice, practice.at + step);
  };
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

  /** The flag belongs to the two songs, so it stays when they get another mix. */
  const toggleFlag = () =>
    setFlagged(flagged.includes(pair) ? flagged.filter((other) => other !== pair) : [...flagged, pair]);

  const answer = (nailed: boolean) => {
    if (!practice) return;
    const others = flagged.filter((other) => other !== pair);
    setFlagged(nailed ? others : [...others, pair]);
    practiceAt(practice, practice.at + 1);
  };

  const switchMix = () => {
    const before = replaced[pair] ?? [];
    const tried = before.map(({ tip }) => tip.mix);
    const other = switchTip(songs[spot], songs[spot + 1], tip.mix, { gear, shown }, tried);
    setReplaced({ ...replaced, [pair]: [...before, { tip }] });
    setTips({ ...tips, [pair]: other });
    setShown([...shown, other.mix]);
  };

  /** Brings back the mix from before the last switch. */
  const undoSwitch = () => {
    const before = replaced[pair]?.at(-1);
    if (!before) return;
    setReplaced({ ...replaced, [pair]: replaced[pair]?.slice(0, -1) });
    setTips({ ...tips, [pair]: before.tip });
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

    // The flags are kept, so they come back if the two songs meet again.
    const pairsNow = moved.slice(1).map((song, i) => pairId(moved[i], song));
    const mixes = songs.slice(1).flatMap((song, i) => {
      const before = pairId(songs[i], song);
      return flagged.includes(before) && !pairsNow.includes(before) ? [songNames(songs[i], song)] : [];
    });
    setSplit(mixes.length ? { mixes, songs: moved, spot: to, flagged } : undefined);
  };

  const ids = songs.map((song) => song.id);

  const moveSong = (start: number, end: number) => {
    setEarlier([...earlier, { ids, byHand: true }]);
    reorder(arrayMove(songs, start, end), true);
  };

  const reshuffleSongs = () => {
    const alreadyShown = [...seen, ids];
    const moved = reshuffle(songs, { shape, lockedIds: locked, keptPairs: flagged, alreadyShown });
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
    setSplit(undefined);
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
    // Earlier mixes may not fit the corrected song.
    setReplaced(Object.fromEntries(Object.entries(replaced).filter(([pair]) => !pair.split(" ").includes(id))));
  };

  const pickGear = (next: GearChoice) => {
    const workedOn = [...flagged, ...Object.keys(replaced).filter((id) => replaced[id]?.length)];
    const nextTips = regearTips(songs, tips, workedOn, { gear: chosenGear(next), shown });
    const changed = Object.keys(nextTips).filter((id) => tips[id]?.mix !== nextTips[id].mix);
    onGear(next);
    setTips(nextTips);
    setShown([...shown, ...changed.map((id) => nextTips[id].mix)]);
    // Earlier mixes may need controls that the new board doesn't have.
    setReplaced({});
  };

  const toggleLock = (id: string) =>
    setLocked(locked.includes(id) ? locked.filter((other) => other !== id) : [...locked, id]);

  // The same keys are named in the buttons' tooltips.
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (event.target instanceof Element && event.target.closest("input, select, textarea")) return;
    const finished = practice?.at === practice?.pairs.length;
    const action = {
      arrowleft: () => move(-1),
      arrowright: () => move(1),
      f: practice ? undefined : toggleFlag,
      s: practice && finished ? undefined : switchMix,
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

  const header = (
    <>
      {address ? <SpotifyLink href={address} short>Open Spotify</SpotifyLink> : <p className="truncate max-md:hidden">{name}</p>}
      <CopySet songs={songs} tips={tips} />
      <GearButton gear={picked} onPick={pickGear} />
      <HeaderButton onClick={onNewSet}>New set</HeaderButton>
    </>
  );

  const mixes: PracticeMix[] = (practice?.pairs ?? []).map((id) => {
    const i = pairs.indexOf(id);
    return { pair: id, from: songs[i], to: songs[i + 1], tip: tips[id], nailed: !flagged.includes(id), tint: tints[i + 1] };
  });

  if (practice && practice.at === practice.pairs.length) {
    return (
      <div className="pb-6 md:flex md:h-dvh md:flex-col md:pb-0">
        <Stage header={header} now={<EmptyDeck tag="Now" bare />} next={<EmptyDeck tag="Next" bare />} short>
          <PracticeFinished mixes={mixes} onAgain={startPractice} onLeave={leavePractice} />
        </Stage>
        <div className="max-md:mt-6 md:mt-4 md:min-h-20 md:flex-1 md:overflow-y-auto">
          <PracticeList mixes={mixes} onPick={() => {}} onLeave={leavePractice} />
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 md:flex md:h-dvh md:flex-col md:pb-0">
      <Stage
        header={header}
        now={<Turntable song={now} tag="Now" tint={tints[spot]} turn={turn} />}
        next={<Turntable song={next} tag="Next" feltBpm={now.bpm && next.bpm && feltBpm(now.bpm, next.bpm)} tint={tints[spot + 1]} turn={turn} />}
        tints={[tints[spot], tints[spot + 1]]}
        decks={swipe}
      >
        <Guide
          tip={tip}
          bigJump={isTooFar(now, next)}
          spot={spot}
          practicing={Boolean(practice)}
          place={practice ? `${practice.at + 1} of ${mixes.length}` : `${spot + 1}/${last + 1}${spot === last ? " last mix" : ""}`}
          songs={[
            { id: now.id, name: names[0], tint: tints[spot] },
            { id: next.id, name: names[1], tint: tints[spot + 1] },
          ]}
          onSwitch={switchMix}
          onUndo={replaced[pair]?.length ? undoSwitch : undefined}
        >
          {!practice && <NeedsWork on={flagged.includes(pair)} onToggle={toggleFlag} />}
        </Guide>
      </Stage>

      <BottomBar>
        <div className={`flex min-w-0 flex-1 ${practice ? "max-md:hidden" : ""}`}>
          <EnergyMeter songs={songs} spot={spot} tints={tints} only={practice && mixes.flatMap((mix) => [mix.from.id, mix.to.id])} />
        </div>
        {!practice && (
          <div className="self-center max-md:hidden">
            <NeedsWork on={flagged.includes(pair)} onToggle={toggleFlag} />
          </div>
        )}
        <div className={`flex gap-1.5 ${practice ? "h-[55px] max-md:flex-1 md:h-auto" : ""}`}>
          <button
            type="button"
            aria-label={practice ? "Back to the last flagged mix" : "Back to the last transition"}
            title="Back (left arrow)"
            disabled={practice ? practice.at === 0 : spot === 0}
            onClick={() => move(-1)}
            className="key grid w-12 place-items-center rounded"
          >
            <BackIcon />
          </button>
          {practice ? (
            <PracticeAnswers tint={tints[spot + 1]} onNotYet={() => answer(false)} onNailedIt={() => answer(true)} />
          ) : (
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
          )}
        </div>
      </BottomBar>

      {!choice && <AskGear onPick={pickGear} onSkip={() => onGear("skipped")} />}

      <div ref={list} tabIndex={-1} className="relative outline-none max-md:mt-8 md:min-h-20 md:flex-1 md:overflow-y-auto">
        {practice ? (
          <PracticeList mixes={mixes} current={practice.at} onPick={(mix) => practiceAt(practice, mix)} onLeave={leavePractice} />
        ) : (
          <SongList
            songs={songs}
            spot={spot}
            tints={tints}
            flagged={songs.map((song, i) => i > 0 && flagged.includes(pairId(songs[i - 1], song)))}
            onPick={pick}
            onMove={moveSong}
            locked={locked}
            onLock={toggleLock}
            onEdit={editSong}
            swapOptions={(place) => swapOptions(songs, place, { songs: spares, shape })}
            onSwap={swapSong}
            onReshuffle={songs.length - staysPut(songs, locked, flagged).length < 2 ? undefined : reshuffleSongs}
            flags={flaggedNow.length}
            onPractice={startPractice}
            onUndo={earlier.length ? undoOrder : undefined}
          />
        )}
      </div>

      <div role="status">
        {/* Doing anything else with the set also takes the note away. */}
        {split && split.songs === songs && split.spot === spot && split.flagged === flagged && (
          <SplitNote mixes={split.mixes} onUndo={undoOrder} onDone={hideSplit} />
        )}
      </div>
    </div>
  );
}
