import { useState } from "react";
import type { Tip } from "@/brain/tips";
import type { Song } from "@/shared/song";
import { setListText, spotifyLinks } from "./setList";
import { SpotifyMark } from "./Spotify";

const button =
  "h-11 w-full cursor-pointer rounded bg-ink font-bold text-black transition-[background-color,scale] duration-150 hover:bg-ink-soft active:scale-97 disabled:scale-100 disabled:cursor-default disabled:bg-key-high disabled:text-ink-soft";

type Props = { songs: Song[]; tips: Record<string, Tip> };

/** A header button that opens the ways to take a set out of Segwave. */
export function CopySet({ songs, tips }: Props) {
  /** What was copied last. If the set changes, it no longer matches, so the buttons go back to normal. */
  const [copied, setCopied] = useState<string>();
  /** The text a browser refused to copy, to be copied by hand. */
  const [refused, setRefused] = useState<string>();

  const list = setListText(songs, tips);
  const { links, skipped } = spotifyLinks(songs);
  const linkText = links.join("\n");

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setRefused(undefined);
    } catch {
      setRefused(text);
    }
  };

  return (
    <>
      <button
        type="button"
        popoverTarget="copy-set"
        className="cursor-pointer py-2.5 whitespace-nowrap text-ink underline decoration-white/40 underline-offset-4 transition-colors duration-150 hover:decoration-ink"
      >
        Copy<span className="max-md:sr-only"> set</span>
      </button>
      <section
        id="copy-set"
        popover="auto"
        aria-label="Copy set"
        className="fixed inset-x-4 top-13 bottom-auto m-0 max-h-[calc(100dvh-4.5rem)] w-auto overflow-y-auto rounded bg-key p-4 text-[15px] text-ink-soft md:top-11 md:right-6 md:left-auto md:w-96"
      >
        <button type="button" onClick={() => copy(list)} className={button}>
          {copied === list ? "Copied" : "Copy set list"}
        </button>
        <p className="mt-2 text-pretty">Plain text for your notes, with every BPM, key and mix.</p>

        <button type="button" disabled={links.length === 0} onClick={() => copy(linkText)} className={`${button} mt-6 flex items-center justify-center gap-2.5`}>
          <SpotifyMark color={links.length ? "#000" : "#fff"} />
          {links.length > 0 && copied === linkText ? "Copied" : "Copy for Spotify"}
        </button>
        <p className="mt-2 text-pretty">
          {links.length > 0
            ? "On a computer, open a new playlist in the Spotify app and paste. The songs land in this order, ready for your DJ software."
            : "None of these songs are on Spotify, so there is nothing to copy."}
        </p>
        {links.length > 0 && skipped.length > 0 && (
          <>
            <p className="mt-3 text-ink">
              {skipped.length === 1 ? "One song isn't on Spotify. Add it yourself:" : `${skipped.length} songs aren't on Spotify. Add them yourself:`}
            </p>
            <ul className="mt-1">
              {skipped.map(({ title, after }, i) => (
                <li key={i} className="py-0.5">
                  <span className="text-ink">{title}</span> {after ? `after ${after}` : "at the start"}
                </li>
              ))}
            </ul>
          </>
        )}

        {refused && (
          <label className="mt-4 block text-ink">
            Your browser blocked copying. Select this and copy it yourself.
            <textarea
              readOnly
              rows={5}
              value={refused}
              onFocus={(event) => event.target.select()}
              className="mt-2 block w-full rounded bg-black p-2.5 font-mono text-[13px]"
            />
          </label>
        )}
        <p role="status" className="sr-only">
          {copied === list || copied === linkText ? "Copied" : ""}
        </p>
      </section>
    </>
  );
}
