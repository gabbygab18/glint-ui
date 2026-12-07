"use client";

import { HistoRange } from "./histo-range";

// Fixed pseudo-random prices (a seeded generator keeps server and browser in step).
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const prices = Array.from({ length: 600 }, (_, i) => {
  const peak = i % 3 === 0 ? 420 : 180;
  const spread = (rand() + rand() + rand() - 1.5) * 120;
  return Math.round(Math.min(800, Math.max(20, peak + spread)));
});

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(26rem,90vw)] rounded-3xl border border-border bg-card p-5 shadow-xl">
      <HistoRange data={prices} min={0} max={800} step={5} defaultValue={[120, 480]} label="Price" format={(n) => `$${n}`} {...p} />
    </div>
  );
}
