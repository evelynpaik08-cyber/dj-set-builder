/** The rows of beats with nothing playing. */
export const EmptyBeats = () => (
  <div aria-hidden="true" className="relative pt-6 md:mx-6 md:pt-7.5">
    {Array.from({ length: 21 }, (_, bar) => (
      <span
        key={bar}
        className={`absolute bottom-0 -ml-px w-px ${bar % 8 === 2 ? "top-4.5 bg-[#7a7a7a] md:top-6" : "top-6 bg-[#2a2a2a] md:top-7.5"}`}
        style={{ left: `${bar * 5}%` }}
      />
    ))}
    {[0, 1].map((row) => (
      <div key={row} className={`relative h-(--row) ${row ? "mt-1" : ""}`}>
        <span className="absolute inset-x-0 top-1/2 h-px bg-[#444]" />
      </div>
    ))}
  </div>
);

/** A deck with no song on it. While songs load, its record spins. */
export const EmptyDeck = ({ tag, spinning = false }: { tag: "Now" | "Next"; spinning?: boolean }) => (
  <div aria-hidden="true" className="flex min-w-0 flex-col text-ink-dim">
    <div className="flex justify-between text-[13px] leading-5 md:h-12">
      <p className="md:text-[15px]">Empty</p>
      <p>{tag}</p>
    </div>
    <div className="grid flex-1 place-items-center content-end py-1.5 md:py-0">
      <div className="relative -mx-2 aspect-square w-[min(6rem,100%+1rem)] bg-[url(/record.webp)] bg-contain md:-mx-3 md:w-[min(100%+1.5rem,var(--deck-height)-6.25rem)]">
        <div className={`absolute inset-0 bg-[url(/record-turn.webp)] bg-contain ${spinning ? "animate-play" : ""}`} />
      </div>
    </div>
    <p className="font-mono text-2xl leading-7 font-bold md:text-4xl md:leading-10">
      ---<span className="ml-1.5 text-[11px] font-normal md:text-[13px]">BPM</span>
    </p>
  </div>
);
