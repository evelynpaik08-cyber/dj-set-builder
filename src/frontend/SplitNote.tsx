import { useEffect, useState } from "react";
import { UndoIcon } from "./icons";

const SHOWN_FOR = 10_000;

type Props = {
  /** The names of the two songs in each flagged mix that was split up. */
  mixes: [string, string][];
  onUndo: () => void;
  /** Called when it has been on screen long enough. */
  onDone: () => void;
};

/** Says that a move split up a flagged mix, for a few seconds. It waits while the mouse is on it. */
export function SplitNote({ mixes, onUndo, onDone }: Props) {
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held) return;
    const timer = setTimeout(onDone, SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [held, onDone]);

  return (
    <div
      onPointerEnter={({ pointerType }) => setHeld(pointerType === "mouse")}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 mx-auto flex w-fit animate-arrive items-center gap-3 rounded bg-ink py-1.5 pr-1.5 pl-4 text-[15px] leading-5 text-black shadow-[0_10px_30px_#000c] md:bottom-5 md:gap-5"
    >
      <p>
        {mixes.length > 1 ? (
          `You split up ${mixes.length} flagged mixes.`
        ) : (
          <>
            You split up a flagged mix: <b>{mixes[0][0]}</b> into <b>{mixes[0][1]}</b>
          </>
        )}
      </p>
      <button
        type="button"
        onClick={onUndo}
        className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-sm bg-black px-3.5 text-sm font-bold text-ink transition-[background-color,scale] duration-150 hover:bg-key-high focus-visible:outline-black active:scale-97 md:h-8.5"
      >
        <UndoIcon />
        Undo
      </button>
    </div>
  );
}
