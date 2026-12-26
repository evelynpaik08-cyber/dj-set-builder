import { DEFAULT_ENERGY, type Song } from "./song";

// Turns raw measurements into an energy score from 1 to 10.
// A score only means something next to the other songs in the playlist:
// 1 is the calmest song in it and 10 is the most intense.

const WEIGHTS = { rating: 0.6, loudness: 0.2, bpm: 0.2 };

/** Slow-looking BPMs are usually half of what people feel, so 75 counts as 150. */
const feltBpm = (bpm: number) => (bpm < 100 ? bpm * 2 : bpm);

/** Each value's place in the list, from 0 (lowest) to 1 (highest). Ties share a place. */
function places(values: number[]): number[] {
  const sorted = [...values].sort((a, b) => a - b);
  return values.map((value) => sorted.indexOf(value) / (values.length - 1));
}

/**
 * Scores songs against each other. Run it again whenever songs are added.
 * Songs without measurements keep the energy they already have.
 */
export function rankEnergy(songs: Song[]): Song[] {
  const measured = songs.flatMap((song) =>
    song.intensity && song.bpm !== null
      ? [{ id: song.id, bpm: song.bpm, ...song.intensity }]
      : [],
  );

  // One song has nothing to be ranked against.
  if (measured.length < 2) {
    const only = measured[0]?.id;
    return songs.map((song) =>
      song.id === only ? { ...song, energy: DEFAULT_ENERGY } : song,
    );
  }

  const rating = places(measured.map((song) => song.rating));
  const loudness = places(measured.map((song) => song.loudness));
  const bpm = places(measured.map((song) => feltBpm(song.bpm)));
  const blended = measured.map((_, i) =>
    // Rounded so that songs with equal scores really tie.
    Number(
      (
        WEIGHTS.rating * rating[i] +
        WEIGHTS.loudness * loudness[i] +
        WEIGHTS.bpm * bpm[i]
      ).toFixed(9),
    ),
  );

  const energyById = new Map(
    places(blended).map((place, i) => [
      measured[i].id,
      Math.round((1 + 9 * place) * 10) / 10,
    ]),
  );
  return songs.map((song) => ({
    ...song,
    energy: energyById.get(song.id) ?? song.energy,
  }));
}
