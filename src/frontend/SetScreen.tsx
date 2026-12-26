"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { otherGear } from "@/brain/gear";
import { songNames, switchTip, type Tip } from "@/brain/tips";
import type { Song } from "@/shared/song";
import { BeatRows } from "./BeatRows";
import { EnergyMeter } from "./EnergyMeter";
import { Guide, type Rating } from "./Guide";
import { BackIcon } from "./icons";
import { Logo } from "./Logo";
import { SongList } from "./SongList";
import { Turntable } from "./Turntable";
import { useSwipe } from "./useSwipe";
import { useTints } from "./useTints";

const gear = otherGear();

type Props = {
  /** The set's name. */
  name: string;
  /** In set order, with at least two songs. */
  songs: Song[];
  /** One for each transition. */
  tips: Tip[];
};

export function SetScreen({ name, songs, tips: firstTips }: Props) {
  /** The current transition, and the one shown before it, so records know which way to turn. */
  const [{ spot, from }, setPlace] = useState({ spot: 0, from: 0 });
  const [tips, setTips] = useState(firstTips);
  const [shown, setShown] = useState(() => firstTips.map((tip) => tip.mix));
  const [ratings, setRatings] = useState<Partial<Record<number, Rating>>>({});
  /** What each switch replaced, newest last, so it can be undone. */
  const [replaced, setReplaced] = useState<Partial<Record<number, { tip: Tip; rating?: Rating }[]>>>({});
  const list = useRef<HTMLDivElement>(null);
  const tints = useTints(songs);

  const last = songs.length - 2;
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
    if (!box || !row || box.scrollHeight <= box.clientHeight) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top: row.offsetTop - 30, behavior: calm ? "instant" : "smooth" });
  }, [spot]);

  /** Shows the mix into a song. The first song has none, so it shows the mix out of it. */
  const pick = (song: number) => {
    goTo(() => song - 1);
    // On phones the guide is above the list, out of view.
    window.scrollTo({ top: 0 });
  };

  /** Tapping a rating again takes it off. */
  const rate = (rating: Rating) =>
    setRatings({ ...ratings, [spot]: ratings[spot] === rating ? undefined : rating });

  const switchMix = () => {
    const tried = (replaced[spot] ?? []).map((before) => before.tip.mix);
    const tip = switchTip(songs[spot], songs[spot + 1], tips[spot].mix, { gear, shown }, tried);
    setReplaced({ ...replaced, [spot]: [...(replaced[spot] ?? []), { tip: tips[spot], rating: ratings[spot] }] });
    setTips(tips.with(spot, tip));
    setShown([...shown, tip.mix]);
    // The rating was for the old mix.
    setRatings({ ...ratings, [spot]: undefined });
  };

  /** Brings back the mix from before the last switch, with its rating. */
  const undoSwitch = () => {
    const before = replaced[spot]?.at(-1);
    if (!before) return;
    setReplaced({ ...replaced, [spot]: replaced[spot]?.slice(0, -1) });
    setTips(tips.with(spot, before.tip));
    setRatings({ ...ratings, [spot]: before.rating });
  };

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
      <div
        className="stage shrink-0"
        style={{ "--now": tints[spot], "--next": tints[spot + 1] } as React.CSSProperties}
      >
      <header className="flex h-13 items-center justify-between gap-5 px-4 text-[13px] text-white/70 md:h-14 md:px-6">
        <h1 className="text-ink">
          <Logo />
        </h1>
        <p className="truncate">{name}</p>
      </header>

      <BeatRows shape={tips[spot].shape} songs={[now.id, next.id]} />

      <main
        {...swipe}
        className="grid touch-pan-y grid-cols-2 gap-x-8 px-4 pb-5 md:pb-2 max-md:pt-3 md:mt-2 md:h-(--deck-height) md:grid-rows-[minmax(0,1fr)] md:grid-cols-[13rem_minmax(0,1fr)_13rem] md:gap-x-13 md:px-6 min-[72rem]:grid-cols-[15rem_minmax(0,1fr)_15rem] min-[72rem]:gap-x-14 xl:grid-cols-[18rem_minmax(0,1fr)_18rem] xl:gap-x-15"
      >
        <Turntable song={now} tag="Now" tint={tints[spot]} turn={turn} />
        <div className="col-span-2 row-start-2 flex max-md:pt-2 min-w-0 md:col-span-1 md:col-start-2 md:row-start-1">
          <Guide
            tip={tips[spot]}
            spot={spot}
            place={`${spot + 1}/${last + 1}${spot === last ? " last mix" : ""}`}
            songs={[
              { name: names[0], tint: tints[spot] },
              { name: names[1], tint: tints[spot + 1] },
            ]}
            rating={ratings[spot]}
            onRate={rate}
            onSwitch={switchMix}
            onUndo={replaced[spot]?.length ? undoSwitch : undefined}
          />
        </div>
        <Turntable song={next} tag="Next" tint={tints[spot + 1]} turn={turn} />
      </main>
      </div>

      {/* On phones this stays at the bottom of the screen, within reach of a thumb. */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex shrink-0 items-stretch gap-4 bg-black px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:static md:gap-6 md:px-6 md:pt-4 md:pb-4">
        <EnergyMeter songs={songs} spot={spot} tints={tints} />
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
      </div>

      <div ref={list} className="relative max-md:mt-8 md:min-h-20 md:flex-1 md:overflow-y-auto">
        <SongList songs={songs} spot={spot} tints={tints} ratings={ratings} onPick={pick} />
      </div>
    </div>
  );
}
