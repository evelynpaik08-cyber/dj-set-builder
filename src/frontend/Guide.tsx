import type { Tip } from "@/brain/tips";
import { CheckIcon, MoreIcon, SwitchIcon } from "./icons";
import { KEY_WORDS, splitNames } from "./splitNames";

/** How practice went: it works, or it still needs work. */
export type Rating = "clean" | "rough";

type Props = {
  tip: Tip;
  /** Which transition this is, such as "6/13". */
  place: string;
  /** The two songs as the tip names them, with their colors. */
  songs: { name: string; tint: string }[];
  rating: Rating | undefined;
  onRate: (rating: Rating) => void;
  onSwitch: () => void;
};

const key = "key flex h-11 w-26 items-center justify-center gap-2 text-[13px] md:h-8 md:text-xs";

export function Guide({ tip, place, songs, rating, onRate, onSwitch }: Props) {
  /** A step with song names in their colors, and what to touch or count in bold. */
  const marked = (text: string) =>
    splitNames(text, songs.map((song) => song.name)).map(({ text: part, name }, i) =>
      name === null ? (
        // Splitting on a pattern in brackets keeps the matches, at every odd place.
        part.split(KEY_WORDS).map((words, n) =>
          n % 2 ? (
            <strong key={`${i}-${n}`} className="font-bold whitespace-nowrap text-ink">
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
    <section aria-label="Transition" className="flex min-w-0 flex-1 flex-col rounded-[3px] border border-line bg-black">
      <div aria-live="polite" className="flex flex-1 flex-col">
        <div className="raised flex items-center justify-between gap-3 border-b border-black px-3 py-1.5">
          <h2 className="text-[17px] leading-6 font-bold">{tip.name}</h2>
          <p className="font-mono text-[13px] text-ink-soft">
            <span className="sr-only">Transition </span>
            {place}
          </p>
        </div>
        {/* The tip's one-line summary is left out, because it says the same thing as the steps.
            Rows share the panel's height, so short guides don't leave a hole. */}
        <ol className="grid flex-1 md:auto-rows-fr text-[15px] leading-[1.4] text-ink-soft lg:text-base lg:leading-[1.4]">
          {tip.steps.map((step, i) => (
            <li key={step} className="flex border-b border-line even:bg-row">
              <span className="grid w-9 shrink-0 place-items-center border-r border-line font-mono text-[13px] text-ink-dim">{i + 1}</span>
              <span className="max-w-[72ch] min-w-0 self-center px-3 py-2 text-pretty wrap-anywhere">{marked(step)}</span>
            </li>
          ))}
        </ol>
        <details className="group text-sm leading-snug text-ink-soft">
          <summary className="flex cursor-pointer list-none items-center text-ink-dim hover:text-ink [&::-webkit-details-marker]:hidden">
            <span className="grid w-9 shrink-0 place-items-center">
              <span className="scale-75 group-open:rotate-90">
                <MoreIcon />
              </span>
            </span>
            <span className="px-3 py-2.5 md:py-1.5">Why this mix</span>
          </summary>
          <p className="max-w-[80ch] pr-3 pb-3 pl-12 text-pretty">{tip.why}</p>
        </details>
      </div>
      <div className="flex items-center border-t border-line bg-frame p-1.5">
        {(["clean", "rough"] as const).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={rating === name}
            onClick={() => onRate(name)}
            className={`${key} ${name === "rough" ? "-ml-px rounded-r-[3px]" : "rounded-l-[3px]"} aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:bg-none aria-pressed:text-black`}
          >
            {rating === name && <CheckIcon />}
            {name === "clean" ? "Clean" : "Rough"}
          </button>
        ))}
        <button type="button" onClick={onSwitch} className={`${key} ml-auto rounded-[3px]`}>
          <SwitchIcon />
          Switch
        </button>
      </div>
    </section>
  );
}
