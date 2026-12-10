"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { TrendScrub } from "./trend-scrub";

// Seeded so the server and browser draw the same line.
function series(seed: number, base: number, drift: number) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  let v = base;
  return Array.from({ length: 30 }, (_, k) => {
    v = Math.max(base * 0.4, v + (rnd() - 0.45) * base * 0.08 + drift);
    return { label: `Nov ${k + 1}`, value: Math.round(v) };
  });
}

const ranges = {
  Visitors: { data: series(7, 4200, 30), prefix: "", suffix: "" },
  Revenue: { data: series(19, 1800, 12), prefix: "$", suffix: "" },
  Signups: { data: series(42, 240, -1), prefix: "", suffix: "" },
};
type Key = keyof typeof ranges;

export default function Demo(p: Record<string, unknown>) {
  const [k, setK] = useState<Key>("Revenue");
  const r = ranges[k];
  return (
    <div className="w-[min(30rem,92vw)] rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-xl">
      <div role="tablist" aria-label="Metric" className="mb-4 flex gap-1 rounded-xl bg-muted p-1 text-xs font-medium">
        {(Object.keys(ranges) as Key[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={k === key}
            onClick={() => setK(key)}
            className="relative flex-1 rounded-lg py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {k === key && <motion.span layoutId="ts-tab" className="absolute inset-0 rounded-lg bg-background shadow-sm" transition={{ type: "spring", bounce: 0.15, duration: 0.4 }} />}
            <span className="relative">{key}</span>
          </button>
        ))}
      </div>
      <TrendScrub data={r.data} prefix={r.prefix} suffix={r.suffix} {...p} title={k} />
    </div>
  );
}
