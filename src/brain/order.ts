import { needsInfo, type Song } from "@/shared/song";
import { isTooFar } from "./match";
import { makeScorer } from "./score";
import type { Shape } from "./shapes";
import { pairId } from "./tips";

// Suggests which songs to play and in what order.
//
// There are far too many possible sets to try them all, so this uses a method
// called simulated annealing. It starts with a random set and keeps making small
// random changes. Early on it accepts some bad changes, which stops it getting
// stuck on the first decent set. Later it only keeps improvements.

export const DEFAULT_MINUTES = 45;

/** How long two songs usually play at the same time. */
const OVERLAP_MINUTES = 0.5;
/** For songs typed in without a length. */
const USUAL_MINUTES = 3.5;

const CHANGES_PER_TRY = 40_000;
/** Each try starts from a different random set, and the best one wins. */
const TRIES = 5;

/** Being this many minutes off the asked length is free. */
const FREE_MINUTES = 1.5;
const POINTS_PER_MINUTE = 2;

/**
 * About what each song costs in a good set. Every song gets this many points
 * back, so a set can't win just by having fewer, longer songs.
 */
const ALLOWANCE_PER_SONG = 3;

/** For putting two songs together again after a reshuffle, for each time they already were. */
const POINTS_PER_REPEAT = 1.5;

export type OrderRequest = {
  /** The whole playlist. */
  songs: Song[];
  shape: Shape;
  minutes?: number;
  /** Ids of songs that must be in the set, anywhere. */
  mustPlays?: string[];
  /** Songs that must stay in one spot: the spot (0 is first), then the song's id. */
  locked?: Record<number, string>;
  /**
   * For reshuffling: the sets already shown, as lists of song ids. The new set
   * avoids putting the same songs next to each other again.
   */
  alreadyShown?: string[][];
};

export type SuggestedSet = {
  songs: Song[];
  /** Playing time, counting the overlaps. */
  minutes: number;
  /** Spots where the next song's BPM is over 8% away, because nothing fit in between. */
  tooFarAfter: number[];
};

/**
 * Random-looking numbers that come out the same every time (a method called
 * mulberry32), so the same request always gives the same set.
 */
