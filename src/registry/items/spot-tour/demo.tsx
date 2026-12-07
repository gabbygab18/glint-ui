"use client";

import { useState } from "react";
import { SpotTour } from "./spot-tour";

const steps = [
  { target: "#tour-search", title: "Find anything", body: "Search components, docs and settings from one box." },
  { target: "#tour-new", title: "Start a project", body: "Spin up a fresh workspace with your theme already applied." },
  { target: "#tour-stats", title: "Watch it grow", body: "Visitors and installs update here in real time." },
  { target: "#tour-avatar", title: "Make it yours", body: "Profile, billing and keyboard shortcuts live here." },
];

export default function Demo(p: Record<string, unknown>) {
  const [open, setOpen] = useState(true);
  return (
    <div className="relative h-[26rem] w-[min(40rem,92vw)] overflow-hidden rounded-3xl border border-border bg-card p-5 text-card-foreground">
      <div className="flex items-center gap-3">
        <span className="font-display text-lg font-bold">Glint</span>
        <div id="tour-search" className="ml-2 hidden h-9 flex-1 items-center rounded-full border border-border px-4 text-sm text-muted-foreground sm:flex">
          Search…
        </div>
        <button id="tour-new" type="button" className="ml-auto h-9 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground sm:ml-0">
          New project
        </button>
        <span id="tour-avatar" className="grid size-9 place-items-center rounded-full bg-muted text-xs font-bold">
          GU
        </span>
      </div>
      <div id="tour-stats" className="mt-6 grid grid-cols-3 gap-3">
        {[
          ["Visitors", "12.4k"],
          ["Installs", "3,201"],
          ["Stars", "980"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-border p-4">
            <p className="text-xs text-muted-foreground">{k}</p>
            <p className="mt-1 text-2xl font-bold">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 h-28 rounded-2xl bg-[linear-gradient(180deg,transparent,color-mix(in_oklab,var(--primary)_18%,transparent))]" />
      {!open && (
        <button type="button" onClick={() => setOpen(true)} className="mt-4 text-sm underline underline-offset-2">
          Restart tour
        </button>
      )}
      <SpotTour steps={steps} open={open} onOpenChange={setOpen} position="absolute" {...p} />
    </div>
  );
}
