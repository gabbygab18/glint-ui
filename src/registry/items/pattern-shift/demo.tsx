"use client";

import { useState } from "react";
import { PatternShift, type PatternMode } from "./pattern-shift";

const MODES: PatternMode[] = ["dots", "lines", "mesh"];

export default function Demo(p: Record<string, unknown>) {
  const [mode, setMode] = useState<PatternMode>("dots");

  return (
    <div className="absolute inset-0 grid place-items-center">
      <PatternShift {...p} mode={mode} />
      <div className="relative flex flex-col items-center gap-4">
        <p className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">Pattern Shift</p>
        <div role="radiogroup" aria-label="Pattern" className="flex gap-1 rounded-full border border-white/15 bg-black/50 p-1 backdrop-blur">
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-full px-4 py-1.5 text-sm capitalize transition-colors ${mode === m ? "bg-white text-black" : "text-white/70 hover:text-white"}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
