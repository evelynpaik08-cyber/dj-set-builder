import { type ReactNode, useEffect, useRef, useState } from "react";
import { type StepGroup, stepGroups } from "@/brain/stepGroups";
import type { Tip } from "@/brain/tips";
import { BeatRows } from "./BeatRows";
import { CheckIcon, MoreIcon, SwitchIcon, UndoIcon } from "./icons";
import { placeWords } from "./placeWords";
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
  songs: { id: string; name: string; tint: string }[];
  onSwitch: () => void;
  /** Left out when there is no switch to undo. */
  onUndo?: () => void;
  /** What to do about this mix, shown under the steps on phones. */
  children: ReactNode;
};

const key = "key flex h-11 items-center justify-center gap-2 px-4 text-[15px] max-[22.5rem]:gap-1.5 max-[22.5rem]:px-3 md:h-9 md:text-sm";

// Used to guess how many lines a step takes, on a screen 1440 pixels wide.
const PICTURE_WIDTH = 870;
const LETTER_WIDTH = 7.7;
const LINES = 5;

/** The smallest share of the picture's width where a group's words fit under it. */
function roomFor({ title, steps }: StepGroup) {
  const lines = (share: number) =>
    steps.reduce((sum, { text }) => sum + Math.ceil(text.length / ((share * PICTURE_WIDTH - 14) / LETTER_WIDTH)), 0);
  let share = Math.max(0.16, (title.length * 9.5 + 34) / PICTURE_WIDTH);
  while (share < 0.6 && lines(share) > LINES) share += 0.01;
  return share;
}

/** On phones, a number needs enough room for a finger. */
const NUMBER_WIDTH = 0.11;

const percent = (share: number) => `${share * 100}%`;
/** A share of the picture's width, measured from the edge of the screen's content. */
const across = (share: number) => `calc(var(--edge) + (100% - 2 * var(--edge)) * ${share.toFixed(4)})`;

/** The mix between the two decks: its name, its beats, and its steps hanging from the beats. */
export function Guide({ tip, bigJump, spot, place, songs, onSwitch, onUndo, children }: Props) {
  const switchButton = useRef<HTMLButtonElement>(null);
  const mix = `${spot} ${tip.mix}`;
  /** Phones show one group of steps at a time. A new mix starts at its first. */
  const [reading, setReading] = useState({ mix, group: 0 });
  const chosen = reading.mix === mix ? reading.group : 0;

  const groups = stepGroups(tip);
  const { beats } = tip.shape;
  const before = groups.filter((group) => group.when === "before");
  const on = groups.filter((group) => group.when === "on");
  const anytime = groups.filter((group) => group.when === "anytime");
  const atOf = ({ beat = 0 }: StepGroup) => beat / beats;

  const places = placeWords(
    on.map((group) => ({ at: atOf(group), needs: roomFor(group) })),
    // With nothing to do before the mix, words can also use the room under the first record.
    { from: before.length ? 0 : -0.28, widest: 0.5 },
  );
  const numbers = placeWords(
    groups.map((group) => ({ at: group.when === "on" ? atOf(group) : group.when === "before" ? 0 : 1 - NUMBER_WIDTH, needs: NUMBER_WIDTH })),
    { gap: 0 },
  );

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

  const words = (group: StepGroup) => (
    <>
      <h3 className="text-2xl leading-8 font-bold md:text-lg md:leading-6">
        <span className="mr-2 font-mono font-normal text-ink-dim max-md:hidden">{group.steps[0].number}</span>
        {group.title}
      </h3>
      {group.steps.map(({ number, text }, i) => (
        <p key={number} className="mt-1 text-[17px] leading-6 text-pretty wrap-anywhere text-ink-soft md:mt-0.5 md:text-[13.5px] md:leading-4.5 min-[72rem]:text-[15px] min-[72rem]:leading-5 min-[86rem]:text-[15.5px] min-[86rem]:leading-5.25">
          {i > 0 && <span className="mr-2 font-mono text-ink-dim">{number}</span>}
          {marked(text)}
        </p>
      ))}
    </>
  );
  const shownOnPhone = (group: StepGroup) => (group === groups[chosen] ? "" : "max-md:hidden");

  const lineAt = (group: StepGroup) => ({ at: atOf(group), lit: group === groups[chosen] });
  const next = on[on.indexOf(groups[chosen]) + 1];

  return (
    <>
      <section aria-label="Transition" className="col-span-2 flex min-w-0 flex-col max-md:pt-1 md:col-span-1 md:col-start-2 md:row-start-1">
        {/* Screen readers hear only which mix is showing, not every step. */}
        <p aria-live="polite" className="sr-only">
          {tip.name}, transition {place}
        </p>
        {/* Switch is at the far end, so it stays put when the mix's name gets longer or shorter. */}
        <div className="flex h-17 items-center gap-3 md:mb-3 md:h-11">
          <div key={mix} className="flex min-w-0 flex-1 animate-swap flex-wrap items-baseline gap-x-4">
            <h2 className="text-[25px] leading-7 font-bold tracking-tight max-[22.5rem]:text-[21px] md:text-2xl min-[72rem]:text-3xl">{tip.name}</h2>
            <p className="font-mono text-[13px] leading-4 whitespace-nowrap text-ink-dim">
              <span className="sr-only">Transition </span>
              {place}
              {bigJump && <span className="ml-3 font-sans text-ink">Big BPM jump</span>}
            </p>
          </div>
          <div className="flex shrink-0 gap-0.5">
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
        <BeatRows
          shape={tip.shape}
          songs={[songs[0].id, songs[1].id]}
          computer={on.map((group, i) => ({ ...lineAt(group), place: places[i] }))}
          phone={on.map((group) => ({ ...lineAt(group), place: numbers[groups.indexOf(group)] }))}
          focus={{
            before: { from: 0, to: atOf(on[0]) },
            on: { from: atOf(groups[chosen]), to: next ? atOf(next) : 1 },
            anytime: { from: 0, to: 1 },
          }[groups[chosen].when]}
        />
      </section>

      <section aria-label="Steps" className="col-span-2 min-w-0 md:col-span-3 md:row-start-2">
        <div className="relative -mx-4 mt-3 h-11 font-mono md:hidden" role="group" aria-label="Pick a step">
          {groups.map((group, i) => (
            <button
              key={group.steps[0].number}
              type="button"
              aria-pressed={i === chosen}
              aria-label={`Step ${group.steps[0].number}: ${group.title}`}
              onClick={() => setReading({ mix, group: i })}
              className={`absolute inset-y-0 -ml-px cursor-pointer px-2.5 text-base focus-visible:-outline-offset-2 ${numbers[i].side === "left" ? "text-right" : "text-left"} ${group.when === "on" ? (numbers[i].side === "left" ? "border-r-2" : "border-l-2") : "first:pl-4"} ${i === chosen ? "border-ink font-bold text-ink" : "border-white/40 text-ink-dim"}`}
              style={{ left: percent(numbers[i].start), width: percent(numbers[i].end - numbers[i].start) }}
            >
              {group.steps[0].number}
            </button>
          ))}
        </div>

        {/* A new key makes this a new element, so it fades in when the mix changes. */}
        <div key={mix} className="relative animate-swap md:h-full">
          <ol className="max-md:min-h-46 max-md:pt-4">
            {before.map((group) => {
              const long = group.steps.reduce((sum, { text }) => sum + text.length, 0) > 150;
              return (
                <li
                  key={group.title}
                  className={`md:absolute md:inset-y-0 md:left-0 md:overflow-y-auto ${shownOnPhone(group)}`}
                  style={{ "--room": `min(${long ? "24rem" : "var(--side)"}, ${across(places[0].start)} - 1.25rem)` } as React.CSSProperties}
                >
                  <div className="md:w-(--room)">{words(group)}</div>
                </li>
              );
            })}
            {on.map((group, i) => (
              <li
                key={group.title}
                className={`md:absolute md:inset-y-0 md:left-(--left) md:w-(--width) md:overflow-y-auto md:border-ink ${places[i].side === "left" ? "md:mr-px md:border-r-2 md:pr-3.5 md:text-right" : "md:-ml-px md:border-l-2 md:pl-3"} ${shownOnPhone(group)}`}
                style={{
                  "--left": across(places[i].start),
                  "--width": `calc((100% - 2 * var(--edge)) * ${(places[i].end - places[i].start).toFixed(4)}${places[i].side === "left" ? " + 1px" : ""})`,
                } as React.CSSProperties}
              >
                {words(group)}
              </li>
            ))}
            <li className="contents">
              <div className="flex flex-col md:absolute md:inset-y-0 md:right-0 md:w-(--side) md:gap-2">
                {anytime.map((group) => (
                  <div key={group.title} className={shownOnPhone(group)}>
                    {words(group)}
                  </div>
                ))}
                <Why tip={tip} />
              </div>
            </li>
          </ol>
        </div>
        <div className="flex pt-4 md:hidden">{children}</div>
      </section>
    </>
  );
}

