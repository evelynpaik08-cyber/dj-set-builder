/** The rows of beats with nothing playing. */
export const EmptyBeats = () => (
  <div aria-hidden="true" className="relative mt-3 flex h-24 flex-col gap-1 max-md:-mx-4 md:h-30">
    {Array.from({ length: 21 }, (_, bar) => (
      <span
        key={bar}
        className={`absolute inset-y-0 -ml-px w-px ${bar % 8 === 2 ? "bg-[#7a7a7a]" : "bg-[#2a2a2a]"}`}
        style={{ left: `${bar * 5}%` }}
      />
    ))}
    {[0, 1].map((row) => (
      <div key={row} className="relative flex-1">
        <span className="absolute inset-x-0 top-1/2 h-px bg-[#444]" />
      </div>
    ))}
  </div>
);

type EmptyDeckProps = {
  tag: "Now" | "Next";
  spinning?: boolean;
  /** Only the record, without words around it. */
  bare?: boolean;
};

/** A deck with no song on it. While songs load, its record spins. */
export const EmptyDeck = ({ tag, spinning = false, bare = false }: EmptyDeckProps) => (
  <div aria-hidden="true" className={`deck text-ink-dim ${tag === "Next" ? "deck-next" : ""}`}>
    <div className={`deck-name ${bare ? "invisible" : ""}`}>
      <p className="text-[15px] leading-5 md:text-xl md:leading-6.5">Empty</p>
      <p className="text-[13px] leading-4.5 md:leading-5">{tag}</p>
    </div>
    <div className="deck-record">
      <div className={`absolute inset-0 bg-[url(/record-turn.webp)] bg-contain ${spinning ? "animate-play" : ""}`} />
    </div>
    <p className={`deck-numbers ${bare ? "invisible" : ""}`}>
      <span className="text-lg leading-5 font-bold md:text-[2.125rem] md:leading-9.5">---</span>
      <span className="text-[11px] max-md:hidden">BPM</span>
    </p>
  </div>
);
