import type { NextRequest } from "next/server";
import { respond } from "@/backend/respond";
import { searchSongs } from "@/backend/songData";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  return respond(searchParams.get("view"), false, () =>
    searchSongs(searchParams.get("q") ?? ""),
  );
}
