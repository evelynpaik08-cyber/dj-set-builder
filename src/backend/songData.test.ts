import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { asPlainText } from "./plainText";
import { getPlaylistSongs, searchSongs } from "./songData";
import { MAX_SONGS, playlistIdFrom } from "./spotify";

// These checks use a pretend internet, so they run without keys and never change.

const ID = "abcdefghijklmnopqrstuv";
const LINK = `https://open.spotify.com/playlist/${ID}`;

const track = (id: string | null, isrc?: string) => ({
  id,
  name: `Song ${id}`,
  type: "track",
  duration_ms: 200_000,
  artists: [{ name: "Halden" }],
  external_ids: { isrc },
});

const features = (id: string, tempo: number, key: number, isrc = "NONE") => ({
  href: `https://open.spotify.com/track/${id}`,
  isrc,
  tempo,
  key,
  mode: 0,
  energy: 0.8,
  loudness: -5,
  danceability: 0.7,
  valence: 0.5,
  acousticness: 0.1,
  instrumentalness: 0.2,
  speechiness: 0.05,
});

type Pretend = {
  items?: unknown[];
  total?: number;
  next?: string | null;
  playlistStatus?: number;
  known?: ReturnType<typeof features>[];
  reccoStatus?: number;
};
let asked: URL[];

function pretend(world: Pretend) {
  vi.stubGlobal("fetch", async (input: string) => {
    const url = new URL(input);
    asked.push(url);
    if (url.host === "accounts.spotify.com") {
      return Response.json({ access_token: "pass", expires_in: 3600 });
    }
    if (url.host === "api.reccobeats.com") {
      const ids = url.searchParams.get("ids")!.split(",");
      const content = (world.known ?? []).filter(
        (f) => ids.includes(f.href.split("/").pop()!) || ids.includes(f.isrc),
      );
      return Response.json({ content }, { status: world.reccoStatus ?? 200 });
    }
    if (url.pathname.endsWith("/search")) {
      return Response.json({ tracks: { items: world.items ?? [] } });
    }
    const items = (world.items ?? []).map((item) => ({ item }));
    return Response.json(
      { items, total: world.total ?? items.length, next: world.next ?? null },
      { status: world.playlistStatus ?? 200 },
    );
  });
}

beforeEach(() => {
  asked = [];
  vi.stubEnv("SPOTIFY_CLIENT_ID", "id");
  vi.stubEnv("SPOTIFY_CLIENT_SECRET", "secret");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("playlistIdFrom", () => {
  test.each([
    LINK,
    `${LINK}?si=123&pi=456`,
    `open.spotify.com/playlist/${ID}`,
    `https://open.spotify.com/intl-de/playlist/${ID}`,
    `spotify:playlist:${ID}`,
    `  ${LINK}  `,
  ])("reads %s", (link) => expect(playlistIdFrom(link)).toBe(ID));

  test.each(["", "house music", `https://open.spotify.com/album/${ID}`, `https://example.com/playlist/${ID}`, `${LINK}xyz`])(
    "refuses %j",
    (link) => expect(playlistIdFrom(link)).toBeNull(),
  );
});

describe("getPlaylistSongs", () => {
  test("fills in BPM and key", async () => {
    pretend({ items: [track("a")], known: [features("a", 138.048, 6)] });
    const { songs, songDataDown } = await getPlaylistSongs(LINK);
    expect(songs[0]).toMatchObject({ title: "Song a", bpm: 138, key: "F# minor" });
    expect(songDataDown).toBe(false);
  });

  test("tries other releases of a missing song, and takes the most common answer", async () => {
    pretend({
      items: [track("a", "ISRC1")],
      known: [features("x", 87, 0, "ISRC1"), features("y", 174, 0, "ISRC1"), features("z", 174, 0, "ISRC1")],
    });
    const { songs } = await getPlaylistSongs(LINK);
    expect(songs[0]).toMatchObject({ id: "a", bpm: 174, key: "C minor" });
  });

  test("keeps songs nobody knows, with BPM and key as null", async () => {
    pretend({ items: [track("a")] });
    const { songs } = await getPlaylistSongs(LINK);
    expect(songs[0]).toMatchObject({ bpm: null, key: null, energy: 5, sound: null });
  });

  test("skips podcasts and removed songs, and keeps a repeated song once", async () => {
    pretend({ items: [track("a"), null, { ...track("p"), type: "episode" }, track("a"), track(null)] });
    const { songs } = await getPlaylistSongs(LINK);
    expect(songs.map((song) => song.id)).toEqual(["a", "local-3"]);
  });

  test("still returns the songs when ReccoBeats is down, and says so", async () => {
    pretend({ items: [track("a")], reccoStatus: 500 });
    const { songs, songDataDown } = await getPlaylistSongs(LINK);
    expect(songs).toHaveLength(1);
    expect(songDataDown).toBe(true);
  });

  test("stops at the size limit and counts what it left out", async () => {
    pretend({ items: [track("a")], total: MAX_SONGS + 20, next: "more" });
    expect((await getPlaylistSongs(LINK)).leftOut).toBe(20);
    expect(asked.filter((url) => url.pathname.includes("/playlists/"))).toHaveLength(MAX_SONGS / 50);
  });

  test("explains a private playlist, a bad link and switched-off links", async () => {
    pretend({ playlistStatus: 404 });
    await expect(getPlaylistSongs(LINK)).rejects.toMatchObject({ code: "playlist-not-found" });
    await expect(getPlaylistSongs("nope")).rejects.toMatchObject({ code: "bad-link" });
    vi.stubEnv("PLAYLIST_LINKS", "off");
    await expect(getPlaylistSongs(LINK)).rejects.toMatchObject({ code: "links-off" });
  });
});

describe("searchSongs", () => {
  test("returns matches with BPM and key", async () => {
    pretend({ items: [track("a")], known: [features("a", 125, 2)] });
    expect((await searchSongs(" losing it ")).songs[0]).toMatchObject({ bpm: 125, key: "D minor" });
  });

  test("asks for words when there are none", async () => {
    await expect(searchSongs("  ")).rejects.toMatchObject({ code: "empty-search" });
  });
});

test("the plain list marks songs that need info", async () => {
  pretend({ items: [track("a"), track("b")], known: [features("a", 125, 2)] });
  const text = asPlainText(await getPlaylistSongs(LINK), { showEnergy: true });
  expect(text).toContain("2 songs. 1 have both BPM and key.");
  expect(text).toContain("125 BPM | D minor | energy 5");
  expect(text).toContain("BPM ? | key ? | energy 5 | NEEDS INFO");
});
