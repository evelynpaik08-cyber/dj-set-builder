import { useRef } from "react";
import type { Tip } from "@/brain/tips";
import { CheckIcon, MoreIcon, SwitchIcon, UndoIcon } from "./icons";
import { KEY_WORDS, splitNames } from "./splitNames";
import { wordsIn } from "./words";

/** How practice went: it works, or it still needs work. */
export type Rating = "clean" | "rough";

type Props = {
  tip: Tip;
  /** True when the two BPMs are too far apart to mix normally. */
  bigJump: boolean;
  /** Which transition this is, such as "6/13". */
  place: string;
  spot: number;
  /** The two songs as the tip names them, with their colors. */
  songs: { name: string; tint: string }[];
  rating: Rating | undefined;
  onRate: (rating: Rating) => void;
  onSwitch: () => void;
  /** Left out when there is no switch to undo. */
  onUndo?: () => void;
};

const key = "key flex h-11 w-26 items-center justify-center gap-2 text-[15px] max-md:w-24 max-[22.5rem]:w-19 max-[22.5rem]:gap-1.5 md:h-9 md:text-sm";

export function Guide({ tip, bigJump, spot, place, songs, rating, onRate, onSwitch, onUndo }: Props) {
  const switchButton = useRef<HTMLButtonElement>(null);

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
    <section aria-label="Transition" className="flex min-h-0 min-w-0 flex-1 flex-col">
      {/* Longer guides scroll in here on wide screens, so the buttons below never move. */}
      <div className="flex-1 md:min-h-0 md:fade-end md:overflow-y-auto">
        {/* Screen readers hear only which mix is showing, not every step. */}
        <p aria-live="polite" className="sr-only">
          {tip.name}, transition {place}
        </p>
        {/* A new key makes this a new element, so it fades in when the mix changes. */}
        <div key={`${spot} ${tip.mix}`} className="animate-swap">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-[26px] leading-8 font-bold tracking-tight text-balance md:text-3xl md:leading-9">{tip.name}</h2>
            <p className="text-right font-mono text-[13px] text-ink-dim">
              {bigJump && <span className="mr-3 font-sans whitespace-nowrap text-ink">Big BPM jump</span>}
              <span className="sr-only">Transition </span>
              {place}
            </p>
          </div>
          {/* The tip's one-line summary is left out, because it says the same thing as the steps. */}
          <ol className={`mt-4 flex max-w-[86ch] flex-col gap-3 text-base leading-[1.4] text-ink-soft md:mt-1.5 md:gap-1 md:leading-snug [@media(height>=70rem)]:md:mt-3.5 [@media(height>=70rem)]:md:gap-3 [@media(height>=70rem)]:md:text-lg ${tip.steps.length > 3 ? "" : "md:gap-2.5 md:text-[17px]"}`}>
            {tip.steps.map((step, i) => (
              <li key={step} className="flex items-baseline gap-4">
                <span className="w-3 shrink-0 font-mono text-ink-dim">{i + 1}</span>
                <span className="min-w-0 text-pretty wrap-anywhere">{marked(step)}</span>
              </li>
            ))}
          </ol>
          <details
            // Opening it brings it to the top, or the answer could stay out of view.
            onToggle={({ currentTarget }) => {
              if (!currentTarget.open) return;
              const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              currentTarget.scrollIntoView({ block: "nearest", behavior: calm ? "instant" : "smooth" });
            }}
            className="group mt-2 md:mt-1 max-md:scroll-mb-54 scroll-mb-4 max-w-[68ch] text-[15px] leading-snug text-ink-soft">
            <summary className="flex w-fit cursor-pointer list-none items-center gap-4 py-2.5 md:py-1.5 text-ink-dim transition-colors duration-150 hover:text-ink [&::-webkit-details-marker]:hidden">
              <span className="grid w-3 shrink-0 place-items-center">
                <span className="scale-75 transition-transform duration-150 group-open:rotate-90">
                  <MoreIcon />
                </span>
              </span>
              Why, and what the words mean
            </summary>
            <div className="flex flex-col gap-2 pb-3 pl-7">
              <p className="text-pretty">{tip.why}</p>
              <dl className="flex flex-col gap-1.5">
                {wordsIn(tip.steps.join(" ")).map(({ word, meaning }) => (
                  <div key={word}>
                    <dt className="inline font-bold text-ink">{word}: </dt>
                    <dd className="inline">{meaning}</dd>
                  </div>
                ))}
              </dl>
              <p>The rows of beats show how the mix works. They are drawn, not taken from the songs&apos; real sound.</p>
            </div>
          </details>
        </div>
      </div>
      {/* On phones these stay in view, just above the energy bar, until the guide ends. */}
      <div className="flex items-end justify-between pt-2 md:pt-1.5 max-md:sticky max-md:bottom-[calc(55px+0.75rem+max(0.75rem,env(safe-area-inset-bottom)))] max-md:z-10 max-md:-mx-4 max-md:bg-linear-to-t max-md:from-black max-md:from-80% max-md:px-4 max-md:pt-6 max-md:pb-1">
        <div className="flex flex-wrap items-center gap-x-0.5 gap-y-1.5" role="group" aria-labelledby="practice">
          <p id="practice" className="text-[13px] text-ink-dim max-md:w-full md:mr-3">
            Practice
          </p>
          {(["clean", "rough"] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={rating === name}
              title={name === "clean" ? "Clean: it works (C)" : "Rough: practice it more (R)"}
              onClick={() => onRate(name)}
              className={`${key} ${name === "clean" ? "rounded-l" : "rounded-r"} focus-visible:z-10 aria-pressed:bg-ink aria-pressed:font-bold aria-pressed:text-black`}
            >
              {rating === name && <CheckIcon />}
              {name === "clean" ? "Clean" : "Rough"}
            </button>
          ))}
        </div>
        <div className="flex gap-0.5">
          {onUndo && (
            <button
              type="button"
              aria-label="Undo switch"
              title="Undo switch"
              onClick={() => {
                onUndo();
                // This button may go away, so keyboard users move on to the one beside it.
                switchButton.current?.focus();
              }}
              className="key grid w-11 place-items-center rounded-l focus-visible:z-10 md:w-10"
            >
              <UndoIcon />
            </button>
          )}
          <button
            ref={switchButton}
            type="button"
            title="Show another way to mix these two (S)"
            onClick={onSwitch}
            className={`${key} ${onUndo ? "rounded-r" : "rounded"}`}
          >
            <SwitchIcon />
            Switch
          </button>
        </div>
      </div>
    </section>
  );
}
