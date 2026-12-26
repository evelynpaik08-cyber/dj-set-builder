import type { ReactNode } from "react";
import type { Tip } from "@/brain/tips";
import { CleanIcon, RoughIcon, SwitchIcon } from "./icons";

/** How practice went: it works, or it still needs work. */
export type Rating = "clean" | "rough";

type PadProps = {
  icon: ReactNode;
  children: string;
  onClick: () => void;
  /** Lit pads stay on. Leave it out for a pad that only does something once. */
  lit?: boolean;
};

function Pad({ icon, children, onClick, lit }: PadProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={lit}
      className={`flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border font-medium transition-[background-color,border-color,transform] duration-150 active:translate-y-px ${
        lit
          ? "border-accent bg-accent text-deck"
          : "border-groove bg-panel hover:bg-panel-high"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

type Props = {
  tip: Tip;
  /** Such as "3 of 13". */
  place: string;
  rating: Rating | undefined;
  onRate: (rating: Rating) => void;
  onSwitch: () => void;
};

export function Guide({ tip, place, rating, onRate, onSwitch }: Props) {
  return (
    <section aria-label="Transition" className="flex min-w-0 flex-col">
      {/* Leaves room for the longest tips on wide screens, so the pads stay in one place. */}
      <div aria-live="polite" className="flex-1 lg:min-h-[21rem]">
        <p className="text-sm text-ink-soft tabular-nums lg:text-base">Transition {place}</p>
        <h2 className="mt-1 text-3xl leading-tight font-semibold text-balance lg:text-4xl">{tip.name}</h2>
        <p className="mt-2 text-lg leading-snug text-pretty lg:text-xl">{tip.line}</p>
        <ol className="mt-5 max-w-[60ch] space-y-2.5 leading-snug lg:text-lg lg:leading-snug">
          {tip.steps.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="w-4 shrink-0 font-medium text-ink-soft tabular-nums">{i + 1}</span>
              <span className="text-pretty">{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-5 max-w-[60ch] text-pretty text-ink-soft">
          <span className="font-medium text-ink">Why:</span> {tip.why}
        </p>
      </div>
      <div className="mt-6 flex gap-2.5">
        <Pad icon={<CleanIcon />} lit={rating === "clean"} onClick={() => onRate("clean")}>
          Clean
        </Pad>
        <Pad icon={<RoughIcon />} lit={rating === "rough"} onClick={() => onRate("rough")}>
          Rough
        </Pad>
        <Pad icon={<SwitchIcon />} onClick={onSwitch}>
          Switch
        </Pad>
      </div>
    </section>
  );
}
