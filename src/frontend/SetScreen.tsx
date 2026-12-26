"use client";

import { useEffect, useState } from "react";
import { otherGear } from "@/brain/gear";
import { switchTip, type Tip } from "@/brain/tips";
import type { Song } from "@/shared/song";
import { EnergyFader } from "./EnergyFader";
import { Guide, type Rating } from "./Guide";
import { SongList } from "./SongList";
import { Turntable } from "./Turntable";
import { Wordmark } from "./Wordmark";

const gear = otherGear();

/** How far the platters turn between two transitions, in degrees. */
const TURN = 120;

type Props = {
  /** In set order, with at least two songs. */
  songs: Song[];
  /** One for each transition. */
  tips: Tip[];
};

export function SetScreen({ songs, tips: firstTips }: Props) {
  const [spot, setSpot] = useState(0);
  /** Where the crossfader is while it's being dragged. */
  const [drag, setDrag] = useState<number | null>(null);
  const [tips, setTips] = useState(firstTips);
  const [shown, setShown] = useState(() => firstTips.map((tip) => tip.mix));
  const [ratings, setRatings] = useState<Partial<Record<number, Rating>>>({});

  const last = songs.length - 2;
  const position = drag ?? spot;
  const moving = drag !== null;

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

  /** Tapping a lit pad again turns it off. */
  const rate = (rating: Rating) =>
    setRatings({ ...ratings, [spot]: ratings[spot] === rating ? undefined : rating });

  const switchMix = () => {
    const tip = switchTip(songs[spot], songs[spot + 1], tips[spot].mix, { gear, shown });
    setTips(tips.with(spot, tip));
    setShown([...shown, tip.mix]);
    // The rating was for the old mix.
    setRatings({ ...ratings, [spot]: undefined });
  };

  const turn = position * TURN;
  return (
    <div className="mx-auto max-w-7xl pb-52 lg:pb-16">
      <div className="flex flex-col px-4 lg:min-h-[calc(100dvh-5rem)] lg:px-10">
        <header className="py-4 lg:py-6">
          <Wordmark />
        </header>

        <main className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_minmax(0,15rem)] lg:gap-x-14">
          <Turntable song={songs[spot]} label="Playing now" turn={turn} moving={moving} />
          <div className="col-span-2 row-start-2 grid lg:col-span-1 lg:col-start-2 lg:row-start-1">
            <Guide
              tip={tips[spot]}
              place={`${spot + 1} of ${last + 1}`}
              rating={ratings[spot]}
              onRate={rate}
              onSwitch={switchMix}
            />
          </div>
          <Turntable song={songs[spot + 1]} label="Playing next" turn={turn} moving={moving} />
        </main>

        {/* On phones this stays at the bottom of the screen, within reach of a thumb. */}
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-groove bg-deck px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:static lg:mt-8 lg:flex lg:flex-1 lg:border-0 lg:p-0 lg:pb-6">
          <EnergyFader
            songs={songs}
            spot={spot}
            position={position}
            moving={moving}
            onDrag={(at) => {
              setDrag(at);
              setSpot(Math.round(at));
            }}
            onRelease={() => setDrag(null)}
            onGo={setSpot}
          />
        </div>
      </div>

      <div className="mt-10 lg:mt-0 lg:px-10">
        <SongList songs={songs} spot={spot} />
      </div>
    </div>
  );
}
