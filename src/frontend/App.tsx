"use client";

import { Activity, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { chosenGear } from "@/brain/gear";
import { DEFAULT_MINUTES, suggestOrder } from "@/brain/order";
import { suggestTips } from "@/brain/tips";
import { rankEnergy } from "@/shared/energy";
import { needsInfo, type Song } from "@/shared/song";
import { testPlaylist } from "@/shared/testPlaylist";
import { LoadScreen } from "./LoadScreen";
import type { Loaded } from "./songData";
import {
  addEdit,
  applyEdits,
  readSaved,
  saveProgress,
  saveSession,
  startProgress,
  type Playlist,
  type Progress,
  type Session,
} from "./saved";
import { SetScreen } from "./SetScreen";
import { SetupScreen } from "./SetupScreen";
import type { SongDetails } from "./SongEditor";
import { playlistAddress } from "./Spotify";

/** Its songs are made up, so their links lead nowhere. */
const SAMPLE: Playlist = { name: "Sample playlist", songs: testPlaylist.map((song) => ({ ...song, link: null })) };

function noticeFor({ songs, leftOut, songDataDown }: Loaded): string | undefined {
  if (songDataDown) return "Segwave couldn't look up BPMs and keys just now. Load the playlist again in a few minutes.";
  if (leftOut) return `This is a long playlist, so Segwave read the first ${songs.length} songs and left out ${leftOut}.`;
}

const FIRST_VISIT: Session = {
  screen: "load",
  wishes: { mustPlays: [], minutes: DEFAULT_MINUTES, shape: "slow-build" },
  edits: {},
};

const never = () => () => {};

/** Picks up where the last visit left off. */
export function App() {
  // Only the browser knows what was saved, so the server sends an empty page.
  // Sending the first screen would flash it before a saved set shows up.
  const inBrowser = useSyncExternalStore(never, () => true, () => false);
  return inBrowser && <Screens />;
}

/** Goes from loading a playlist, to setting up the set, to the set itself. */
function Screens() {
  const [saved] = useState(readSaved);
  const [{ screen, playlist, wishes, edits, gear, set }, setSession] = useState(saved?.session ?? FIRST_VISIT);
  const change = (changes: Partial<Session>) => setSession((now) => ({ ...now, ...changes }));
  /** What the set screen starts with. */
  const [start, setStart] = useState(saved?.progress);
  /** What the set screen has now. */
  const progress = useRef(saved?.progress);

  useEffect(() => saveSession({ screen, playlist, wishes, edits, gear, set }), [screen, playlist, wishes, edits, gear, set]);

  const keep = (latest: Progress) => {
    progress.current = latest;
    saveProgress(latest);
  };

  const open = (loaded: Playlist) =>
    change({
      screen: "setup",
      playlist: { ...loaded, songs: applyEdits(loaded.songs, edits) },
      // Must-plays belong to a playlist, but the length and shape can stay.
      wishes: { ...wishes, mustPlays: [] },
    });

  /** Switching from picking songs one by one to a playlist keeps the songs picked so far. */
  const openPlaylist = (loaded: Playlist) => {
    if (!playlist?.byHand) return open(loaded);
    const inPlaylist = new Set(loaded.songs.map((song) => song.id));
    const picked = playlist.songs.filter((song) => !inPlaylist.has(song.id));
    change({
      screen: "setup",
      playlist: { ...loaded, songs: applyEdits(rankEnergy([...picked, ...loaded.songs]), edits) },
    });
  };

  const edit = (id: string, details: SongDetails) => {
    const song = [...(playlist?.songs ?? []), ...(progress.current?.songs ?? [])].find((song) => song.id === id);
    change({
      edits: song ? addEdit(edits, song, details) : edits,
      playlist: playlist && {
        ...playlist,
        songs: playlist.songs.map((song) => (song.id === id ? { ...song, ...details } : song)),
      },
    });
  };

  /** Anyone who goes looking for a song wants to play it, so it starts as a must-play. */
  const add = (song: Song) => {
    if (!playlist) return;
    // Energy compares the songs with each other, so a new one can shift the rest.
    const songs = applyEdits(rankEnergy([song, ...playlist.songs]), edits);
    change({
      playlist: { ...playlist, songs, notice: undefined },
      wishes: { ...wishes, mustPlays: [...wishes.mustPlays, song.id] },
    });
  };

  const remove = (id: string) =>
    change({
      playlist: playlist && { ...playlist, songs: playlist.songs.filter((song) => song.id !== id) },
      wishes: { ...wishes, mustPlays: wishes.mustPlays.filter((other) => other !== id) },
    });

  const make = () => {
    if (!playlist) return;
    let { songs } = suggestOrder({ songs: playlist.songs, ...wishes });
    // One very long song can fill a short set, but a mix takes two.
    for (let minutes = wishes.minutes * 2; songs.length < 2 && minutes <= 720; minutes *= 2) {
      songs = suggestOrder({ songs: playlist.songs, ...wishes, minutes }).songs;
    }
    // Left to itself, the brain won't put two very different BPMs together. Here that's all there is.
    if (songs.length < 2) {
      const mustPlays = playlist.songs.filter((song) => !needsInfo(song)).slice(0, 2).map((song) => song.id);
      songs = suggestOrder({ songs: playlist.songs, ...wishes, mustPlays }).songs;
    }
    if (songs.length < 2) {
      const notice = "Segwave needs two songs with a BPM and key to make a set.";
      return change({ playlist: { ...playlist, notice } });
    }
    // Mixes from earlier sets come up again last.
    const shown = progress.current?.shown;
    const tips = suggestTips(songs, { gear: chosenGear(gear === "skipped" ? undefined : gear), shown });
    setStart(startProgress(songs, tips, shown));
    change({
      screen: "set",
      set: { number: (set?.number ?? 0) + 1, address: playlist.address, name: playlist.name, shape: wishes.shape },
    });
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      {screen === "load" && (
        <LoadScreen
          onLoad={(loaded, link) => openPlaylist({ songs: loaded.songs, address: playlistAddress(link), notice: noticeFor(loaded) })}
          onSample={() => open(SAMPLE)}
          onSearch={() => (playlist?.byHand ? change({ screen: "setup" }) : open({ name: "Your songs", byHand: true, songs: [] }))}
          onBack={playlist && (() => change({ screen: "setup" }))}
        />
      )}
      {screen === "setup" && playlist && (
        <SetupScreen
          {...playlist}
          wishes={wishes}
          onChange={(wishes) => change({ wishes })}
          onAdd={add}
          onRemove={remove}
          onEdit={edit}
          onMake={make}
          onChangePlaylist={() => change({ screen: "load" })}
          onBackToSet={set && (() => change({ screen: "set" }))}
        />
      )}
      {/* While hidden, the set keeps its order, mixes and ratings, so going back loses nothing. */}
      {set && start && (
        <Activity mode={screen === "set" ? "visible" : "hidden"}>
          <SetScreen
            key={set.number}
            address={set.address}
            name={set.name}
            shape={set.shape}
            start={start}
            onProgress={keep}
            spares={playlist && playlist.address === set.address && playlist.name === set.name ? playlist.songs : []}
            gear={gear}
            onGear={(gear) => change({ gear })}
            onNewSet={() => change({ screen: "setup" })}
            onEdit={edit}
          />
        </Activity>
      )}
    </>
  );
}
