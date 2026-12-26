"use client";

import { useEffect, useRef, useState } from "react";
import { otherGear } from "@/brain/gear";
import { songNames, switchTip, type Tip } from "@/brain/tips";
import type { Song } from "@/shared/song";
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
  const [spot, setSpot] = useState(0);
  const [tips, setTips] = useState(firstTips);
  const [shown, setShown] = useState(() => firstTips.map((tip) => tip.mix));
  const [ratings, setRatings] = useState<Partial<Record<number, Rating>>>({});
  const list = useRef<HTMLDivElement>(null);
  const tints = useTints(songs);

  const last = songs.length - 2;
  const move = (step: number) => setSpot((now) => Math.min(last, Math.max(0, now + step)));
  const swipe = useSwipe(move);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!step || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (event.target instanceof Element && event.target.closest("input, select, textarea")) return;
      event.preventDefault();
      setSpot((now) => Math.min(last, Math.max(0, now + step)));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  // On wide screens the list scrolls by itself, so keep the current songs in view.
  // The song before them stays visible too.
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>(`[data-spot="${Math.max(0, spot - 1)}"]`);
    if (!box || !row || box.scrollHeight <= box.clientHeight) return;
    box.scrollTo({ top: row.offsetTop - 32 });
  }, [spot]);

  /** Tapping a rating again takes it off. */
  const rate = (rating: Rating) =>
    setRatings({ ...ratings, [spot]: ratings[spot] === rating ? undefined : rating });

  const switchMix = () => {
    const tip = switchTip(songs[spot], songs[spot + 1], tips[spot].mix, { gear, shown });
    setTips(tips.with(spot, tip));
    setShown([...shown, tip.mix]);
    // The rating was for the old mix.
    setRatings({ ...ratings, [spot]: undefined });
  };

  const [now, next] = [songs[spot], songs[spot + 1]];
  const names = songNames(now, next);
  return (
    <div className="pb-24 md:flex md:h-dvh md:flex-col md:pb-0">
      <header className="flex h-12 shrink-0 items-center gap-5 border-b border-line px-4 text-[13px] text-ink-dim md:px-5 lg:px-6">
        <h1 className="text-ink">
          <Logo />
        </h1>
        <p className="truncate max-sm:hidden">{name}</p>
        <p className="ml-auto whitespace-nowrap">
          Transition{" "}
          <span className="font-mono text-ink">
            {spot + 1} of {last + 1}
          </span>
        </p>
      </header>

      <main
        {...swipe}
        className="grid shrink-0 touch-pan-y grid-cols-2 border-b border-line md:min-h-[25rem] md:grid-cols-[15.5rem_minmax(0,1fr)_15.5rem] lg:min-h-[27.5rem] xl:grid-cols-[20rem_minmax(0,1fr)_20rem]"
      >
        <Turntable song={now} label="Playing now" tint={tints[spot]} />
        <div className="col-span-2 row-start-2 flex border-t border-line md:col-span-1 md:col-start-2 md:row-start-1 md:border-x md:border-t-0">
          <Guide
            tip={tips[spot]}
            songs={[
              { name: names[0], tint: tints[spot] },
              { name: names[1], tint: tints[spot + 1] },
            ]}
            rating={ratings[spot]}
            onRate={rate}
            onSwitch={switchMix}
          />
        </div>
        <Turntable song={next} label="Playing next" tint={tints[spot + 1]} />
      </main>

      {/* On phones this stays at the bottom of the screen, within reach of a thumb. */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex shrink-0 items-center gap-4 border-t border-line bg-black px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:static md:gap-9 md:border-t-0 md:border-b md:px-5 md:py-3.5 lg:px-6">
        <EnergyMeter songs={songs} spot={spot} tints={tints} />
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Back to the last transition"
            disabled={spot === 0}
            onClick={() => move(-1)}
            className="grid size-11 cursor-pointer place-items-center rounded border border-key-edge bg-key text-ink-soft transition-colors duration-150 hover:bg-key-high active:bg-key-on disabled:cursor-default disabled:opacity-35 disabled:hover:bg-key"
          >
            <BackIcon />
          </button>
          <button
            type="button"
            disabled={spot === last}
            onClick={() => move(1)}
            className="h-11 w-21 cursor-pointer rounded bg-white text-base font-semibold text-black transition-colors duration-150 hover:bg-[#dedede] active:bg-[#bdbdbd] disabled:cursor-default disabled:bg-key-on disabled:text-ink-dim md:w-28 md:text-[15px]"
          >
            Load
          </button>
        </div>
      </div>

      <div ref={list} className="relative md:min-h-48 md:flex-1 md:overflow-y-auto">
        <SongList songs={songs} spot={spot} tints={tints} />
      </div>
    </div>
  );
}
