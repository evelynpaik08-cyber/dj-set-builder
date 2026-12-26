import type { Song } from "@/shared/song";
import { Cover } from "./Cover";

type Props = {
  song: Song;
  /** Which side this is: the song playing now, or the one coming next. */
  tag: "Now" | "Next";
  tint: string;
};

/** One deck: a record lying straight on the stage, with its details around it. */
export function Turntable({ song, tag, tint }: Props) {
  return (
    <section aria-label={`Playing ${tag.toLowerCase()}`} className="flex min-w-0 flex-col">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="truncate text-base leading-5 font-bold md:text-xl md:leading-7">{song.title}</h2>
        <p className="text-[13px] text-white/70 max-md:hidden">{tag}</p>
      </div>
      <p className="truncate text-[13px] leading-5 text-white/70 md:text-[15px]">{song.artists.join(", ")}</p>
      <div className="grid flex-1 place-items-center py-2">
        {/* The picture has a soft shadow around the record, so it reaches a little past the text. */}
        <div className="relative -mx-2 aspect-square w-[min(11rem,100%+1rem)] bg-[url(/record.webp)] bg-contain md:-mx-3 md:w-[calc(100%+1.5rem)]">
          <div className="absolute inset-[32%]">
            <Cover song={song} />
          </div>
        </div>
      </div>
      <p className="flex items-baseline justify-between font-mono whitespace-nowrap">
        <span className="text-2xl leading-7 font-bold md:text-4xl md:leading-10">
          {song.bpm === null ? "?" : Math.round(song.bpm)}
          <span className="ml-1.5 text-[11px] font-normal text-white/70 md:text-[13px]">BPM</span>
        </span>
        <span className="text-[13px] md:text-lg" style={{ color: tint }}>
          {song.key ?? "No key"}
        </span>
      </p>
    </section>
  );
}
