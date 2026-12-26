import { Problem } from "./errors";
import { asPlainText } from "./plainText";
import type { SongResults } from "./songData";

/** Runs a lookup and answers with data, or with a plain list when `view=text`. */
export async function respond(
  view: string | null,
  showEnergy: boolean,
  lookUp: () => Promise<SongResults>,
): Promise<Response> {
  // Song data isn't stored anywhere, because Spotify's terms limit that.
  const headers = { "Cache-Control": "no-store" };
  const text = view === "text";
  try {
    const results = await lookUp();
    return text
      ? new Response(asPlainText(results, { showEnergy }), { headers })
      : Response.json(results, { headers });
  } catch (error) {
    if (!(error instanceof Problem)) throw error;
    const { code, message, status } = error;
    return text
      ? new Response(`${message}\n`, { status, headers })
      : Response.json({ error: { code, message } }, { status, headers });
  }
}
