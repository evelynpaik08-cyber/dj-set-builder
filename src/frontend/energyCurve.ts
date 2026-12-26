const LOWEST = 1;
const HIGHEST = 10;
/** Empty space above and below the line, out of 100. */
const MARGIN = 8;

/** How far down the picture an energy score sits, from 0 (top) to 100 (bottom). */
export function heightOf(energy: number): number {
  const share = (energy - LOWEST) / (HIGHEST - LOWEST);
  return 100 - MARGIN - share * (100 - 2 * MARGIN);
}

/**
 * Draws a smooth line through every song, as an SVG path in a 100 by 100 box.
 * It never curves past a song's real energy, so the peaks are true.
 */
export function energyPath(energies: number[]): string {
  const step = 100 / (energies.length - 1);
  const y = energies.map(heightOf);
  const rise = y.slice(1).map((end, i) => end - y[i]);
  // How steep the line is at each song. It's flat at peaks, dips and both ends.
  const slope = y.map((_, i) => {
    const [before, after] = [rise[i - 1], rise[i]];
    if (before === undefined || after === undefined || before * after <= 0) return 0;
    return (2 * before * after) / (before + after);
  });
  const curves = rise.map((_, i) => {
    const [from, to] = [i * step, (i + 1) * step];
    return `C${from + step / 3} ${y[i] + slope[i] / 3} ${to - step / 3} ${y[i + 1] - slope[i + 1] / 3} ${to} ${y[i + 1]}`;
  });
  return `M0 ${y[0]}${curves.join("")}`;
}
