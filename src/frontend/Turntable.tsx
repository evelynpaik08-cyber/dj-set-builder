import type { Song } from "@/shared/song";
import { Cover } from "./Cover";

type Props = {
  song: Song;
  /** What a screen reader calls this side. */
  label: string;
  tint: string;
};

export function Turntable({ song, label, tint }: Props) {
  return (
    <section
      aria-label={label}
      className="flex min-w-0 flex-col rounded-[3px] border-[1.5px] bg-black"
      style={{ borderColor: `color-mix(in oklab, ${tint} 75%, #000)` }}
    >
      <div className="border-b border-line px-2 py-1.5 md:px-3 md:py-2">
        <h2 className="truncate text-base leading-5 md:text-xl md:leading-6" style={{ color: tint }}>
          {song.title}
        </h2>
        <p className="truncate text-[13px] leading-4 text-ink-soft md:text-sm md:leading-5">{song.artists.join(", ")}</p>
      </div>
      <div className="flex flex-1 items-center justify-center py-1">
        <div className="relative aspect-square w-[min(9.5rem,100%)] shrink-0 bg-[url(/record.webp)] bg-contain md:w-full xl:w-[19rem]">
          <div className="absolute inset-[32%]">
            <Cover song={song} />
          </div>
        </div>
      </div>
      <p className="grid grid-cols-[1fr_1fr] divide-x max-md:grid-cols-[auto_1fr] divide-line border-t border-line text-ink">
        <span className="flex items-baseline gap-1 px-2 py-1 text-[11px] text-ink-dim md:px-3 md:py-1.5 md:text-xs">
          <span className="text-2xl leading-7 text-ink md:text-[32px] md:leading-9">{song.bpm === null ? "?" : Math.round(song.bpm)}</span>
          BPM
        </span>
        <span className="flex items-center px-2 text-[15px] whitespace-nowrap max-[360px]:text-[13px] md:px-3 md:text-xl">{song.key ?? "No key"}</span>
      </p>
    </section>
  );
}
