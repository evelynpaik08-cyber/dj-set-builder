import type { Song } from "@/shared/song";

/** Used when a song's length is unknown. */
const TYPICAL_LENGTH = 210_000;

type Props = {
  songs: Song[];
  /** The current transition: this song and the one after it are lit in color. */
  spot: number;
  tints: string[];
};

/**
 * The set's energy, like the level meters on a mixer: one column a song, as wide
 * as the song is long. It only shows where you are. Load, swiping and the arrow
 * keys do the moving.
 */
export function EnergyMeter({ songs, spot, tints }: Props) {
  return (
    <div className="flex min-w-0 flex-1 gap-4">
      <p className="flex flex-col justify-between text-[13px] leading-none text-ink-dim max-md:hidden" aria-hidden="true">
        Energy <span className="font-mono">1-10</span>
      </p>
      <div
        role="img"
        aria-label={`Energy, song by song, from 1 to 10: ${songs.map((song) => song.energy).join(", ")}`}
        className={`flex min-w-0 flex-1 ${songs.length > 40 ? "gap-px" : "gap-0.5 md:gap-[3px]"}`}
      >
        {songs.map((song, i) => {
          const color = i === spot || i === spot + 1 ? tints[i] : i < spot ? "#6e6e6e" : "#e6e6e6";
          return (
            <div
              key={song.id}
              className="meter flex min-w-0 basis-0 items-end bg-[#1f1f1f]"
              style={{ flexGrow: song.durationMs ?? TYPICAL_LENGTH }}
            >
              <div
                className="meter-lit w-full transition-colors duration-200"
                style={{
                  "--energy": song.energy / 10,
                  backgroundColor: color,
                  // Lights get dimmer toward the bottom, so the top one stands out.
                  backgroundImage: "linear-gradient(to top, rgb(0 0 0 / 0.5) calc(100% - var(--step)), transparent 0)",
                } as React.CSSProperties}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
