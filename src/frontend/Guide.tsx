import type { Tip } from "@/brain/tips";
import { CheckIcon, SwitchIcon } from "./icons";
import { splitNames } from "./splitNames";

/** How practice went: it works, or it still needs work. */
export type Rating = "clean" | "rough";

type Props = {
  tip: Tip;
  /** The two songs as the tip names them, with their colors. */
  songs: { name: string; tint: string }[];
  rating: Rating | undefined;
  onRate: (rating: Rating) => void;
  onSwitch: () => void;
};

const key =
  "flex h-11 cursor-pointer items-center justify-center gap-2 border border-key-edge text-[15px] transition-colors duration-150 active:bg-key-on md:h-10 md:text-sm";

export function Guide({ tip, songs, rating, onRate, onSwitch }: Props) {
  /** The text, with each song's name in its color. */
  const tinted = (text: string) =>
    splitNames(text, songs.map((song) => song.name)).map(({ text: part, name }, i) =>
      name === null ? (
        part
      ) : (
        <span key={i} style={{ color: songs[name].tint }}>
          {part}
        </span>
      ),
    );

  return (
    <section aria-label="Transition" className="flex min-w-0 flex-1 flex-col px-4 md:px-7 lg:px-10">
      <div aria-live="polite" className="flex-1 pt-3.5 pb-4 md:pt-5">
        <h2 className="text-2xl leading-8 font-bold tracking-tight text-balance md:text-[28px] md:leading-9">{tip.name}</h2>
        <p className="mt-0.5 text-[15px] leading-snug text-pretty text-ink-soft md:text-base">{tip.line}</p>
        <ol className="mt-3 max-w-[72ch] space-y-2.5 text-[15px] leading-snug text-[#ececec] md:mt-4 md:space-y-3">
          {tip.steps.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="w-4 shrink-0 font-mono text-ink-dim">{i + 1}</span>
              <span className="min-w-0 text-pretty wrap-anywhere">{tinted(step)}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 max-w-[72ch] text-sm leading-snug text-pretty text-ink-dim md:mt-4">{tip.why}</p>
      </div>
      <div className="flex items-center border-t border-line py-3">
        {(["clean", "rough"] as const).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={rating === name}
            onClick={() => onRate(name)}
            className={`${key} w-28 ${name === "rough" ? "-ml-px rounded-r" : "rounded-l"} ${
              rating === name ? "relative border-[#6b6b6b] bg-key-on" : "bg-key text-ink-soft hover:bg-key-high"
            }`}
          >
            {rating === name && <CheckIcon />}
            {name === "clean" ? "Clean" : "Rough"}
          </button>
        ))}
        <button type="button" onClick={onSwitch} className={`${key} ml-auto w-28 rounded bg-key text-ink-soft hover:bg-key-high`}>
          <SwitchIcon />
          Switch
        </button>
      </div>
    </section>
  );
}
