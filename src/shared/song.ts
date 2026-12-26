// The one song format that the frontend, backend and brain all share.
// If it needs to change, change it here, so all three parts change together.

export const NOTES = [
  "C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B",
] as const;

export type Note = (typeof NOTES)[number];

/** A musical key written the way people say it, such as "F# minor". */
export type Key = `${Note} ${"major" | "minor"}`;

/**
 * A part of the song that some creative mixes need. The app can't hear songs, so
 * a part counts only when the person ticks it or another source shows it's there.
 */
export type SongPart =
  | "drums-only"
  /** A quiet section with few or no drums. */
  | "breakdown"
  | "build-up"
  /** A short, clear vocal line. */
  | "hook"
  /** The song starts softly, with no drums. */
  | "quiet-intro"
  /** The song starts with only drums. */
  | "drum-intro"
  /** The ending has a groove but no vocals. */
  | "vocal-free-outro"
  | "drum-fill"
  /** The vocal starts just before the first beat of a phrase. */
  | "early-vocal"
  /** One note or chord that stands on its own. */
  | "clean-note";

/** How a song sounds, each from 0 to 1. The brain uses it to keep similar songs close. */
export type Sound = {
  danceability: number;
  /** Mood: 0 is dark, 1 is happy. */
  valence: number;
  acousticness: number;
  instrumentalness: number;
  speechiness: number;
};

/** How intense a song measures. Energy is ranked from this plus BPM (see energy.ts). */
export type Intensity = {
  /** 0 to 1. */
  rating: number;
  /** In decibels, so usually below zero. Closer to zero is louder. */
  loudness: number;
};

/** `null` always means "we don't know", never zero. */
export type Song = {
  id: string;
  title: string;
  /** Main artist first. */
  artists: string[];
  durationMs: number | null;
  /** As the data source gives it. The brain handles half and double time. */
  bpm: number | null;
  key: Key | null;
  /** 1 to 10, ranked against the rest of the playlist. Songs the app can't find get 5. */
  energy: number;
  /** Kept so energy can be ranked again when songs are added. */
  intensity: Intensity | null;
  sound: Sound | null;
  /** The song's Spotify page. Songs typed in by hand don't have one. */
  link: string | null;
  coverUrl: string | null;
  parts: SongPart[];
};

/** The energy a song starts with when the app can't find it. */
export const DEFAULT_ENERGY = 5;

/** True when a song should get the small "needs info" tag. */
export function needsInfo(song: Song): boolean {
  return song.bpm === null || song.key === null;
}
