import { BOARDS, isBoard, type GearChoice } from "@/brain/gear";
import { MIX_TYPES, type MixId } from "@/brain/mixTypes";
import { isShape, type Shape } from "@/brain/shapes";
import { pairId, type Tip } from "@/brain/tips";
import type { Song } from "@/shared/song";
import type { Wishes } from "./SetupScreen";
import type { SongDetails } from "./SongEditor";

// Remembers everything in this browser, so a refresh loses nothing. There are no
// accounts, and nothing here is sent anywhere.

export type Playlist = {
  songs: Song[];
  /** The playlist's page on Spotify, when it came from there. */
  address?: string;
  /** What to call a playlist that has no page. */
  name?: string;
  /** True for a list that someone started by picking songs one by one. */
  byHand?: boolean;
  notice?: string;
};

/** Corrections by song id, so they also count when the song turns up in another playlist. */
export type Edits = Partial<Record<string, Partial<SongDetails>>>;

/** Where someone is in the app. */
export type Session = {
  screen: "load" | "setup" | "set";
  playlist?: Playlist;
  wishes: Wishes;
  edits: Edits;
  /** The board someone plays on. "skipped" when they were asked and didn't say. */
  gear?: GearChoice | "skipped";
  /** The number is new each time, so the set screen starts over with every new set. */
  set?: { number: number; address?: string; name?: string; shape: Shape };
};

/** Everything that changes while working on a set. */
export type Progress = {
  songs: Song[];
  /** The current transition. */
  spot: number;
  /** Everything about a mix is kept by its pair of songs, so it survives when songs move. */
  tips: Record<string, Tip>;
  /** Every mix shown so far, oldest first, across all sets. */
  shown: MixId[];
  /** The pairs whose mix still needs work. */
  flagged: string[];
  /** What each switch replaced, newest last, so it can be undone. */
  replaced: Partial<Record<string, { tip: Tip }[]>>;
  /** The ids of songs that stay in their spots when the rest are reshuffled. */
  locked: string[];
  /** The orders before each change, newest last, so a change can be undone. */
  earlier: { ids: string[]; byHand: boolean; swappedOut?: Song }[];
  /** Every order that reshuffling started from or gave, so the next one is new. */
  seen: string[][];
};

/** Raise this number when the saved format changes, and the app ignores what older versions saved. */
const VERSION = 1;
const SESSION = `segwave-${VERSION}-session`;
const PROGRESS = `segwave-${VERSION}-progress`;

/** Plenty to know which mixes someone has gone longest without, without growing forever. */
const SHOWN_LIMIT = 500;

/** What a new set starts with. */
export function startProgress(songs: Song[], tips: Tip[], shownBefore: MixId[] = []): Progress {
  return {
    songs,
    spot: 0,
    tips: Object.fromEntries(tips.map((tip, i) => [pairId(songs[i], songs[i + 1]), tip])),
    shown: [...shownBefore, ...tips.map((tip) => tip.mix)].slice(-SHOWN_LIMIT),
    flagged: [],
    replaced: {},
    locked: [],
    earlier: [],
    seen: [],
  };
}

/** Adds only what the person changed. The rest can still come from fresh song data. */
export function addEdit(edits: Edits, song: Song, details: SongDetails): Edits {
  const changed = Object.entries(details).filter(
    ([name, value]) => JSON.stringify(value) !== JSON.stringify(song[name as keyof SongDetails]),
  );
  return { ...edits, [song.id]: { ...edits[song.id], ...Object.fromEntries(changed) } };
}

export function applyEdits(songs: Song[], edits: Edits): Song[] {
  return songs.map((song) => ({ ...song, ...edits[song.id] }));
}

function parse<T>(text: string | null): Partial<T> | undefined {
  try {
    return JSON.parse(text ?? "null") ?? undefined;
  } catch {
    return undefined;
  }
}

/** The app can change between visits, so a mix it no longer has means starting fresh. */
function isUsable(progress: Partial<Progress> | undefined): progress is Progress {
  const { songs, spot, tips } = progress ?? {};
  if (!songs || !tips || spot === undefined || !(spot >= 0 && spot <= songs.length - 2)) return false;
  return songs.slice(1).every((song, i) => tips[pairId(songs[i], song)]?.mix in MIX_TYPES);
}

/** A board or its software can leave the list between visits. */
function knownGear(gear: Session["gear"]): Session["gear"] {
  if (typeof gear !== "object" || gear.board === "other") return gear;
  if (!isBoard(gear.board)) return undefined;
  const software = BOARDS[gear.board].software.find((name) => name === gear.software);
  return { board: gear.board, software };
}

/** Until the flags came, people marked mixes as "clean" or "rough". Rough ones needed work. */
function withFlags(progress: Partial<Progress> & { ratings?: Record<string, string> } | undefined) {
  if (!progress || progress.flagged) return progress;
  const { ratings = {}, ...rest } = progress;
  return { ...rest, flagged: Object.keys(ratings).filter((pair) => ratings[pair] === "rough") };
}

/** Reads what was saved, leaving out anything that no longer works. */
export function openSaved(
  sessionText: string | null,
  progressText: string | null,
): { session: Session; progress?: Progress } | undefined {
  const parsed = parse<Session>(sessionText);
  if (!parsed?.screen || !parsed.wishes || !parsed.edits || !isShape(parsed.wishes.shape)) return;
  const session = { ...parsed, gear: knownGear(parsed.gear) } as Session;
  const progress = withFlags(parse<Progress>(progressText));
  if (session.set && isUsable(progress)) return { session, progress };
  const screen = session.playlist ? "setup" : "load";
  return { session: { ...session, set: undefined, screen: session.set ? screen : session.screen } };
}

// Browsers can refuse to store things, such as when storage is full or switched
// off. The app still works then, it just won't remember.

export function readSaved() {
  try {
    return openSaved(localStorage.getItem(SESSION), localStorage.getItem(PROGRESS));
  } catch {
    return undefined;
  }
}

function write(name: string, value: unknown) {
  try {
    localStorage.setItem(name, JSON.stringify(value));
  } catch {}
}

export const saveSession = (session: Session) => write(SESSION, session);
export const saveProgress = (progress: Progress) => write(PROGRESS, progress);

export function forgetSaved() {
  try {
    localStorage.removeItem(SESSION);
    localStorage.removeItem(PROGRESS);
  } catch {}
}