function repeatableRandom(): () => number {
  let state = 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

const minutesOf = (song: Song) =>
  song.durationMs === null ? USUAL_MINUTES : song.durationMs / 60_000;

export function setMinutes(songs: Song[]): number {
  const playing = songs.reduce((sum, song) => sum + minutesOf(song), 0);
  return playing - OVERLAP_MINUTES * Math.max(0, songs.length - 1);
}

/** Playlists sometimes hold one song twice under different ids. */
const recording = (song: Song) => `${song.title} / ${song.artists[0]}`.toLowerCase();

/** Songs the app may add by itself: ones with BPM and key, each recording once. */
function songsToAdd(songs: Song[], alreadyIn: Song[]): Song[] {
  const taken = new Set(alreadyIn.map(recording));
  return songs.filter((song) => {
    if (needsInfo(song) || taken.has(recording(song))) return false;
    taken.add(recording(song));
    return true;
  });
}

export function suggestOrder({
  songs,
  shape,
  minutes = DEFAULT_MINUTES,
  mustPlays = [],
  locked = {},
  alreadyShown = [],
}: OrderRequest): SuggestedSet {
  const byId = new Map(songs.map((song) => [song.id, song]));
  const locks = Object.entries(locked)
    .flatMap(([spot, id]) => {
      const song = byId.get(id);
      return song ? [{ spot: Number(spot), song }] : [];
    })
    .sort((a, b) => a.spot - b.spot);
  const lockedIds = new Set(locks.map(({ song }) => song.id));
  const musts = [...new Set(mustPlays)].flatMap((id) =>
    lockedIds.has(id) ? [] : (byId.get(id) ?? []),
  );
  const extras = songsToAdd(songs, [...locks.map(({ song }) => song), ...musts]);

  // From here on, a song is its place in this list: locked, then must-plays, then extras.
  const all = [...locks.map(({ song }) => song), ...musts, ...extras];
  const firstExtra = locks.length + musts.length;
  const isExtra = (song: number) => song >= firstExtra;

  // The set has to reach the last locked spot, if there are enough songs for that.
  const lastSpot = locks.at(-1)?.spot ?? -1;
  const fewestMovable = Math.min(
    Math.max(musts.length, lastSpot + 1 - locks.length),
    musts.length + extras.length,
  );

  /** Puts the locked songs into their spots among the movable ones. */
  const withLocks = (movable: number[]) => {
    const set = [...movable];
    locks.forEach(({ spot }, lock) => set.splice(spot, 0, lock));
    return set;
  };

  const place = new Map(all.map((song, i) => [song.id, i]));
  const pairOf = (a: number, b: number) => a * all.length + b;
  /** How many times two songs were together, so the most repeated pairs are avoided the most. */
  const timesShown = new Map<number, number>();
  for (const ids of alreadyShown) {
    ids.slice(1).forEach((id, i) => {
      const [a, b] = [place.get(ids[i]), place.get(id)];
      if (a === undefined || b === undefined) return;
      for (const pair of [pairOf(a, b), pairOf(b, a)]) timesShown.set(pair, (timesShown.get(pair) ?? 0) + 1);
    });
  }

  const score = makeScorer(all, shape);
  const lengths = all.map((song) => minutesOf(song) - OVERLAP_MINUTES);
  const points = (movable: number[]) => {
    const set = withLocks(movable);
    const length = set.reduce((sum, song) => sum + lengths[song], OVERLAP_MINUTES);
    const minutesOff = Math.max(0, Math.abs(length - minutes) - FREE_MINUTES);
    const repeats = set.reduce((sum, song, i) => sum + (i > 0 ? (timesShown.get(pairOf(set[i - 1], song)) ?? 0) : 0), 0);
    return (
      score(set) -
      set.length * ALLOWANCE_PER_SONG +
      repeats * POINTS_PER_REPEAT +
      minutesOff * POINTS_PER_MINUTE
    );
  };

  const random = repeatableRandom();
  const pick = (count: number) => Math.floor(random() * count);

  /** One random small change, or null when the change it picked isn't possible. */
  const change = (movable: number[]): number[] | null => {
    const next = [...movable];
    const spot = pick(next.length);
    const kind = random();

    if (kind < 0.5) {
      if (next.length < 2) return null;
      const other = pick(next.length);
      if (kind < 0.25) {
        [next[spot], next[other]] = [next[other], next[spot]];
      } else {
        const [song] = next.splice(spot, 1);
        next.splice(other, 0, song);
      }
      return next;
    }

    if (kind < 0.9) {
      const extra = firstExtra + pick(extras.length);
      if (extras.length === 0 || next.includes(extra)) return null;
      if (kind < 0.8) {
        if (next.length === 0 || !isExtra(next[spot])) return null;
        next[spot] = extra;
      } else {
        next.splice(pick(next.length + 1), 0, extra);
      }
      return next;
    }

    if (next.length <= fewestMovable || !isExtra(next[spot])) return null;
    next.splice(spot, 1);
    return next;
  };

  const randomStart = () => {
    const movable = musts.map((_, i) => locks.length + i);
    const shuffled = extras.map((_, i) => firstExtra + i);
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = pick(i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    let length = withLocks(movable).reduce((sum, song) => sum + lengths[song], 0);
    for (const song of shuffled) {
      if (movable.length >= fewestMovable && length >= minutes) break;
      movable.push(song);
      length += lengths[song];
    }
    return movable;
  };

  let best = randomStart();
  let bestPoints = points(best);
  for (let attempt = 0; attempt < TRIES; attempt++) {
    let current = attempt === 0 ? best : randomStart();
    let currentPoints = points(current);
    for (let i = 0; i < CHANGES_PER_TRY; i++) {
      const next = change(current);
      if (!next) continue;
      const nextPoints = points(next);
      // Starts loose and tightens, so bad changes get rarer over time.
      const looseness = 3 * (1 - i / CHANGES_PER_TRY) ** 2 + 0.02;
      if (nextPoints > currentPoints && random() >= Math.exp((currentPoints - nextPoints) / looseness)) {
        continue;
      }
      current = next;
      currentPoints = nextPoints;
      if (currentPoints < bestPoints) {
        best = current;
        bestPoints = currentPoints;
      }
    }
  }

  const set = withLocks(best).map((song) => all[song]);
  return {
    songs: set,
    minutes: setMinutes(set),
    tooFarAfter: set.flatMap((song, i) => (i + 1 < set.length && isTooFar(song, set[i + 1]) ? [i] : [])),
  };
}

/** The ids of songs that reshuffling doesn't move: locked ones, and both songs of each kept pair. */
export const staysPut = (set: Song[], lockedIds: string[], keptPairs: string[]): string[] =>
  set
    .filter(
      (song, i) =>
        lockedIds.includes(song.id) ||
        (i > 0 && keptPairs.includes(pairId(set[i - 1], song))) ||
        (i + 1 < set.length && keptPairs.includes(pairId(song, set[i + 1]))),
    )
    .map((song) => song.id);

/**
 * For the Reshuffle button: the same songs in another good order. Locked songs
 * and kept pairs (see `pairId`) keep their spots. `alreadyShown` has every order the person has seen, as lists
 * of song ids, so pressing again gives something new.
 */
export function reshuffle(
  set: Song[],
  {
    shape,
    lockedIds,
    keptPairs = [],
    alreadyShown,
  }: { shape: Shape; lockedIds: string[]; keptPairs?: string[]; alreadyShown: string[][] },
): Song[] {
  const put = staysPut(set, lockedIds, keptPairs);
  const loose = set.flatMap((song, spot) => (put.includes(song.id) ? [] : [spot]));
  if (loose.length < 2) return set;
  const { songs } = suggestOrder({
    songs: set,
    shape,
    minutes: setMinutes(set),
    // Every song stays in the set. Only the order changes.
    mustPlays: set.map((song) => song.id),
    locked: Object.fromEntries(set.flatMap((song, spot) => (put.includes(song.id) ? [[spot, song.id]] : []))),
    alreadyShown,
  });
  if (songs.some((song, spot) => song !== set[spot])) return songs;
  // The best order is the one already there, so move each loose song along by one.
  const moved = [...set];
  loose.forEach((spot, i) => (moved[loose[(i + 1) % loose.length]] = set[spot]));
  return moved;
}

/** The songs that would fit best in one spot of a set, best first. */
export function swapOptions(
  set: Song[],
  spot: number,
  { songs, shape, count = 5 }: { songs: Song[]; shape: Shape; count?: number },
): Song[] {
  const options = songsToAdd(songs, set);
  const all = [...set, ...options];
  const score = makeScorer(all, shape);
  const order = set.map((_, i) => i);
  return options
    .map((song, i) => ({ song, points: score(order.with(spot, set.length + i)) }))
    .sort((a, b) => a.points - b.points)
    .slice(0, count)
    .map(({ song }) => song);
}
