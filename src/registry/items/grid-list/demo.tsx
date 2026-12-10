"use client";

import { GridList } from "./grid-list";

const items = [
  { id: "a", title: "Moss Study", subtitle: "Ana Cruz", meta: "2.4 MB", mark: "🌿", background: "linear-gradient(135deg,#365314,#84cc16)" },
  { id: "b", title: "Night Ferry", subtitle: "Leo Park", meta: "5.1 MB", mark: "⛴️", background: "linear-gradient(135deg,#1e1b4b,#6366f1)" },
  { id: "c", title: "Clay Pots", subtitle: "Mia Santos", meta: "1.8 MB", mark: "🏺", background: "linear-gradient(135deg,#7c2d12,#fb923c)" },
  { id: "d", title: "Salt Flats", subtitle: "Noah Reyes", meta: "3.3 MB", mark: "🧂", background: "linear-gradient(135deg,#334155,#cbd5e1)" },
  { id: "e", title: "Coral Notes", subtitle: "Ivy Lim", meta: "0.9 MB", mark: "🪸", background: "linear-gradient(135deg,#831843,#f472b6)" },
  { id: "f", title: "Fog Hours", subtitle: "Sam Tan", meta: "4.0 MB", mark: "🌫️", background: "linear-gradient(135deg,#1f2937,#64748b)" },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(30rem,90vw)] rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-xl">
      <GridList items={items} {...p} />
    </div>
  );
}
