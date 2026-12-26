import type { SpotifyTrack } from "./spotify";

// ReccoBeats knows the BPM, key and sound of most songs on Spotify. It needs no key.

const API = "https://api.reccobeats.com/v1/audio-features";
/** The most ReccoBeats allows per request. */
const BATCH = 40;
const TIMEOUT_MS = 10_000;

export type Features = {
  href: string;
  isrc?: string | null;
  tempo: number;
  /** 0 is C, 1 is C#, up to 11 for B. */
  key: number;
  /** 1 is major, 0 is minor. */
  mode: number;
  energy: number;
  loudness: number;
  danceability: number;
  valence: number;
  acousticness: number;
  instrumentalness: number;
  speechiness: number;
};

async function lookUp(ids: string[]): Promise<{ found: Features[]; failed: boolean }> {
  const found: Features[] = [];
  let failed = false;
  for (let start = 0; start < ids.length; start += BATCH) {
    try {
      const batch = ids.slice(start, start + BATCH).map(encodeURIComponent).join(",");
      const response = await fetch(`${API}?ids=${batch}`, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`ReccoBeats answered ${response.status}`);
      const body: { content?: Features[] } = await response.json();
      found.push(...(body.content ?? []));
    } catch (error) {
      console.error("ReccoBeats lookup failed:", error);
      // Stop here: more requests would likely fail too, and the person is waiting.
      failed = true;
      break;
    }
  }
  return { found, failed };
}

/** Releases of one recording sometimes disagree, so take the answer most of them give. */
function mostCommon(releases: Features[]): Features {
  const answer = (f: Features) => `${Math.round(f.tempo)} ${f.key} ${f.mode}`;
  const votes = new Map<string, number>();
  for (const release of releases) {
    votes.set(answer(release), (votes.get(answer(release)) ?? 0) + 1);
  }
  return releases.reduce((best, release) =>
    votes.get(answer(release))! > votes.get(answer(best))! ? release : best,
  );
}

/**
 * Finds each track's features, listed by Spotify id. `failed` is true when
 * ReccoBeats didn't answer, which is different from not knowing a song.
 */
export async function getFeatures(
  tracks: SpotifyTrack[],
): Promise<{ features: Map<string, Features>; failed: boolean }> {
  const features = new Map<string, Features>();
  const ids = [...new Set(tracks.flatMap((track) => track.id ?? []))];

  const byId = await lookUp(ids);
  for (const item of byId.found) {
    features.set(item.href.split("/").pop()!, item);
  }
  if (byId.failed) return { features, failed: true };

  // The same recording can be on Spotify several times, such as a single and an
  // album version. They share a code called an ISRC, so try that for the misses.
  const missing = tracks.flatMap((track) => {
    const isrc = track.external_ids?.isrc?.toUpperCase();
    return track.id && isrc && !features.has(track.id) ? [{ id: track.id, isrc }] : [];
  });
  const byIsrc = await lookUp([...new Set(missing.map(({ isrc }) => isrc))]);
  for (const { id, isrc } of missing) {
    const releases = byIsrc.found.filter((item) => item.isrc?.toUpperCase() === isrc);
    if (releases.length > 0) features.set(id, mostCommon(releases));
  }
  return { features, failed: byIsrc.failed };
}
