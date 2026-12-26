import type { NextRequest } from "next/server";
import { Problem } from "@/backend/errors";
import { getPlaylistSongs } from "@/backend/songData";
import { DEFAULT_MINUTES, suggestOrder } from "@/brain/order";
import { setAsPlainText } from "@/brain/plainText";
import { isShape } from "@/brain/shapes";
import { testPlaylist } from "@/shared/testPlaylist";

// A page for judging the suggested order by eye, until there are screens.
// The screens will call the brain directly, so delete this once they work.

const MAX_MINUTES = 180;
const MAX_SHUFFLES = 10;

const reply = (text: string, status = 200) =>
  new Response(text, { status, headers: { "Cache-Control": "no-store" } });

/** Reads a number from the address, kept between two limits. */
function numberFrom(value: string | null, usual: number, least: number, most: number): number {
  const number = value ? Number(value) : usual;
  return Number.isFinite(number) ? Math.min(most, Math.max(least, number)) : usual;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const shape = searchParams.get("shape") ?? "slow-build";
  if (!isShape(shape)) return reply("Pick a shape: slow-build, waves or high-energy.\n", 400);
  const minutes = numberFrom(searchParams.get("minutes"), DEFAULT_MINUTES, 5, MAX_MINUTES);
  const shuffles = Math.floor(numberFrom(searchParams.get("shuffle"), 0, 0, MAX_SHUFFLES));

  const link = searchParams.get("link");
  let songs = testPlaylist;
  if (link) {
    try {
      ({ songs } = await getPlaylistSongs(link));
    } catch (error) {
      if (!(error instanceof Problem)) throw error;
      return reply(`${error.message}\n`, error.status);
    }
  }

  // Must-plays are typed as the start of a title, because ids are hard to read.
  const mustPlays: string[] = [];
  for (const words of (searchParams.get("must") ?? "").split(",")) {
    const title = words.trim().toLowerCase();
    if (!title) continue;
    const song = songs.find((s) => s.title.toLowerCase().startsWith(title));
    if (!song) return reply(`No song in this playlist starts with "${words.trim()}".\n`, 404);
    mustPlays.push(song.id);
  }

  const alreadyShown: string[][] = [];
  let set = suggestOrder({ songs, shape, minutes, mustPlays });
  for (let i = 0; i < shuffles; i++) {
    alreadyShown.push(set.songs.map((song) => song.id));
    set = suggestOrder({ songs, shape, minutes, mustPlays, alreadyShown });
  }
  return reply(setAsPlainText(set));
}
