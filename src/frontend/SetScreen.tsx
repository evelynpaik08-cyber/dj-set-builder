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
    box.scrollTo({ top: row.offsetTop - 26 });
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
    <div className="pb-24 md:flex md:h-dvh md:flex-col md:px-1.5 md:pb-1.5">
      <header className="flex h-11 shrink-0 items-center justify-between gap-5 px-2.5 text-[13px] text-ink-dim md:px-1">
        <h1 className="text-ink">
          <Logo />
        </h1>
        <p className="truncate">{name}</p>
      </header>

      <main
        {...swipe}
        className="grid shrink-0 touch-pan-y grid-cols-2 gap-1.5 px-1.5 md:min-h-[23rem] md:grid-cols-[16rem_minmax(0,1fr)_16rem] md:px-0 lg:min-h-[24rem] xl:grid-cols-[21rem_minmax(0,1fr)_21rem]"
      >
        <Turntable song={now} tag="Now" tint={tints[spot]} />
        <div className="col-span-2 row-start-2 flex min-w-0 md:col-span-1 md:col-start-2 md:row-start-1">
          <Guide
            tip={tips[spot]}
            place={`${spot + 1}/${last + 1}`}
            songs={[
              { name: names[0], tint: tints[spot] },
              { name: names[1], tint: tints[spot + 1] },
            ]}
            rating={ratings[spot]}
            onRate={rate}
            onSwitch={switchMix}
          />
        </div>
        <Turntable song={next} tag="Next" tint={tints[spot + 1]} />
      </main>

      {/* On phones this stays at the bottom of the screen, within reach of a thumb. */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex shrink-0 items-stretch gap-1.5 border-t border-black bg-frame px-1.5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:static md:border-t-0 md:px-0 md:py-1.5">
        <EnergyMeter songs={songs} spot={spot} tints={tints} />
        <div className="flex gap-1.5">
          <button
            type="button"
            aria-label="Back to the last transition"
            disabled={spot === 0}
            onClick={() => move(-1)}
            className="key grid w-12 place-items-center rounded-[3px]"
          >
            <BackIcon />
          </button>
          <button
            type="button"
            disabled={spot === last}
            onClick={() => move(1)}
            className="key w-22 rounded-[3px] not-disabled:border-ink text-[15px] not-disabled:text-ink md:w-30"
          >
            Load
          </button>
        </div>
      </div>

      <div ref={list} className="relative mx-1.5 mt-1.5 border border-line bg-black md:mx-0 md:mt-0 md:min-h-48 md:flex-1 md:overflow-y-auto">
        <SongList songs={songs} spot={spot} tints={tints} />
      </div>
    </div>
  );
}
