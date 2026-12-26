import type { CSSProperties } from "react";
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
  const felt = feltBpm && (
    <>
      Feels like <span className="font-mono text-ink">{Math.round(feltBpm)}</span>
    </>
  );
  return (
    <section aria-label={`Playing ${tag.toLowerCase()}`} className={`deck ${tag === "Next" ? "deck-next" : ""}`}>
      <div
        key={song.id}
        className="deck-name animate-arrive"
        style={{ "--from": `${turn * 1.25}rem` } as CSSProperties}
      >
        <h2 title={song.title} className="truncate text-[15px] leading-5 font-bold md:text-xl md:leading-6.5">{song.title}</h2>
        <div className="flex items-baseline gap-3 text-[13px] leading-4.5 text-white/75 md:justify-between md:text-[15px] md:leading-5">
          <p className={`min-w-0 truncate max-md:flex-1 ${felt ? "max-md:hidden" : ""}`}>{song.artists.join(", ")}</p>
          {/* Phones have one line here, and the list has the artist too. */}
          {felt && <p className="flex-1 md:hidden">{felt}</p>}
          <p className="text-[13px] max-md:hidden">{tag}</p>
        </div>
      </div>
      <div className="deck-record">
        <div
          key={song.id}
          className={`absolute inset-0 bg-[url(/record-turn.webp)] bg-contain ${turn ? "animate-cue" : ""}`}
          style={{ "--from": `${-110 * turn}deg` } as CSSProperties}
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
      <p key={`${song.id} numbers`} className="deck-numbers animate-swap">
        {/* In the empty corner beside the record, so the numbers under both songs stay lined up. */}
        {felt && <span className="absolute bottom-full left-0 w-min font-sans text-[13px] leading-4 text-white/75 max-md:hidden">{felt}</span>}
        <span className="text-lg leading-5 font-bold md:text-[2.125rem] md:leading-9.5">{song.bpm === null ? "?" : Math.round(song.bpm)}</span>
        <span className="text-[11px] text-white/75 max-md:sr-only md:text-[13px]">BPM</span>
        <span className="text-xs max-[22.5rem]:text-[11px] md:ml-auto md:text-[17px]" style={{ color: tint }}>
          {song.key ?? "No key"}
        </span>
      </p>
    </section>
  );
}
