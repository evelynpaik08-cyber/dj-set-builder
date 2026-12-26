import { FIRST_PHRASE, PHRASE, type Mark, type MixShape, type Part } from "@/brain/mixShapes";
import { beatLines, ROW } from "./beatLines";

type Props = {
  shape: MixShape;
  /** The ids of the current song and the next one. */
  songs: [string, string];
};

/** The narrowest widths the phone and computer layouts have for the picture, in pixels. */
const NARROW = { phone: 320, computer: 850 };

/** Whether a mark's words fit before the next mark, at about 6.6 pixels a letter. */
const fits = (mark: Mark, next: Mark | undefined, beats: number, width: number) =>
  (((next?.beat ?? beats) - mark.beat) / beats) * width > mark.label.length * 6.6 + 22;

const Lines = ({ parts, id, beats, perBeat, className }: { parts: Part[]; id: string; beats: number; perBeat: number; className: string }) => {
  const { bass, rest, thin } = beatLines(parts, id, perBeat);
  return (
    <svg viewBox={`0 0 ${beats} ${ROW}`} preserveAspectRatio="none" className={`absolute inset-0 size-full ${className}`}>
      <g strokeWidth={0.66 / perBeat} fill="none">
        <path d={bass} className="beat-bass" />
        <path d={rest} className="beat-rest" />
        <path d={thin} className="beat-thin" />
      </g>
    </svg>
  );
};

/**
 * The mix as two rows of beats, like the waveforms in DJ software: the current
 * song above the next one. Tall lines mean the bass is on. The numbers on top
 * are the guide's steps, so screen readers skip this and read those.
 */
export function BeatRows({ shape: { beats, a, b, marks, change }, songs }: Props) {
  const x = (beat: number) => `${(beat / beats) * 100}%`;
  const bars = Array.from({ length: Math.floor(beats / 4) + 1 }, (_, bar) => bar * 4);
  return (
    <div aria-hidden="true" className="relative pt-6 md:mx-6 md:pt-7.5">
      {bars.map((beat) => (
        <span
          key={beat}
          className={`absolute bottom-0 -ml-px w-px ${(beat - FIRST_PHRASE) % PHRASE === 0 ? "top-4.5 bg-[#7a7a7a] md:top-6" : "top-6 bg-[#2a2a2a] md:top-7.5"}`}
          style={{ left: x(beat) }}
        />
      ))}
      {[a, b].map((parts, i) => (
        <div key={i} className={`relative h-(--row) ${i ? "mt-1 [--deck:var(--next)]" : "[--deck:var(--now)]"}`}>
          <span className="absolute inset-x-0 top-1/2 h-px bg-[#333]" />
          <div key={songs[i]} className="absolute inset-0 animate-swap">
            <Lines parts={parts} id={songs[i]} beats={beats} perBeat={6} className="max-md:hidden" />
            <Lines parts={parts} id={songs[i]} beats={beats} perBeat={3} className="md:hidden" />
          </div>
        </div>
      ))}
      {marks.map((mark, i) => (
        <p
          key={mark.beat}
          className={`absolute top-0 -ml-px flex gap-1.5 border-l-2 border-ink pl-1.5 text-xs leading-4 whitespace-nowrap text-ink-soft md:text-[13px] ${mark.beat === change ? "bottom-0" : "h-6 md:h-7.5"}`}
          style={{ left: x(mark.beat) }}
        >
          <b className="text-ink">{mark.step}</b>
          <span
            className={`${fits(mark, marks[i + 1], beats, NARROW.phone) ? "" : "max-md:hidden"} ${fits(mark, marks[i + 1], beats, NARROW.computer) ? "" : "md:hidden"}`}
          >
            {mark.label}
          </span>
        </p>
      ))}
    </div>
  );
}
