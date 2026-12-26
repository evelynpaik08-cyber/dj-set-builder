import type { Song } from "@/shared/song";
import { Cover } from "./Cover";

const DOTS = 48;

/** The platter turns with the crossfader, like a jog wheel. The cover stays still. */
function Platter({ turn, moving }: { turn: number; moving: boolean }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={`size-full ${moving ? "" : "transition-transform duration-700 ease-settle"}`}
      style={{ transform: `rotate(${turn}deg)` }}
      aria-hidden="true"
    >
      <circle cx="100" cy="100" r="99" className="fill-panel stroke-groove" />
      <circle
        cx="100"
        cy="100"
        r="93"
        className="fill-none stroke-ink-soft"
        strokeWidth="3"
        strokeLinecap="round"
        pathLength={DOTS}
        strokeDasharray="0.001 0.999"
      />
      <circle cx="100" cy="100" r="86" className="fill-deck stroke-groove" />
      <circle cx="100" cy="100" r="81" className="fill-none stroke-panel-high" />
      <circle cx="100" cy="100" r="76" className="fill-none stroke-panel-high" />
      {/* A mark that shows how far the platter has turned. */}
      <path d="M100 17v13" className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

type Props = {
  song: Song;
  /** What a screen reader calls this side. */
  label: string;
  turn: number;
  moving: boolean;
};

export function Turntable({ song, label, turn, moving }: Props) {
  return (
    <section aria-label={label} className="flex min-w-0 flex-col items-center text-center">
      <div className="relative aspect-square w-28 lg:w-full">
        <Platter turn={turn} moving={moving} />
        <div className="absolute inset-[22%]">
          <Cover song={song} />
        </div>
      </div>
      <h2 className="mt-3 line-clamp-2 w-full text-base leading-tight font-semibold text-balance wrap-anywhere lg:mt-5 lg:text-xl">
        {song.title}
      </h2>
      <p className="mt-1.5 text-sm text-ink-soft tabular-nums lg:text-lg">
        <span className="font-medium text-ink">{song.bpm === null ? "?" : Math.round(song.bpm)}</span> BPM
        <span className="mx-2 text-groove" aria-hidden="true">|</span>
        <span className="font-medium whitespace-nowrap text-ink">{song.key ?? "Key unknown"}</span>
      </p>
    </section>
  );
}
