import { rankEnergy } from "@/shared/energy";
import { DEFAULT_ENERGY, NOTES, type Key, type Song } from "@/shared/song";
import { Problem } from "./errors";
import { getFeatures, type Features } from "./reccobeats";
import { playlistIdFrom, readPlaylist, searchTracks, type SpotifyTrack } from "./spotify";

// The backend's front door: a playlist link or a search goes in, songs come out.

export type SongResults = {
  songs: Song[];
  /** Songs past the size limit that weren't read. */
  leftOut: number;
  /** True when BPM and key are missing because ReccoBeats didn't answer. */
  songDataDown: boolean;
};

function keyFrom(features: Features): Key | null {
  const note = NOTES[features.key];
  return note ? `${note} ${features.mode === 1 ? "major" : "minor"}` : null;
}

export function toSong(track: SpotifyTrack, id: string, features?: Features): Song {
  const covers = track.album?.images ?? [];
  return {
    id,
    title: track.name,
    artists: track.artists.map((artist) => artist.name).filter(Boolean),
    durationMs: track.duration_ms || null,
    bpm: features && features.tempo > 0 ? Math.round(features.tempo * 10) / 10 : null,
    key: features ? keyFrom(features) : null,
    energy: DEFAULT_ENERGY,
    intensity: features ? { rating: features.energy, loudness: features.loudness } : null,
    sound: features
      ? {
          danceability: features.danceability,
          valence: features.valence,
          acousticness: features.acousticness,
          instrumentalness: features.instrumentalness,
          speechiness: features.speechiness,
        }
      : null,
    link: track.external_urls?.spotify ?? null,
    coverUrl: (covers.find((cover) => cover.width === 300) ?? covers[0])?.url ?? null,
    parts: [],
  };
}

async function toSongs(tracks: SpotifyTrack[]) {
  const { features, failed } = await getFeatures(tracks);
  const songs = new Map<string, Song>();
  tracks.forEach((track, i) => {
    // Files from someone's own computer have no Spotify id.
    const id = track.id ?? `local-${i + 1}`;
    // A song listed twice is kept once, because every song needs its own id.
    if (!songs.has(id)) songs.set(id, toSong(track, id, features.get(id)));
  });
  return { songs: [...songs.values()], songDataDown: failed };
}

export async function getPlaylistSongs(link: string): Promise<SongResults> {
  if (process.env.PLAYLIST_LINKS === "off") throw new Problem("links-off");
  const playlistId = playlistIdFrom(link);
  if (!playlistId) throw new Problem("bad-link");

  const { tracks, leftOut } = await readPlaylist(playlistId);
  const { songs, songDataDown } = await toSongs(tracks);
  return { songs: rankEnergy(songs), leftOut, songDataDown };
}

/**
 * Search results all have the default energy, because they aren't a playlist to
 * rank. Call `rankEnergy` once the chosen song is in the person's list.
 */
export async function searchSongs(words: string): Promise<SongResults> {
  const query = words.trim().slice(0, 200);
  if (!query) throw new Problem("empty-search");
  return { ...(await toSongs(await searchTracks(query))), leftOut: 0 };
}
