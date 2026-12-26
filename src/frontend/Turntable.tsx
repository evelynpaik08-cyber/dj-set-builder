import type { Song } from "@/shared/song";
import { Cover } from "./Cover";

type Props = {
  song: Song;
  /** Which side this is: the song playing now, or the one coming next. */
  tag: "Now" | "Next";
  tint: string;
  /** What the BPM feels like after the song before it, when it matches at half or double time. */
  feltBpm?: number | null;
  /** Which way the record just turned: 1 forward, -1 back, 0 when nothing has moved yet. */
  turn: number;
};

/**
 * One deck: a record lying straight on the stage, with its details around it.
 *
 * When the song changes, the record turns and settles. Only its marks move. The
 * light on it stays where it is, as on a real record, and so does the cover,
 * because Spotify's rules don't allow moving album covers.
 */
export function Turntable({ song, tag, tint, feltBpm, turn }: Props) {
  return (
    <section aria-label={`Playing ${tag.toLowerCase()}`} className={"flex min-w-0 flex-col"}>
      <div
        key={song.id}
        className="animate-arrive"
        style={{ "--from": `${turn * 1.25}rem` } as React.CSSProperties}
      >
        <h2 title={song.title} className="line-clamp-2 text-base text-balance leading-5 font-bold md:line-clamp-1 md:text-xl md:leading-7">{song.title}</h2>
        <div className="flex items-baseline justify-between gap-3 text-[13px] leading-5 text-white/75">
          <p className="truncate md:text-[15px]">{song.artists.join(", ")}</p>
          <p>{tag}</p>
        </div>
      </div>
      <div className="grid flex-1 place-items-center content-end py-1.5 md:py-0">
        {/* The picture has a soft shadow around the record, so it reaches a little past the text. */}
        <div className="relative -mx-2 aspect-square w-[min(6rem,100%+1rem)] bg-[url(/record.webp)] bg-contain md:-mx-3 md:w-[min(100%+1.5rem,var(--deck-height)-6.25rem)]">
          <div
            key={song.id}
            className={`absolute inset-0 bg-[url(/record-turn.webp)] bg-contain ${turn ? "animate-cue" : ""}`}
            style={{ "--from": `${-110 * turn}deg` } as React.CSSProperties}
          />
          <div className="absolute inset-[32%]">
            {song.link ? (
              <a href={song.link} target="_blank" rel="noreferrer" aria-label={`Listen to ${song.title} on Spotify`} title="Listen on Spotify" className="block size-full">
                <Cover song={song} />
              </a>
            ) : (
              <Cover song={song} />
            )}
          </div>
        </div>
      </div>
      <p key={`${song.id} numbers`} className="relative flex animate-swap items-baseline justify-between font-mono whitespace-nowrap">
        {/* In the empty corner beside the record, so the numbers under every song stay lined up. */}
        {feltBpm && (
          <span className="absolute bottom-full left-0 font-sans text-[12px] leading-3.5 text-white/75 md:text-[13px] md:leading-4">
            Feels
            <br />
            like <span className="font-mono text-ink">{Math.round(feltBpm)}</span>
          </span>
        )}
        <span className="text-2xl leading-7 font-bold md:text-4xl md:leading-10">
          {song.bpm === null ? "?" : Math.round(song.bpm)}
          <span className="ml-1.5 text-[11px] font-normal text-white/75 md:text-[13px]">BPM</span>
        </span>
        <span className="text-[13px] md:text-lg" style={{ color: tint }}>
          {song.key ?? "No key"}
        </span>
      </p>
    </section>
  );
}
