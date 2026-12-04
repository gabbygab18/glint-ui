"use client";

import { useState } from "react";
import { TapTone, useTapTone } from "./tap-tone";

export default function Demo(p: Record<string, unknown>) {
  const { play, muted } = useTapTone(typeof p.volume === "number" ? p.volume : undefined);
  const [on, setOn] = useState(false);
  const [n, setN] = useState(3);
  const [level, setLevel] = useState(60);

  return (
    <div className="w-80 rounded-2xl border border-border bg-card p-5 shadow-xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">Interface sounds</p>
          <p className="text-xs text-muted-foreground">{muted ? "Off. Turn them on to hear the controls." : "On. Try the controls below."}</p>
        </div>
        <TapTone {...p} />
      </div>

      <div className="mt-5 space-y-4 border-t border-border pt-4 text-sm text-foreground">
        <label className="flex items-center justify-between">
          Notifications
          <button
            type="button"
            role="switch"
            aria-checked={on}
            onClick={() => {
              setOn(!on);
              play(on ? "off" : "on");
            }}
            className={`relative h-6 w-10 rounded-full transition-colors ${on ? "bg-primary" : "bg-muted"}`}
          >
            <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left] ${on ? "left-[18px]" : "left-0.5"}`} />
          </button>
        </label>
        <div className="flex items-center justify-between">
          Guests
          <span className="flex items-center gap-3">
            <button type="button" aria-label="Fewer" onClick={() => (setN(Math.max(0, n - 1)), play("tap"))} className="size-7 rounded-full border border-border">
              −
            </button>
            <span className="w-4 text-center tabular-nums">{n}</span>
            <button type="button" aria-label="More" onClick={() => (setN(n + 1), play("tap"))} className="size-7 rounded-full border border-border">
              +
            </button>
          </span>
        </div>
        <label className="block">
          <span className="flex justify-between">
            Volume <span className="tabular-nums text-muted-foreground">{level}</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={level}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Math.round(v / 10) !== Math.round(level / 10)) play("tick");
              setLevel(v);
            }}
            className="mt-2 w-full accent-[var(--primary)]"
          />
        </label>
      </div>
    </div>
  );
}
