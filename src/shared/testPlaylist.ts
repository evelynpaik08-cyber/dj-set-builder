import { DEFAULT_ENERGY, type Key, type Song, type SongPart, type Sound } from "./song";

// A made-up playlist for building and testing without the internet.
// Every song, artist and link here is invented. The odd ones are on purpose:
// each has a comment saying which situation it tests.

const min = (minutes: number, seconds: number) => (minutes * 60 + seconds) * 1000;

const sound = (
  danceability: number,
  valence: number,
  acousticness: number,
  instrumentalness: number,
  speechiness: number,
): Sound => ({ danceability, valence, acousticness, instrumentalness, speechiness });

/** Real covers can be missing, so some of these are too. */
const noCover = ["t15", "t16", "t17"];

function found(
  id: string,
  title: string,
  artists: string[],
  durationMs: number,
  bpm: number | null,
  key: Key | null,
  energy: number,
  songSound: Sound | null,
  parts: SongPart[] = [],
): Song {
  return {
    id,
    title,
    artists,
    durationMs,
    bpm,
    key,
    energy,
    intensity: null,
    sound: songSound,
    link: `https://open.spotify.com/track/made-up-${id}`,
    coverUrl: noCover.includes(id) ? null : `/made-up/${id}.webp`,
    parts,
  };
}

export const testPlaylist: Song[] = [
  found("t01", "Porch Light", ["Mira Vale"], min(3, 42), 122, "A minor", 1.5, sound(0.78, 0.55, 0.12, 0.4, 0.05)),
  found("t02", "Slow Elevator", ["Otto Fen"], min(4, 5), 123, "E minor", 2, sound(0.81, 0.48, 0.08, 0.62, 0.04)),
  found("t03", "Corner Store", ["Junie Park", "Otto Fen"], min(3, 18), 124, "C major", 3, sound(0.84, 0.72, 0.05, 0.1, 0.09)),
  found("t04", "Left on Loud", ["Halden"], min(3, 30), 124, "G major", 3.5, sound(0.8, 0.66, 0.03, 0.3, 0.06), ["drums-only"]),
  // Same artist as the song before it.
  found("t05", "Basement Weather", ["Halden"], min(3, 55), 125, "A minor", 4.5, sound(0.79, 0.4, 0.02, 0.7, 0.05)),
  found("t06", "Pocket Change", ["Dessa Rook"], min(2, 58), 126, "D minor", 5, sound(0.86, 0.6, 0.04, 0.05, 0.14)),
  found("t07", "Nine Missed Calls", ["Mira Vale", "Kito Lane"], min(3, 12), 126, "F major", 5.5, sound(0.77, 0.52, 0.06, 0.02, 0.11), ["breakdown"]),
  // F# major clashes with most of its neighbors.
  found("t08", "Wrong Side of the Bridge", ["Tallow"], min(3, 24), 127, "F# major", 6, sound(0.74, 0.35, 0.02, 0.55, 0.05)),
  found("t09", "Heat Map", ["Kito Lane"], min(3, 8), 128, "D minor", 6.5, sound(0.83, 0.58, 0.01, 0.2, 0.08), ["drums-only", "breakdown"]),
  // A long title with a guest, to test tight spaces.
  found("t10", "Everybody Wants the Aux Until It's Their Turn (feat. Junie Park) - Extended Mix", ["Dessa Rook", "Junie Park"], min(5, 47), 128, "G minor", 7, sound(0.82, 0.63, 0.02, 0.08, 0.12)),
  found("t11", "Static Bloom", ["Oversea"], min(3, 36), 130, "Bb major", 7.5, sound(0.71, 0.3, 0.01, 0.66, 0.05)),
  found("t12", "Redline Lullaby", ["Tallow", "Oversea"], min(3, 20), 132, "C minor", 8, sound(0.7, 0.28, 0.01, 0.45, 0.07)),
  // 70 and 140 BPM match, because one is double the other.
  found("t13", "Half Asleep", ["Brack"], min(3, 2), 70, "Eb minor", 8.5, sound(0.58, 0.22, 0.02, 0.5, 0.16)),
  found("t14", "Wide Awake", ["Brack", "Sunny Ordeal"], min(3, 15), 140, "Eb minor", 9, sound(0.62, 0.25, 0.01, 0.38, 0.18), ["breakdown"]),
  // Much faster than everything else.
  found("t15", "Last Train, Running", ["Sunny Ordeal"], min(2, 49), 174, "F minor", 10, sound(0.55, 0.45, 0.01, 0.3, 0.1)),
  // Found, but without a key.
  found("t16", "Room Tone", ["Otto Fen"], min(3, 50), 125, null, 4, sound(0.76, 0.42, 0.1, 0.85, 0.04)),
  // On Spotify, but with no BPM, key or sound data.
  found("t17", "Untitled Kitchen Demo", ["Junie Park"], min(2, 37), null, null, DEFAULT_ENERGY, null),
  // Typed in by hand: no link, length or sound data.
  {
    id: "t18",
    title: "Heat Map (my kickback edit)",
    artists: ["Kito Lane"],
    durationMs: null,
    bpm: 128,
    key: "D minor",
    energy: DEFAULT_ENERGY,
    intensity: null,
    sound: null,
    link: null,
    coverUrl: null,
    parts: [],
  },
];
