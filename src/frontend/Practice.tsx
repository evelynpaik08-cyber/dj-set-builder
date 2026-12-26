import { type CSSProperties, useEffect, useRef } from "react";
import { songNames, type Tip } from "@/brain/tips";
import type { Song } from "@/shared/song";
import { Cover } from "./Cover";
import { ArrowIcon, CheckIcon, FlagIcon } from "./icons";
import { Middle } from "./Stage";

/** One flagged mix. */
export type PracticeMix = { pair: string; from: Song; to: Song; tip: Tip; nailed: boolean; tint: string };

const bpm = (song: Song) => (song.bpm === null ? "?" : Math.round(song.bpm));

/** Moves the keyboard to a heading when it appears, because the button that was pressed is gone. */
function useArrival() {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return heading;
}

type ListProps = {
  mixes: PracticeMix[];
  /** The one on the decks. Missing once practice is finished. */
  current?: number;
  onPick: (mix: number) => void;
  onLeave: () => void;
};

/** While practicing, this takes the place of the song list. */
export function PracticeList({ mixes, current, onPick, onLeave }: ListProps) {
  const heading = useArrival();
  const finished = current === undefined;
  return (
    <section aria-labelledby="practice">
      <div className="flex min-h-11 items-center justify-between gap-3 bg-black px-4 pb-2 md:sticky md:top-0 md:z-10 md:min-h-9 md:px-6 md:pb-1">
        <h2 id="practice" ref={finished ? undefined : heading} tabIndex={-1} className="text-[15px] font-bold outline-none">
          {finished ? "How it went" : mixes.length === 1 ? "Practicing 1 flagged mix" : `Practicing ${mixes.length} flagged mixes`}
        </h2>
        {!finished && (
          <button type="button" onClick={onLeave} className="key flex h-11 shrink-0 items-center gap-2 rounded px-3 text-[15px] md:h-7 md:px-2.5 md:text-[13px]">
            <span className="rotate-180">
              <ArrowIcon />
            </span>
            Back to the set
          </button>
        )}
      </div>
      <ol className="pb-1">
        {mixes.map(({ pair, from, to, tip, nailed, tint }, i) => (
          <li
            key={pair}
            aria-current={i === current ? "true" : undefined}
            className={`relative grid h-17 grid-cols-[1.5rem_5.25rem_minmax(0,1fr)] items-center gap-3 px-4 text-[15px] md:h-11 md:grid-cols-[1.5rem_4.25rem_minmax(0,5fr)_minmax(0,2fr)_7.5rem_6rem] md:px-6 ${finished ? "" : "hover:bg-key"}`}
            style={i === current ? { backgroundColor: `color-mix(in oklab, ${tint} 28%, #000)` } : undefined}
          >
            <span className={`grid place-items-center ${nailed ? "text-ink-dim" : "text-ink"}`}>{nailed ? <CheckIcon /> : <FlagIcon />}</span>
            <span className="flex gap-1">
              {[from, to].map((song) => (
                <span key={song.id} className="size-10 md:size-8">
                  <Cover song={song} />
                </span>
              ))}
            </span>
            <span className="min-w-0">
              <Titles from={from} to={to} dim={nailed} onPick={finished ? undefined : () => onPick(i)} />
              <span className="block truncate text-[13px] leading-4.5 text-ink-dim md:hidden">
                {tip.name}
                {nailed && ", nailed"}
              </span>
            </span>
            <span className="truncate text-ink-soft max-md:hidden">{tip.name}</span>
            <span className="flex items-center gap-2 font-mono text-[13px] text-ink-soft max-md:hidden">
              {bpm(from)} <ArrowIcon /> {bpm(to)}
              <span className="sr-only"> BPM</span>
            </span>
            <span className={`text-right text-[13px] max-md:hidden ${nailed ? "text-ink-dim" : ""}`}>{nailed ? "Nailed it" : "Needs work"}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The two songs' names. While practicing, a click anywhere on the row goes to that mix. */
function Titles({ from, to, dim, onPick }: { from: Song; to: Song; dim: boolean; onPick?: () => void }) {
  const names = (
    <>
      <span className="truncate" title={from.title}>{from.title}</span>
      <span className="shrink-0 text-ink-dim max-md:hidden">
        <ArrowIcon />
      </span>
      <span className="sr-only"> into </span>
      <span className="truncate" title={to.title}>{to.title}</span>
    </>
  );
  const look = `flex w-full min-w-0 leading-5 max-md:flex-col md:items-center md:gap-3 ${dim ? "text-ink-dim" : ""}`;
  if (!onPick) return <span className={look}>{names}</span>;
  return (
    <button
      type="button"
      onClick={onPick}
      className={`${look} cursor-pointer text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ink`}
    >
      {names}
    </button>
  );
}

type FinishedProps = { mixes: PracticeMix[]; onAgain: () => void; onLeave: () => void };

/** Between two empty decks, once every flagged mix has had a turn. */
export function PracticeFinished({ mixes, onAgain, onLeave }: FinishedProps) {
  const heading = useArrival();
  const left = mixes.filter((mix) => !mix.nailed);
  const nailed = mixes.length - left.length;
  const button = "h-12 cursor-pointer rounded px-5 text-base font-bold whitespace-nowrap max-md:flex-1 max-md:px-2.5 md:h-11";
  return (
    <Middle labelledBy="finished">
      <div className="flex flex-col justify-center md:h-(--deck-height)">
        <h2 id="finished" ref={heading} tabIndex={-1} className="text-4xl leading-10 font-bold tracking-tight text-balance outline-none md:text-[2.75rem] md:leading-12 min-[86rem]:text-[3.375rem] min-[86rem]:leading-14.5">
          {left.length === 0 ? (nailed === 1 ? "Nailed it." : `All ${nailed} nailed.`) : `${nailed ? `${nailed} nailed. ` : ""}${left.length} to go.`}
        </h2>
        <p className="mt-2 mb-5 text-[17px] leading-6 text-pretty text-ink-soft md:text-lg">
          {left.length === 0
            ? "Nothing in this set is flagged anymore."
            : left.length === 1
              ? `${left[0].tip.name} into ${songNames(left[0].from, left[0].to)[1]} still needs work.`
              : "Those still have their flags."}
        </p>
        <div className="flex gap-2">
          {left.length > 0 && (
            <button type="button" onClick={onAgain} className={`${button} bg-ink text-black transition-[background-color,scale] duration-150 hover:bg-ink-soft active:scale-97`}>
              {left.length === 1 ? "Practice it again" : `Practice ${left.length} again`}
            </button>
          )}
          <button type="button" onClick={onLeave} className={`${button} key`}>
            Back to the set
          </button>
        </div>
      </div>
    </Middle>
  );
}

type AnswerProps = {
  tint: string;
  onNotYet: () => void;
  onNailedIt: () => void;
};

/** Both go on to the next flagged mix. Only the second takes the flag off. */
export const PracticeAnswers = ({ tint, onNotYet, onNailedIt }: AnswerProps) => (
  <>
    <button type="button" title="Keep the flag and go on" onClick={onNotYet} className="key rounded px-6 text-[17px] font-bold whitespace-nowrap max-md:flex-1 max-md:px-2">
      Not yet
    </button>
    <button
      type="button"
      title="Take the flag off and go on"
      onClick={onNailedIt}
      className="flex min-w-36 cursor-pointer items-center justify-center gap-2 rounded bg-(--next) px-4 text-[17px] font-bold whitespace-nowrap text-black transition-[background-color,filter,scale] duration-150 hover:brightness-110 active:scale-97 active:brightness-90 max-md:min-w-0 max-md:flex-1 max-md:px-2"
      style={{ "--next": tint } as CSSProperties}
    >
      <CheckIcon />
      Nailed it
    </button>
  </>
);
