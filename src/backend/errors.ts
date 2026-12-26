export type ProblemCode =
  | "bad-link"
  | "links-off"
  | "playlist-not-found"
  | "empty-search"
  | "missing-keys"
  | "busy"
  | "spotify-down";

const PROBLEMS: Record<ProblemCode, { status: number; message: string }> = {
  "bad-link": {
    status: 400,
    message:
      "That isn't a Spotify playlist link. In Spotify, open the playlist, choose Share, then Copy link to playlist.",
  },
  "links-off": {
    status: 503,
    message: "Playlist links are switched off right now. You can still add songs by hand.",
  },
  "playlist-not-found": {
    status: 404,
    message:
      "Spotify won't share that playlist. Make sure it's public. Playlists made by Spotify itself don't work, but you can copy their songs into your own playlist.",
  },
  "empty-search": { status: 400, message: "Type a song name to search for." },
  "missing-keys": {
    status: 500,
    message: "Segwave's Spotify keys are missing or wrong, so it can't look up songs.",
  },
  busy: {
    status: 503,
    message: "Too many lookups at once. Wait a minute, then try again.",
  },
  "spotify-down": {
    status: 502,
    message: "Spotify isn't answering right now. Try again in a few minutes.",
  },
};

/** Something went wrong that we can explain to the person using the app. */
export class Problem extends Error {
  readonly status: number;

  constructor(readonly code: ProblemCode) {
    super(PROBLEMS[code].message);
    this.name = "Problem";
    this.status = PROBLEMS[code].status;
  }
}
