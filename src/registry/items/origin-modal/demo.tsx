"use client";

import { useState, type MouseEvent } from "react";
import { OriginModal } from "./origin-modal";

const apps = [
  { name: "Calendar", emoji: "📅", bg: "#ef4444", text: "Three events today. Standup moved to 10:30." },
  { name: "Notes", emoji: "📝", bg: "#eab308", text: "Draft the launch post and pick the cover image." },
  { name: "Music", emoji: "🎧", bg: "#a855f7", text: "Your focus mix is ready: 42 minutes, no lyrics." },
  { name: "Maps", emoji: "🗺️", bg: "#22c55e", text: "Leave in 12 minutes to make the 3:00 ferry." },
  { name: "Photos", emoji: "🌄", bg: "#3b82f6", text: "18 new photos from Saturday are backed up." },
  { name: "Wallet", emoji: "💳", bg: "#0ea5e9", text: "Your card ending 4242 is set as the default." },
];

export default function Demo(p: Record<string, unknown>) {
  const [open, setOpen] = useState(false);
  // Kept after closing so the title stays put while the dialog shrinks away.
  const [app, setApp] = useState(apps[0]);
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);

  const launch = (app: (typeof apps)[number]) => (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    setApp(app);
    setOpen(true);
  };

  return (
    <div className="grid grid-cols-3 gap-5 rounded-3xl border border-border bg-card p-6 shadow-xl">
      {apps.map((a) => (
        <button key={a.name} type="button" onClick={launch(a)} className="group flex flex-col items-center gap-1.5 rounded-2xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="grid size-14 place-items-center rounded-2xl text-2xl shadow-lg transition-transform group-hover:scale-105 group-active:scale-95" style={{ background: a.bg }}>
            {a.emoji}
          </span>
          <span className="text-xs text-muted-foreground">{a.name}</span>
        </button>
      ))}
      <OriginModal
        {...p}
        open={open}
        origin={origin}
        onClose={() => setOpen(false)}
        title={app.name}
        description="Opened from the icon you tapped; closing shrinks it back there."
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="rounded-xl px-4 py-2 text-sm font-medium hover:bg-muted">
              Later
            </button>
            <button type="button" onClick={() => setOpen(false)} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
              Open {app.name}
            </button>
          </>
        }
      >
        <p className="leading-relaxed text-muted-foreground">{app.text}</p>
      </OriginModal>
    </div>
  );
}
