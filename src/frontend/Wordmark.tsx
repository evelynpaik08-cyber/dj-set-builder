const BARS = [3, 7, 4, 11, 6, 15, 9, 18, 7, 12, 5, 8, 3];

function Wave() {
  return (
    <svg viewBox="0 0 52 20" className="h-4 w-auto text-groove sm:h-5" aria-hidden="true">
      {BARS.map((height, i) => (
        <rect key={i} x={i * 4 + 1} y={10 - height / 2} width="1.5" height={height} rx="0.75" fill="currentColor" />
      ))}
    </svg>
  );
}

export function Wordmark() {
  return (
    <h1 className="flex items-center justify-center gap-4 text-xl font-light tracking-[0.22em] uppercase sm:text-2xl">
      <Wave />
      {/* The gap after the last letter would push the name off center. */}
      <span className="-mr-[0.22em]">Segwave</span>
      <Wave />
    </h1>
  );
}
