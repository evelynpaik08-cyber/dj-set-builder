"use client";

import { Activity, useState } from "react";
import { otherGear } from "@/brain/gear";
import { DEFAULT_MINUTES, suggestOrder } from "@/brain/order";
import { suggestTips, type Tip } from "@/brain/tips";
import type { Song } from "@/shared/song";
import { testPlaylist } from "@/shared/testPlaylist";
import { LoadScreen } from "./LoadScreen";
import type { Loaded } from "./loadPlaylist";
import { SetScreen } from "./SetScreen";
import { SetupScreen, type Wishes } from "./SetupScreen";
import type { SongDetails } from "./SongEditor";
import { playlistAddress } from "./Spotify";

type Playlist = {
  songs: Song[];
  /** The playlist's page on Spotify. The sample playlist has none. */
  address?: string;
  notice?: string;
};

/** Its songs are made up, so their links lead nowhere. */
const SAMPLE: Playlist = { songs: testPlaylist.map((song) => ({ ...song, link: null })) };

/** A new number each time, so the set screen starts over with every new set. */
type MadeSet = { number: number; address?: string; shape: Wishes["shape"]; songs: Song[]; tips: Tip[] };

const NO_WISHES: Wishes = { mustPlays: [], minutes: DEFAULT_MINUTES, shape: "slow-build" };

function noticeFor({ songs, leftOut, songDataDown }: Loaded): string | undefined {
  if (songDataDown) return "Segwave couldn't look up BPMs and keys just now. Load the playlist again in a few minutes.";
  if (leftOut) return `This is a long playlist, so Segwave read the first ${songs.length} songs and left out ${leftOut}.`;
}

/** Goes from loading a playlist, to setting up the set, to the set itself. */
export function App() {
  const [screen, setScreen] = useState<"load" | "setup" | "set">("load");
  const [playlist, setPlaylist] = useState<Playlist>();
  const [wishes, setWishes] = useState(NO_WISHES);
  const [set, setSet] = useState<MadeSet>();

  const open = (loaded: Playlist) => {
    setPlaylist(loaded);
    // Must-plays belong to a playlist, but the length and shape can stay.
    setWishes({ ...wishes, mustPlays: [] });
    setScreen("setup");
  };

  const edit = (id: string, details: SongDetails) =>
    setPlaylist((now) => now && { ...now, songs: now.songs.map((song) => (song.id === id ? { ...song, ...details } : song)) });

  const make = () => {
    if (!playlist) return;
    let { songs } = suggestOrder({ songs: playlist.songs, ...wishes });
    // One very long song can fill a short set, but a mix takes two.
    for (let minutes = wishes.minutes * 2; songs.length < 2 && minutes <= 720; minutes *= 2) {
      songs = suggestOrder({ songs: playlist.songs, ...wishes, minutes }).songs;
    }
    if (songs.length < 2) {
      return setPlaylist({ ...playlist, notice: "Segwave needs two different songs with a BPM and key to make a set." });
    }
    // Nobody has picked a board yet, so tips use only controls that every board has.
    const tips = suggestTips(songs, { gear: otherGear() });
    setSet({ number: (set?.number ?? 0) + 1, address: playlist.address, shape: wishes.shape, songs, tips });
    setScreen("set");
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      {screen === "load" && (
        <LoadScreen
          onLoad={(loaded, link) => open({ songs: loaded.songs, address: playlistAddress(link), notice: noticeFor(loaded) })}
          onSample={() => open(SAMPLE)}
          onBack={playlist && (() => setScreen("setup"))}
        />
      )}
      {screen === "setup" && playlist && (
        <SetupScreen
          {...playlist}
          wishes={wishes}
          onChange={setWishes}
          onEdit={edit}
          onMake={make}
          onChangePlaylist={() => setScreen("load")}
          onBackToSet={set && (() => setScreen("set"))}
        />
      )}
      {/* While hidden, the set keeps its order, mixes and ratings, so going back loses nothing. */}
      {set && (
        <Activity mode={screen === "set" ? "visible" : "hidden"}>
          <SetScreen
            key={set.number}
            address={set.address}
            shape={set.shape}
            songs={set.songs}
            tips={set.tips}
            onNewSet={() => setScreen("setup")}
            onEdit={edit}
          />
        </Activity>
      )}
    </>
  );
}
