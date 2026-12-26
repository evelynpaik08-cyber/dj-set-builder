import type { ReactNode } from "react";

// Spotify asks for its logo and a link back wherever its song names and covers appear:
// https://developer.spotify.com/documentation/design
// Keep the logo at least 21 pixels wide, and green only on black.

export const SpotifyMark = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" fill={color} className="size-5.5 shrink-0" aria-hidden="true">
    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
  </svg>
);

type Props = {
  href: string;
  children: ReactNode;
  /** White, for backgrounds that aren't black. */
  white?: boolean;
  /** Shows only the logo on phones, where the header is tight. */
  short?: boolean;
};

/** Opens Spotify's app or website in a new tab, so the set stays open. */
export const SpotifyLink = ({ href, children, white = false, short = false }: Props) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className="flex w-fit items-center gap-2.5 py-2 whitespace-nowrap text-ink underline decoration-white/40 underline-offset-4 transition-colors duration-150 hover:decoration-ink"
  >
    <SpotifyMark color={white ? "#fff" : "#1ed760"} />
    <span className={short ? "max-md:sr-only" : undefined}>{children}</span>
  </a>
);

/** The clean address of a playlist, from whatever kind of link the person pasted. */
export function playlistAddress(link: string): string | undefined {
  const id = /playlist[/:]([A-Za-z0-9]+)/.exec(link)?.[1];
  return id && `https://open.spotify.com/playlist/${id}`;
}
