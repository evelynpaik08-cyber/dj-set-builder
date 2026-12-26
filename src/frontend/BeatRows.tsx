import type { MixShape, Part } from "@/brain/mixShapes";
import { laterMarks } from "@/brain/stepGroups";
import { beatLines, ROW } from "./beatLines";
import type { Place } from "./placeWords";

/** A line down through the beats, and where the words that hang from it start. */
export type Line = { at: number; place: Place; lit: boolean };

type Props = {
  shape: MixShape;
  /** The ids of the current song and the next one. */
  songs: [string, string];
  /** The lines differ, because phones show numbers under them instead of words. */
  computer: Line[];
  phone: Line[];
  /** The part that belongs to the step someone is reading on a phone. The rest is darker. */
  focus: { from: number; to: number };
};

const percent = (share: number) => `${share * 100}%`;

const Waves = ({ parts, id, beats, perBeat, className }: { parts: Part[]; id: string; beats: number; perBeat: number; className: string }) => {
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

/** The lines, down to the words. Where words had to move sideways, their line bends to reach them. */
const Lines = ({ lines, className }: { lines: Line[]; className: string }) => {
  const straight = ({ at, place }: Line) => Math.abs(place.edge - at) < 0.001;
  const dim = ({ lit }: Line) => (lit ? "" : "max-md:opacity-40");
  return (
    <div className={className}>
      {lines.map((line) => (
        <span
          key={line.at}
          className={`absolute top-0 -ml-px w-0.5 bg-ink ${straight(line) ? "-bottom-3" : "bottom-0"} ${dim(line)}`}
          style={{ left: percent(line.at) }}
        />
      ))}
      <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="absolute inset-x-0 top-full h-3 w-full overflow-visible stroke-ink" fill="none" strokeWidth="2">
        {lines.filter((line) => !straight(line)).map((line) => (
          <path key={line.at} d={`M${line.at} 0L${line.place.edge} 1`} vectorEffect="non-scaling-stroke" className={dim(line)} />
        ))}
      </svg>
    </div>
  );
};

/**
 * The mix as two rows of beats, like the waveforms in DJ software: the current
 * song above the next one. Tall lines mean the bass is on. The steps hang from the
 * white lines, so screen readers skip this and read those.
 */
export function BeatRows({ shape: { beats, a, b, marks }, songs, computer, phone, focus }: Props) {
  return (
    <div aria-hidden="true" className="relative flex h-32 flex-col gap-1 max-md:-mx-4 md:h-auto md:min-h-0 md:flex-1">
      {[a, b].map((parts, i) => (
        <div key={i} className={`relative flex-1 ${i ? "[--deck:var(--next)]" : "[--deck:var(--now)]"}`}>
          <div key={songs[i]} className="absolute inset-0 animate-swap">
            <Waves parts={parts} id={songs[i]} beats={beats} perBeat={6} className="max-md:hidden" />
            <Waves parts={parts} id={songs[i]} beats={beats} perBeat={3} className="md:hidden" />
          </div>
        </div>
      ))}
      {[
        { left: 0, right: percent(1 - focus.from) },
        { left: percent(focus.to), right: 0 },
      ].map((side, i) => (
        <span key={i} className="absolute inset-y-0 bg-black/65 md:hidden" style={side} />
      ))}
      {/* A second moment inside a step, such as the end of a fade. */}
      {laterMarks(marks).map(({ beat, label }) => (
        <p
          key={beat}
          className="absolute inset-y-0 -ml-px border-l border-white/60 text-[13px] leading-5 whitespace-nowrap text-ink-soft max-md:hidden"
          style={{ left: percent(beat / beats) }}
        >
          {/* Near the end, narrow windows only have room before the line. */}
          <span className={`inline-block bg-black px-1.5 ${beat / beats > 0.85 ? "max-[72rem]:-translate-x-full" : ""}`}>{label}</span>
        </p>
      ))}
      <Lines lines={computer} className="max-md:hidden" />
      <Lines lines={phone} className="md:hidden" />
    </div>
  );
}
