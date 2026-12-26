import type { NextRequest } from "next/server";
import { respond } from "@/backend/respond";
import { getPlaylistSongs } from "@/backend/songData";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  return respond(searchParams.get("view"), true, () =>
    getPlaylistSongs(searchParams.get("link") ?? ""),
  );
}
