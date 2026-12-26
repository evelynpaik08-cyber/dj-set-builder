import type { Tip } from "@/brain/tips";
import { CheckIcon, MoreIcon, SwitchIcon } from "./icons";
import { KEY_WORDS, splitNames } from "./splitNames";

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
  "flex h-11 cursor-pointer items-center justify-center gap-2 text-sm tracking-wider uppercase transition-colors duration-150 active:bg-key-on md:h-9 md:text-[13px]";

export function Guide({ tip, songs, rating, onRate, onSwitch }: Props) {
  /** A step with song names in their colors, and what to touch or count in bold. */
  const marked = (text: string) =>
    splitNames(text, songs.map((song) => song.name)).map(({ text: part, name }, i) =>
      name === null ? (
        // Splitting on a pattern in brackets keeps the matches, at every odd place.
        part.split(KEY_WORDS).map((words, n) =>
          n % 2 ? (
            <strong key={`${i}-${n}`} className="font-bold text-ink">
              {words}
            </strong>
          ) : (
            words
          ),
        )
      ) : (
        <span key={i} style={{ color: songs[name].tint }}>
          {part}
        </span>
      ),
    );

  return (
    <section aria-label="Transition" className="flex min-w-0 flex-1 flex-col rounded-[3px] bg-black">
      <div aria-live="polite" className="flex-1">
        <h2 className="border-b border-line px-3 py-2 text-xl leading-7 text-balance md:px-4 md:text-2xl md:leading-9">{tip.name}</h2>
        {/* The tip's one-line summary is left out, because it says the same thing as the steps. */}
        <ol className="text-base leading-snug text-ink-soft md:text-[17px] md:leading-snug">
          {tip.steps.map((step, i) => (
            <li key={step} className="flex even:bg-row">
              <span className="w-9 shrink-0 border-r border-line py-2 text-center text-ink-dim md:w-12 md:py-2.5">{i + 1}</span>
              <span className="max-w-[68ch] min-w-0 px-3 py-2 text-pretty wrap-anywhere md:px-4 md:py-2.5">{marked(step)}</span>
            </li>
          ))}
        </ol>
        <details className="group border-t border-line text-[15px] leading-snug text-ink-soft">
          <summary className="flex cursor-pointer list-none items-center text-ink-dim transition-colors duration-150 hover:text-ink [&::-webkit-details-marker]:hidden">
            <span className="grid w-9 shrink-0 place-items-center md:w-12">
              <span className="scale-90 group-open:rotate-90">
                <MoreIcon />
              </span>
            </span>
            <span className="px-3 py-2.5 md:px-4 md:py-2">Why this mix</span>
          </summary>
          <p className="max-w-[76ch] pr-3 pb-3 pl-12 text-pretty md:pl-16">{tip.why}</p>
        </details>
      </div>
      <div className="flex items-center bg-frame pt-1.5 md:pt-2">
        {(["clean", "rough"] as const).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={rating === name}
            onClick={() => onRate(name)}
            className={`${key} w-28 ${name === "rough" ? "ml-px rounded-r-[3px]" : "rounded-l-[3px]"} ${
              rating === name ? "bg-ink-soft text-black" : "bg-key text-ink-soft hover:bg-key-high"
            }`}
          >
            {rating === name && <CheckIcon />}
            {name === "clean" ? "Clean" : "Rough"}
          </button>
        ))}
        <button type="button" onClick={onSwitch} className={`${key} ml-auto w-28 rounded-[3px] bg-key text-ink-soft hover:bg-key-high`}>
          <SwitchIcon />
          Switch
        </button>
      </div>
    </section>
  );
}