/** Why this mix fits, and its DJ words in plain English. On computers it opens over the song list. */
function Why({ tip }: { tip: Tip }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDetailsElement>(null);

  // On computers it covers other things, so a click anywhere else or Escape closes it.
  useEffect(() => {
    if (!open) return;
    const leave = (event: Event) => {
      const away = event instanceof KeyboardEvent ? event.key === "Escape" : !box.current?.contains(event.target as Node);
      if (away && box.current && window.matchMedia("(min-width: 56rem)").matches) box.current.open = false;
    };
    window.addEventListener("pointerdown", leave);
    window.addEventListener("keydown", leave);
    return () => {
      window.removeEventListener("pointerdown", leave);
      window.removeEventListener("keydown", leave);
    };
  }, [open]);

  return (
    <details ref={box} onToggle={({ currentTarget }) => setOpen(currentTarget.open)} className="group relative text-[15px] leading-snug text-ink-soft max-md:order-last max-md:mt-2 md:text-sm">
      <summary className="flex w-fit cursor-pointer list-none items-center gap-2.5 py-2.5 text-ink-dim transition-colors duration-150 hover:text-ink md:py-0.5 [&::-webkit-details-marker]:hidden">
        <span className="scale-75 transition-transform duration-150 group-open:rotate-90">
          <MoreIcon />
        </span>
        Why, and what the words mean
      </summary>
      <div className="flex flex-col gap-2 pb-3 md:absolute md:top-full md:right-0 md:z-40 md:mt-2 md:max-h-[50dvh] md:w-96 md:overflow-y-auto md:rounded md:bg-key md:p-4">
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
  );
}

/** Says how practice went. */
export function Practice({ rating, onRate }: { rating: Rating | undefined; onRate: (rating: Rating) => void }) {
  return (
    <div className="flex items-center gap-x-0.5" role="group" aria-label="Practice">
      {(["clean", "rough"] as const).map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={rating === name}
          title={name === "clean" ? "Clean: it works (C)" : "Rough: practice it more (R)"}
          onClick={() => onRate(name)}
          className={`${key} w-24 ${name === "clean" ? "rounded-l" : "rounded-r"} focus-visible:z-10 aria-pressed:bg-ink aria-pressed:font-bold aria-pressed:text-black`}
        >
          {rating === name && <CheckIcon />}
          {name === "clean" ? "Clean" : "Rough"}
        </button>
      ))}
    </div>
  );
}
