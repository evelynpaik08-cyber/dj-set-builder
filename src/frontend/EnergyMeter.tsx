import type { ReactNode } from "react";
import { SHAPES, type Shape } from "@/brain/shapes";
import type { Song } from "@/shared/song";

/** Used when a song's length is unknown. */
const TYPICAL_LENGTH = 210_000;

type Props = {
  songs: Song[];
  /** The current transition: this song and the one after it are lit in color. */
  spot: number;
  tints: string[];
  /** While practicing, the songs in flagged mixes. The others get darker. */
  only?: string[];
};

/**
 * The set's energy, like the level meters on a mixer: one column a song, as wide
 * as the song is long. It only shows where you are. Load, swiping and the arrow
 * keys do the moving.
 */
export function EnergyMeter({ songs, spot, tints, only }: Props) {
  return (
    <Meter label={`Energy, song by song, from 1 to 10: ${songs.map((song) => song.energy).join(", ")}`} count={songs.length}>
      {songs.map((song, i) => (
        <Column
          key={song.id}
          energy={song.energy}
          width={song.durationMs ?? TYPICAL_LENGTH}
          dim={only && !only.includes(song.id)}
          color={i === spot || i === spot + 1 ? tints[i] : i < spot ? "#6e6e6e" : "#e6e6e6"}
        />
      ))}
    </Meter>
  );
}

/** The energy bar before there is a set: dark, or lit in the shape the person picked. */
export function ShapeMeter({ shape, count }: { shape?: Shape; count: number }) {
  return (
    <Meter count={count}>
      {Array.from({ length: count }, (_, i) => (
        <Column key={i} energy={shape ? SHAPES[shape](i / Math.max(1, count - 1)) : 0} width={1} color="#e6e6e6" />
      ))}
    </Meter>
  );
}

/** Without a label, screen readers skip it. */
function Meter({ label, count, children }: { label?: string; count: number; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 gap-4">
      <p className="flex flex-col justify-between text-[13px] leading-none text-ink-dim max-md:hidden" aria-hidden="true">
        Energy <span className="font-mono">1-10</span>
      </p>
      <div
        role={label && "img"}
        aria-label={label}
        aria-hidden={!label}
        className={`flex min-w-0 flex-1 ${count > 40 ? "gap-px" : "gap-0.5 md:gap-[3px]"}`}
      >
        {children}
      </div>
    </div>
  );
}

const Column = ({ energy, width, color, dim = false }: { energy: number; width: number; color: string; dim?: boolean }) => (
  <div className={`meter flex min-w-0 basis-0 items-end bg-[#1f1f1f] transition-opacity duration-200 ${dim ? "opacity-35" : ""}`} style={{ flexGrow: width }}>
    <div
      className="meter-lit w-full transition-[background-color,height] duration-200"
      style={{
        "--energy": energy / 10,
        backgroundColor: color,
        // Lights get dimmer toward the bottom, so the top one stands out.
        backgroundImage: "linear-gradient(to top, rgb(0 0 0 / 0.5) calc(100% - var(--step)), transparent 0)",
      } as React.CSSProperties}
    />
  </div>
);
