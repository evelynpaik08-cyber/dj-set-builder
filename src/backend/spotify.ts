import { Problem } from "./errors";

// Reads playlists and searches for songs on Spotify. Nobody has to sign in:
// the app proves who it is with its own two keys. Spotify doesn't give new apps
// BPM or key, so those come from ReccoBeats.

const API = "https://api.spotify.com/v1";
const MARKET = "US";
/** The most Spotify allows per request. */
const PLAYLIST_PAGE = 50;
const SEARCH_RESULTS = 10;
/** Keeps one huge playlist from using up everyone's lookups. */
export const MAX_SONGS = 500;
const TIMEOUT_MS = 10_000;

export type SpotifyTrack = {
  id: string | null;
  name: string;
  type: string;
  is_local?: boolean;
  duration_ms: number;
  artists: { name: string }[];
  album?: { images?: { url: string; width: number | null }[] };
  external_ids?: { isrc?: string };
  external_urls?: { spotify?: string };
};

type PlaylistPage = {
  total: number;
  next: string | null;
  items: { item?: SpotifyTrack | null }[];
};

/** Finds the playlist's id in a link, or returns null if it isn't a playlist link. */
export function playlistIdFrom(link: string): string | null {
  const match = link
    .trim()
    .match(
      /^(?:(?:https?:\/\/)?open\.spotify\.com\/(?:intl-[a-z-]+\/)?playlist\/|spotify:playlist:)([A-Za-z0-9]{22})(?![A-Za-z0-9])/i,
    );
  return match?.[1] ?? null;
}

async function request(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new Problem("spotify-down");
  }
}

// Spotify's pass lasts an hour, so it's reused instead of asking every time.
let pass: { token: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  if (pass && Date.now() < pass.expiresAt) return pass.token;

  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!id || !secret) throw new Problem("missing-keys");

  const response = await request("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
  });
  if (response.status === 400 || response.status === 401) throw new Problem("missing-keys");
  if (response.status === 429) throw new Problem("busy");
  if (!response.ok) throw new Problem("spotify-down");

  const body: { access_token: string; expires_in: number } = await response.json();
  pass = {
    token: body.access_token,
    // Stop a minute early, so it can't run out halfway through a playlist.
    expiresAt: Date.now() + (body.expires_in - 60) * 1000,
  };
  return pass.token;
}

async function get(path: string): Promise<Response> {
  const token = await getToken();
  const response = await request(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) {
    pass = null;
    throw new Problem("spotify-down");
  }
  if (response.status === 429) throw new Problem("busy");
  if (response.status >= 500) throw new Problem("spotify-down");
  return response;
}

/** Reads a playlist's songs in order. `leftOut` counts songs past the limit. */
export async function readPlaylist(
  playlistId: string,
): Promise<{ tracks: SpotifyTrack[]; leftOut: number }> {
  const tracks: SpotifyTrack[] = [];
  let total = 0;

  for (let offset = 0; offset < MAX_SONGS; offset += PLAYLIST_PAGE) {
    const query = new URLSearchParams({
      market: MARKET,
      limit: String(PLAYLIST_PAGE),
      offset: String(offset),
    });
    const response = await get(`/playlists/${playlistId}/items?${query}`);
    if (!response.ok) throw new Problem("playlist-not-found");

    const page: PlaylistPage = await response.json();
    total = page.total;
    for (const { item } of page.items) {
      // Podcast episodes and songs Spotify has removed are skipped.
      if (item?.type === "track") tracks.push(item);
    }
    if (!page.next) break;
  }
  return { tracks, leftOut: Math.max(0, total - MAX_SONGS) };
}

export async function searchTracks(words: string): Promise<SpotifyTrack[]> {
  const query = new URLSearchParams({
    type: "track",
    market: MARKET,
    limit: String(SEARCH_RESULTS),
    q: words,
  });
  const response = await get(`/search?${query}`);
  if (!response.ok) throw new Problem("spotify-down");
  const body: { tracks: { items: (SpotifyTrack | null)[] } } = await response.json();
  return body.tracks.items.filter((track) => track !== null);
}
