"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import type { Song } from "@/shared/song";
import { energyPath, heightOf } from "./energyCurve";
import { LeftIcon, RightIcon } from "./icons";

type Props = {
  songs: Song[];
  /** The current transition. 0 is from the first song to the second. */
  spot: number;
  /** Where the crossfader is. While it's dragged, this can be between two spots. */
  position: number;
  moving: boolean;
  onDrag: (position: number) => void;
  onRelease: () => void;
  onGo: (spot: number) => void;
};

const arrowStyle =
  "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md border border-groove bg-panel transition-colors duration-150 hover:bg-panel-high disabled:cursor-default disabled:border-panel-high disabled:bg-transparent disabled:text-groove";

export function EnergyFader({ songs, spot, position, moving, onDrag, onRelease, onGo }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const spots = songs.length - 1;
  const last = spots - 1;

  // Songs are spread evenly from the left edge to the right edge, and each
  // transition sits halfway between its two songs. The line and the crossfader
  // share this layout, so the cap is always right below its place on the line.
  const placeOf = (at: number) => `${((at + 0.5) / spots) * 100}%`;
  const path = energyPath(songs.map((song) => song.energy));
  const glide = moving ? "" : "transition-all duration-300 ease-settle";

  const follow = (event: PointerEvent) => {
    const box = track.current!.getBoundingClientRect();
    const at = ((event.clientX - box.left) / box.width) * spots - 0.5;
    onDrag(Math.min(last, Math.max(0, at)));
  };

  // The left and right keys work everywhere on the page, so SetScreen handles them.
  const jump = (event: KeyboardEvent) => {
    if (event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    onGo(event.key === "Home" ? 0 : last);
  };

  return (
    <div className="flex w-full items-end gap-4 sm:gap-6">
      <button type="button" className={arrowStyle} disabled={spot === 0} onClick={() => onGo(spot - 1)} aria-label="Previous transition">
        <LeftIcon />
      </button>

      <div
        ref={track}
        className="relative flex min-w-0 flex-1 cursor-pointer flex-col self-stretch touch-pan-y select-none"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          follow(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) follow(event);
        }}
        onPointerUp={onRelease}
        onPointerCancel={onRelease}
      >
        <div className="relative h-14 lg:h-auto lg:min-h-24 lg:flex-1">
          {/* The whole set in gray, then the same line in color, cut down to the current transition. */}
          {[
            { color: "stroke-ink-soft", clip: undefined },
            {
              color: "stroke-accent",
              clip: `inset(-10% ${100 - ((position + 1) / spots) * 100}% -10% ${(position / spots) * 100}%)`,
            },
          ].map(({ color, clip }) => (
            <svg
              key={color}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className={`absolute inset-0 size-full overflow-visible ${glide}`}
              style={{ clipPath: clip }}
              aria-hidden="true"
            >
              <path d={path} fill="none" className={color} strokeWidth={clip ? 4 : 2} vectorEffect="non-scaling-stroke" />
            </svg>
          ))}
          {songs.map((song, i) => (
            <span
              key={song.id}
              className={`absolute -translate-1/2 rounded-full transition-colors duration-150 ${
                i === spot || i === spot + 1 ? "size-2.5 bg-accent" : "size-1.5 bg-ink-soft"
              }`}
              style={{ left: `${(i / spots) * 100}%`, top: `${heightOf(song.energy)}%` }}
            />
          ))}
        </div>

        <div className="relative mt-2 h-11">
          {/* The slot, with a notch for each transition. */}
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-black ring-1 ring-groove" />
          {Array.from({ length: spots }, (_, i) => (
            <span key={i} className="absolute top-0.5 h-1.5 w-px bg-ink-soft" style={{ left: placeOf(i) }} />
          ))}
          <div
            role="slider"
            tabIndex={0}
            aria-label="Crossfader"
            aria-valuemin={1}
            aria-valuemax={spots}
            aria-valuenow={spot + 1}
            aria-valuetext={`Transition ${spot + 1} of ${spots}: ${songs[spot].title} into ${songs[spot + 1].title}`}
            onKeyDown={jump}
            className={`absolute top-1/2 flex h-9 w-6 -translate-1/2 cursor-grab justify-center rounded-sm bg-ink shadow-[0_3px_6px_rgb(0_0_0/0.6)] active:cursor-grabbing ${glide}`}
            style={{ left: placeOf(position) }}
          >
            <span className="my-1.5 w-0.5 bg-deck" />
          </div>
        </div>
      </div>

      <button type="button" className={arrowStyle} disabled={spot === last} onClick={() => onGo(spot + 1)} aria-label="Next transition">
        <RightIcon />
      </button>
    </div>
  );
}
