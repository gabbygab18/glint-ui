"use client";

import { useEffect, useState } from "react";
import { RankShift } from "./rank-shift";

const START = [
  { id: "mara", name: "Mara", score: 1840 },
  { id: "jo", name: "Jo", score: 1710 },
  { id: "lena", name: "Lena", score: 1655 },
  { id: "you", name: "Rio", score: 1590 },
  { id: "sam", name: "Sam", score: 1420 },
  { id: "kai", name: "Kai", score: 1300 },
];

export default function Demo(p: Record<string, unknown>) {
  const [rows, setRows] = useState(START);
  const [live, setLive] = useState(true);

  const round = () => setRows((rs) => rs.map((r) => ({ ...r, score: r.score + Math.round(Math.random() * 260) })));

  useEffect(() => {
    if (!live) return;
    const t = window.setInterval(round, 2400);
    return () => window.clearInterval(t);
  }, [live]);

  return (
    <div className="w-[min(26rem,92vw)]">
      <RankShift rows={rows} highlightId="you" {...p} />
      <div className="mt-3 flex justify-center gap-2 text-xs">
        <button type="button" onClick={round} className="h-8 rounded-full border border-border px-3 font-medium hover:bg-muted">
          Next round
        </button>
        <button type="button" onClick={() => setLive((l) => !l)} className="h-8 rounded-full border border-border px-3 font-medium hover:bg-muted">
          {live ? "Pause" : "Auto-play"}
        </button>
        <button type="button" onClick={() => setRows(START)} className="h-8 rounded-full border border-border px-3 font-medium hover:bg-muted">
          Reset
        </button>
      </div>
    </div>
  );
}
