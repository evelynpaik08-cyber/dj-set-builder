import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { Logo } from "./Logo";

type Props = {
  /** Beside the logo, on the right. */
  header: ReactNode;
  now: ReactNode;
  next: ReactNode;
  /** What goes between the decks, and under them. */
  children: ReactNode;
  /** On phones, leaves out the decks, so there is more room for songs. */
  compact?: boolean;
  /** On computers, leaves out the row under the decks. */
  short?: boolean;
  /** The two current songs' colors. */
  tints?: [string, string];
  /** Extra behavior for the area with the decks, such as swiping. */
  decks?: HTMLAttributes<HTMLElement>;
};

/**
 * The top of every screen: the header, then a deck on each side. On computers there
 * are two rows. The decks are in the first, and the second is as wide as the screen.
 */
export function Stage({ header, now, next, children, compact = false, short = false, tints, decks }: Props) {
  const deck = `min-w-0 md:row-start-1 ${compact ? "max-md:hidden" : ""}`;
  return (
    <div
      className="stage shrink-0"
      style={tints && ({ "--now": tints[0], "--next": tints[1] } as CSSProperties)}
    >
      <header className="flex h-13 items-center justify-between gap-5 px-4 text-[13px] text-white/70 max-[22.5rem]:gap-2.5 max-[22.5rem]:px-3 md:h-11 md:px-6">
        <h1 className="text-ink">
          <Logo />
        </h1>
        <div className="flex min-w-0 items-center gap-3 max-[22.5rem]:gap-2 md:gap-4">{header}</div>
      </header>

      <main
        {...decks}
        className={`grid touch-pan-y grid-cols-2 gap-x-6 px-4 max-[22.5rem]:gap-x-3 pb-4 md:mt-1 md:grid-cols-[var(--side)_minmax(0,1fr)_var(--side)] ${short ? "md:grid-rows-[var(--deck-height)]" : "md:grid-rows-[var(--deck-height)_minmax(var(--words),auto)]"} md:gap-x-(--gutter) md:gap-y-3 md:px-6 md:pb-1`}
      >
        <div className={`${deck} md:col-start-1`}>{now}</div>
        <div className={`${deck} md:col-start-3`}>{next}</div>
        {children}
      </main>
    </div>
  );
}

/** Everything between two empty decks, before there is a set. */
export const Middle = ({ labelledBy, label, children }: { labelledBy?: string; label?: string; children: ReactNode }) => (
  <section
    aria-labelledby={labelledBy}
    aria-label={label}
    className="col-span-2 min-w-0 max-md:pt-4 md:col-span-1 md:col-start-2 md:row-span-2 md:row-start-1"
  >
    {children}
  </section>
);

/** The energy bar and its buttons. On phones it stays at the bottom of the screen, within reach of a thumb. */
export const BottomBar = ({ children }: { children: ReactNode }) => (
  <div className="fixed inset-x-0 bottom-0 z-20 flex shrink-0 items-stretch gap-4 bg-black px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:static md:gap-6 md:px-6 md:pt-3 md:pb-2.5">
    {children}
  </div>
);

/** A small text button for the header. */
export const HeaderButton = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    className="cursor-pointer py-2.5 whitespace-nowrap text-ink underline decoration-white/40 underline-offset-4 transition-colors duration-150 hover:decoration-ink"
  >
    {children}
  </button>
);

/** Opens under the header, from any button whose `popoverTarget` is its id. The browser closes it on a click outside or Escape. */
export const HeaderPanel = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => (
  <section
    id={id}
    popover="auto"
    aria-label={label}
    className="fixed inset-x-4 top-13 bottom-auto m-0 max-h-[calc(100dvh-4.5rem)] w-auto overflow-y-auto rounded bg-key p-4 text-[15px] text-ink-soft md:top-11 md:right-6 md:left-auto md:w-96"
  >
    {children}
  </section>
);
