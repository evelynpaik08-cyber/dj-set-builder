import { useEffect, useRef } from "react";
import type { Song } from "@/shared/song";
import { SongChoices } from "./SongChoices";

type Props = {
  /** The best fits for this spot, best first. */
  options: Song[];
  onSwap: (song: Song) => void;
  onCancel: () => void;
};

/** Opened under a song's row: songs from the playlist that would fit there instead. */
export function SwapSong({ options, onSwap, onCancel }: Props) {
  const heading = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    // The whole row, so the song being swapped stays in view.
    heading.current?.closest("li")?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <div
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel();
      }}
      className="relative px-4 pt-2 pb-3 text-[15px] text-ink-soft md:pl-32"
    >
      <p ref={heading} tabIndex={-1} className="text-pretty outline-none">
        {options.length > 0
          ? "These fit best here, going by BPM, key, energy and sound."
          : "Every song that could go here is already in the set. Add more under New set."}
      </p>
      <SongChoices label="Songs to swap in" songs={options} action="Swap" onChoose={onSwap} />
      <button
        type="button"
        onClick={onCancel}
        className="mt-1 h-11 cursor-pointer transition-colors duration-150 hover:text-ink md:h-8"
      >
        Cancel
      </button>
    </div>
  );
}
