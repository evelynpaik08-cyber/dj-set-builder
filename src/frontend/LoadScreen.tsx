import { useRef, useState } from "react";
import { EmptyBeats, EmptyDeck } from "./EmptyDecks";
import { ShapeMeter } from "./EnergyMeter";
import { type Loaded, loadPlaylist } from "./songData";
import { BottomBar, HeaderButton, Stage } from "./Stage";

type Props = {
  onLoad: (loaded: Loaded, link: string) => void;
  onSample: () => void;
  /** Starts with an empty list. */
  onSearch: () => void;
  /** Missing when no playlist has been loaded yet. */
  onBack: (() => void) | undefined;
};

/** Where a set starts: two empty decks and a place for a playlist link. */
export function LoadScreen({ onLoad, onSample, onSearch, onBack }: Props) {
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState<string>();
  const field = useRef<HTMLInputElement>(null);

  const stopWith = (message: string) => {
    setProblem(message);
    setLoading(false);
    field.current?.focus();
  };

  const load = async () => {
    if (loading) return;
    if (!link.trim()) return stopWith("Paste a playlist link first. In Spotify, open the playlist, choose Share, then Copy link to playlist.");
    setProblem(undefined);
    setLoading(true);
    try {
      const loaded = await loadPlaylist(link);
      if (loaded.songs.length < 2) return stopWith("That playlist needs at least two songs to make a set.");
      setLoading(false);
      onLoad(loaded, link);
    } catch (error) {
      stopWith((error as Error).message);
    }
  };

  return (
    <div className="pb-24 md:flex md:h-dvh md:flex-col md:pb-0">
      <Stage
        header={onBack && <HeaderButton onClick={onBack}>Back to your songs</HeaderButton>}
        beats={<EmptyBeats />}
        now={<EmptyDeck tag="Now" spinning={loading} />}
        next={<EmptyDeck tag="Next" spinning={loading} />}
      >
        <section aria-label="Load a playlist" className="min-w-0 flex-1 max-md:pt-2">
          <h2 className="text-[26px] leading-8 font-bold tracking-tight md:text-3xl md:leading-9">Load a playlist</h2>
          <p className="mt-1.5 text-pretty text-ink-soft">
            Segwave puts your songs in order and shows you how to mix each one into the next.
          </p>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              load();
            }}
            className="mt-5 flex gap-1.5 md:mt-7"
          >
            <input
              ref={field}
              value={link}
              onChange={(event) => setLink(event.target.value)}
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Paste a public Spotify playlist link"
              aria-label="Public Spotify playlist link"
              aria-invalid={Boolean(problem)}
              aria-describedby={problem ? "link-problem" : undefined}
              className="h-12 min-w-0 flex-1 truncate rounded bg-key px-4 text-base text-ink placeholder:text-[#a6a6a6]"
            />
            <button
              type="submit"
              aria-disabled={loading}
              className="h-12 w-22 cursor-pointer rounded bg-ink text-[17px] font-bold text-black transition-[background-color,scale] duration-150 hover:bg-ink-soft active:scale-97 aria-disabled:cursor-default aria-disabled:bg-key aria-disabled:text-ink-soft md:w-32"
            >
              {loading ? "Loading" : "Load"}
            </button>
          </form>
          {problem && (
            <p id="link-problem" role="alert" className="mt-3 max-w-[68ch] text-[15px] text-pretty">
              {problem}
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-x-6">
            {[
              { label: "Pick songs one by one", onClick: onSearch },
              { label: "Try a sample playlist", onClick: onSample },
            ].map(({ label, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                className="cursor-pointer py-2.5 text-[15px] text-ink-soft underline decoration-white/40 underline-offset-4 transition-colors duration-150 hover:text-ink hover:decoration-ink"
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      </Stage>
      <BottomBar>
        <ShapeMeter count={14} />
      </BottomBar>
    </div>
  );
}
