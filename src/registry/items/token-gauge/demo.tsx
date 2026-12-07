"use client";

import { useState } from "react";
import { TokenGauge } from "./token-gauge";

const START = [
  { label: "System prompt", tokens: 6200 },
  { label: "Tools", tokens: 10400 },
  { label: "Files", tokens: 28600 },
  { label: "Conversation", tokens: 41800 },
];

const btn = "h-8 rounded-full border border-border px-3 text-xs font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function Demo(p: Record<string, unknown>) {
  const [segs, setSegs] = useState(START);
  const bump = (label: string, f: (n: number) => number) => setSegs((s) => s.map((x) => (x.label === label ? { ...x, tokens: Math.max(0, Math.round(f(x.tokens))) } : x)));
  return (
    <div className="w-[min(28rem,92vw)] rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-xl">
      <TokenGauge segments={segs} limit={128000} {...p} />
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={() => bump("Conversation", (n) => n + 7400)}>
          Send message
        </button>
        <button type="button" className={btn} onClick={() => bump("Files", (n) => n + 12800)}>
          Attach file
        </button>
        <button type="button" className={btn} onClick={() => bump("Conversation", (n) => n * 0.25)}>
          Compact
        </button>
        <button type="button" className={btn} onClick={() => setSegs(START)}>
          Reset
        </button>
      </div>
    </div>
  );
}
