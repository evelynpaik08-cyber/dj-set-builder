import type { Song } from "@/shared/song";
import { Cover } from "./Cover";

type Props = {
  song: Song;
  /** Which side this is: the song playing now, or the one coming next. */
  tag: "Now" | "Next";
  tint: string;
};

/**
 * One deck. On wide screens the name, BPM and key share a strip along the top,
 * like DJ software. Phones have no room for that, so BPM and key go underneath.
 */
export function Turntable({ song, tag, tint }: Props) {
  return (
    <section
      aria-label={`Playing ${tag.toLowerCase()}`}
      className="grid min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr_auto] rounded-[3px] border bg-black md:grid-cols-[minmax(0,1fr)_auto] md:grid-rows-[auto_1fr]"
      style={{ borderColor: tint }}
    >
      <div className="flex min-w-0 border-b border-line">
        <p
          className="grid w-6 shrink-0 place-items-center text-[11px] font-bold tracking-wider text-black uppercase md:w-7 md:text-xs"
          style={{ backgroundColor: tint }}
        >
          <span className="rotate-180 [writing-mode:vertical-rl]">{tag}</span>
        </p>
        <div className="min-w-0 px-2 py-1.5">
          <h2 className="truncate text-[15px] leading-5">{song.title}</h2>
          <p className="truncate text-[13px] leading-[18px] text-ink-dim">{song.artists.join(", ")}</p>
        </div>
      </div>
      <p className="flex items-baseline justify-between px-2 py-1 font-mono text-[13px] whitespace-nowrap max-md:order-last max-md:border-t max-md:border-line md:flex-col md:items-end md:justify-center md:border-b md:border-line md:py-0">
        <span className="text-xl leading-6 font-bold">
          {song.bpm === null ? "?" : Math.round(song.bpm)}
          <span className="ml-1 text-[11px] font-normal text-ink-dim">BPM</span>
        </span>
        <span className="leading-[18px]">{song.key ?? "No key"}</span>
      </p>
      <div className="grid place-items-center py-1 md:col-span-2">
        <div className="relative aspect-square w-[min(9.5rem,100%)] bg-[url(/record.webp)] bg-contain md:w-full xl:w-[20rem]">
          <div className="absolute inset-[32%]">
            <Cover song={song} />
          </div>
        </div>
      </div>
    </section>
  );
}
