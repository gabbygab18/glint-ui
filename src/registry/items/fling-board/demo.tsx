"use client";

import { useState } from "react";
import { FlingBoard } from "./fling-board";

export default function Demo(p: Record<string, unknown>) {
  const [gravity, setGravity] = useState(false);
  const [level, setLevel] = useState(60);
  const [count, setCount] = useState(3);
  const [view, setView] = useState("Dots");

  const items = [
    {
      id: "gravity",
      title: "Switch",
      content: (
        <label className="flex w-40 items-center justify-between text-sm">
          Gravity
          <button
            type="button"
            role="switch"
            aria-checked={gravity}
            onClick={() => setGravity(!gravity)}
            className={`relative h-6 w-10 rounded-full transition-colors ${gravity ? "bg-primary" : "bg-muted"}`}
          >
            <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left] ${gravity ? "left-[18px]" : "left-0.5"}`} />
          </button>
        </label>
      ),
    },
    {
      id: "range",
      title: `Range · ${level}`,
      content: <input type="range" min={0} max={100} value={level} onChange={(e) => setLevel(Number(e.target.value))} aria-label="Range" className="w-36 accent-[var(--primary)]" />,
    },
    {
      id: "stepper",
      title: "Stepper",
      content: (
        <div className="flex items-center gap-4 rounded-full border border-border px-2 py-1 text-sm">
          <button type="button" aria-label="Decrease" onClick={() => setCount(Math.max(0, count - 1))} className="size-7 rounded-full hover:bg-muted">
            −
          </button>
          <span className="w-4 text-center tabular-nums">{count}</span>
          <button type="button" aria-label="Increase" onClick={() => setCount(count + 1)} className="size-7 rounded-full hover:bg-muted">
            +
          </button>
        </div>
      ),
    },
    {
      id: "segmented",
      title: "Segmented",
      content: (
        <div role="radiogroup" aria-label="View" className="flex gap-1 rounded-full bg-muted p-1 text-xs">
          {["Dots", "Lines", "Mesh"].map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={view === v}
              onClick={() => setView(v)}
              className={`rounded-full px-3 py-1 ${view === v ? "bg-background text-foreground shadow" : "text-muted-foreground"}`}
            >
              {v}
            </button>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="w-[min(44rem,92vw)]">
      <FlingBoard
        {...p}
        gravity={gravity}
        items={items}
        className="h-[26rem] border border-border bg-background bg-[radial-gradient(color-mix(in_oklch,var(--foreground)_14%,transparent)_1px,transparent_1px)] [background-size:18px_18px]"
      />
      <p className="mt-3 text-center text-xs text-muted-foreground">Grab a card by its header and throw it. Flip Gravity.</p>
    </div>
  );
}
