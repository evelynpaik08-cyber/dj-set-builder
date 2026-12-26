import type { Song } from "@/shared/song";

/** 212000 milliseconds becomes "3:32". */
export function songLength({ durationMs }: Song) {
  if (!durationMs) return <span title="Length unknown">–</span>;
  const seconds = Math.floor((durationMs % 60_000) / 1000);
  return `${Math.floor(durationMs / 60_000)}:${String(seconds).padStart(2, "0")}`;
}
