"use client";

import { useId, type ReactNode } from "react";
import { GridList } from "./grid-list";

// Filled glyphs from the Glint icon set. Cut-outs use a mask, so each needs its own id.
type Name = "leaf" | "ship" | "jar" | "mountain" | "fish" | "fog";
const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const solid = { ...line, fill: "currentColor" } as const;
const hole = { ...line, stroke: "#000" } as const;

function Glyph({ name }: { name: Name }) {
  const id = `m${useId().replace(/[^\w-]/g, "")}`;
  const cut = (shape: ReactNode, body: ReactNode) => (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff" />
        {shape}
      </mask>
      <g mask={`url(#${id})`}>{body}</g>
    </>
  );
  const art = {
    leaf: (
      <g transform="matrix(1.06 0 0 1.06 -0.72 -0.72)">
        {cut(
          <path d="M8 16l5.5-5.5" {...hole} strokeWidth={1.9} />,
          <>
            <path d="M5 19C4 11 8.5 4.5 19.5 4.5 19.5 15 13 20 5 19Z" {...solid} strokeWidth={1.9} />
            <path d="M3.5 20.5 5 19" {...line} strokeWidth={1.9} />
          </>,
        )}
      </g>
    ),
    ship: (
      <>
        <path d="M4.96 18.1 3.54 14.4Q3 13 4.5 13h15q1.5 0 .96 1.4l-1.42 3.7q-.54 1.4-2.04 1.4H7q-1.5 0-2.04-1.4ZM8.5 7h7A1.5 1.5 0 0 1 17 8.5v3a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 11.5v-3A1.5 1.5 0 0 1 8.5 7Z" {...solid} />
        <path d="M12 4v3" {...line} />
      </>
    ),
    jar: cut(
      <path d="M9.5 12.5h5" {...hole} />,
      <path d="M9 7h6a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3Zm-.3-4h6.6a1.2 1.2 0 0 1 1.2 1.2v1.6A1.2 1.2 0 0 1 15.3 7H8.7a1.2 1.2 0 0 1-1.2-1.2V4.2A1.2 1.2 0 0 1 8.7 3Z" {...solid} />,
    ),
    mountain: <path d="M20.3 19.5H3.7q-1.2 0-.66-1.07l5.42-10.86Q9 6.5 9.63 7.52l2.74 4.46q.63 1.02 1.33.04l1.1-1.54q.7-.98 1.32.05l4.76 7.94q.62 1.03-.58 1.03Z" {...solid} />,
    fish: cut(
      <path d="M6.65 11a.35.35 0 1 0 .7 0 .35.35 0 1 0-.7 0Z" {...hole} fill="#000" />,
      <path d="M16.5 12c-2 3.6-4.8 5.5-8 5.5s-5-2-6-5.5c1-3.5 2.8-5.5 6-5.5s6 1.9 8 5.5Zm3.61 3.7-3.22-2.9q-.89-.8 0-1.6l3.22-2.9q.89-.8.89.4v6.6q0 1.2-.89.4Z" {...solid} />,
    ),
    fog: (
      <>
        <path d="M7 15a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 6.5 4 4 0 0 1 17 15Z" {...solid} />
        <path d="M5 18.5h14M8 21.5h8" {...line} />
      </>
    ),
  }[name];
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      {art}
    </svg>
  );
}

const items = [
  { id: "a", title: "Moss Study", subtitle: "Ana Cruz", meta: "2.4 MB", mark: <Glyph name="leaf" />, background: "linear-gradient(135deg,#365314,#84cc16)" },
  { id: "b", title: "Night Ferry", subtitle: "Leo Park", meta: "5.1 MB", mark: <Glyph name="ship" />, background: "linear-gradient(135deg,#1e1b4b,#6366f1)" },
  { id: "c", title: "Clay Pots", subtitle: "Mia Santos", meta: "1.8 MB", mark: <Glyph name="jar" />, background: "linear-gradient(135deg,#7c2d12,#fb923c)" },
  { id: "d", title: "Salt Flats", subtitle: "Noah Reyes", meta: "3.3 MB", mark: <Glyph name="mountain" />, background: "linear-gradient(135deg,#334155,#cbd5e1)" },
  { id: "e", title: "Coral Notes", subtitle: "Ivy Lim", meta: "0.9 MB", mark: <Glyph name="fish" />, background: "linear-gradient(135deg,#831843,#f472b6)" },
  { id: "f", title: "Fog Hours", subtitle: "Sam Tan", meta: "4.0 MB", mark: <Glyph name="fog" />, background: "linear-gradient(135deg,#1f2937,#64748b)" },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(30rem,90vw)] rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-xl">
      <GridList items={items} {...p} />
    </div>
  );
}
