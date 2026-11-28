import type { ReactNode } from "react";

/** Basit, tekrarlanabilir QR görünümü (demo; gerçekte esnafın POS'u okur) */
export function QrCode({ seed }: { seed: string }) {
  const n = 21;
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;

  const cells: ReactNode[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const finder = (cx: number, cy: number) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7;
      let on: boolean;
      if (finder(0, 0) || finder(n - 7, 0) || finder(0, n - 7)) {
        const lx = x < 7 ? x : x - (n - 7);
        const ly = y < 7 ? y : y - (n - 7);
        on = lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4);
      } else {
        h = (h * 1103515245 + 12345) >>> 0;
        on = (h >> 16) % 2 === 0;
      }
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />);
    }
  }

  return (
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} className="size-48 rounded-xl border border-line bg-white" aria-label="Kupon kodu">
      <g fill="#1b1d22">{cells}</g>
    </svg>
  );
}
