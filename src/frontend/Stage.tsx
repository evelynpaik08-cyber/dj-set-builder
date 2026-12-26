import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { Logo } from "./Logo";

type Props = {
  /** Beside the logo, on the right. */
  header: ReactNode;
  beats: ReactNode;
  now: ReactNode;
  next: ReactNode;
  /** What goes between the decks. */
  children: ReactNode;
  /** On phones, leaves out the beats and decks, so there is more room for songs. */
  compact?: boolean;
  /** The two current songs' colors. */
  tints?: [string, string];
  /** Extra behavior for the area with the decks, such as swiping. */
  decks?: HTMLAttributes<HTMLElement>;
};

/** The top of every screen: the header, two rows of beats, and two decks with something in the middle. */
export function Stage({ header, beats, now, next, children, compact = false, tints, decks }: Props) {
  const roomy = compact ? "max-md:hidden" : "contents";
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

      <div className={compact ? "max-md:hidden" : undefined}>{beats}</div>

      <main
        {...decks}
        className="grid touch-pan-y grid-cols-2 gap-x-8 px-4 pb-5 max-md:pt-3 md:mt-2 md:h-(--deck-height) md:grid-cols-[11rem_minmax(0,1fr)_11rem] md:grid-rows-[minmax(0,1fr)] md:px-6 md:pb-2 min-[72rem]:grid-cols-[13rem_minmax(0,1fr)_13rem] min-[72rem]:gap-x-10 xl:grid-cols-[16rem_minmax(0,1fr)_16rem] xl:gap-x-12"
      >
        <div className={`${roomy} md:contents`}>{now}</div>
        <div className="col-span-2 row-start-2 flex min-w-0 max-md:pt-2 md:col-span-1 md:col-start-2 md:row-start-1">{children}</div>
        <div className={`${roomy} md:contents`}>{next}</div>
      </main>
    </div>
  );
}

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
