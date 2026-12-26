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
    <section aria-label={label} className="flex min-w-0 flex-col px-3 py-2.5 max-md:first:pl-4 max-md:last:pr-4 md:p-5 lg:px-6">
      <h2 className="truncate text-[15px] leading-5 font-semibold md:text-lg md:leading-6" style={{ color: tint }}>
        {song.title}
      </h2>
      <p className="truncate text-xs leading-4 text-ink-dim md:text-[13px] md:leading-5">{song.artists.join(", ")}</p>
      <div className="flex flex-1 items-center justify-center py-1">
        {/* The picture has a soft shadow around the record, so it reaches a little past the padding. */}
        <div className="relative -mx-3 aspect-square w-[min(9.5rem,100%+1.5rem)] shrink-0 bg-[url(/record.webp)] bg-contain md:w-[calc(100%+1.5rem)]">
          <div className="absolute inset-[32%]">
            <Cover song={song} />
          </div>
        </div>
      </div>
      <p className="flex items-baseline gap-1.5 font-mono text-xs text-ink-dim md:text-[13px]">
        <span className="text-[22px] leading-6 font-bold tracking-tight text-ink md:text-[34px] md:leading-9">
          {song.bpm === null ? "?" : Math.round(song.bpm)}
        </span>
        BPM
        <span className="ml-auto text-[13px] font-semibold whitespace-nowrap text-ink md:text-base">{song.key ?? "No key"}</span>
      </p>
    </section>
  );
}
