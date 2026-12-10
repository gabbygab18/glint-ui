"use client";

import { useId, useState, type MouseEvent, type ReactNode } from "react";
import { OriginModal } from "./origin-modal";

// Filled glyphs from the Glint icon set. Cut-outs use a mask, so each needs its own id.
type Name = "calendar" | "notes" | "music" | "map" | "photo" | "wallet";
const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const solid = { ...line, fill: "currentColor" } as const;
const hole = { ...line, stroke: "#000" } as const;
const dot = { ...hole, fill: "#000" } as const;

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
    calendar: cut(
      <path d="M7.65 14a.35.35 0 1 0 .7 0 .35.35 0 1 0-.7 0Zm4 0a.35.35 0 1 0 .7 0 .35.35 0 1 0-.7 0Zm4 0a.35.35 0 1 0 .7 0 .35.35 0 1 0-.7 0Zm-8 3a.35.35 0 1 0 .7 0 .35.35 0 1 0-.7 0Zm4 0a.35.35 0 1 0 .7 0 .35.35 0 1 0-.7 0Z" {...dot} />,
      <>
        <path d="M6.5 5h11a3 3 0 0 1 3 3v9.5a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z" {...solid} />
        <path d="M8 3v4m8-4v4M3.5 10h17" {...line} />
      </>,
    ),
    notes: cut(
      <path d="M13 3.5V7a1.5 1.5 0 0 0 1.5 1.5H18M8.5 13h7m-7 3.5h5" {...hole} />,
      <path d="M6.5 3H13l5.5 5.5V19a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" {...solid} />,
    ),
    music: (
      <>
        <path d="M5 14h.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V16a2 2 0 0 1 2-2Zm13.5 0h.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-.5a2 2 0 0 1-2-2V16a2 2 0 0 1 2-2Z" {...solid} />
        <path d="M4 15v-3a8 8 0 0 1 16 0v3" {...line} />
      </>
    ),
    map: (
      <g transform="matrix(1.06 0 0 1.06 -0.72 -0.72)">
        {cut(<path d="M9 4.5V17m6-10v12.5" {...hole} strokeWidth={1.9} />, <path d="M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5-5.5 2.5Z" {...solid} strokeWidth={1.9} />)}
      </g>
    ),
    photo: cut(
      <>
        <path d="m5.5 17 4-3.5 3.5 3 3-2.5 2.5 2" {...hole} />
        <path d="M7.2 9.5a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 1 0-2.6 0Z" {...dot} />
      </>,
      <path d="M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z" {...solid} />,
    ),
    wallet: (
      <g transform="matrix(1.06 0 0 1.06 -0.72 -0.72)">
        {cut(
          <path d="M15.5 14a1 1 0 1 0 2 0 1 1 0 1 0-2 0Z" {...dot} strokeWidth={1.9} />,
          <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3h1a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 20H6.5A2.5 2.5 0 0 1 4 17.5Z" {...solid} strokeWidth={1.9} />,
        )}
      </g>
    ),
  }[name];
  return (
    <svg viewBox="0 0 24 24" className="size-7" aria-hidden>
      {art}
    </svg>
  );
}

const apps = [
  { name: "Calendar", icon: "calendar" as Name, bg: "#ef4444", text: "Three events today. Standup moved to 10:30." },
  { name: "Notes", icon: "notes" as Name, bg: "#eab308", text: "Draft the launch post and pick the cover image." },
  { name: "Music", icon: "music" as Name, bg: "#a855f7", text: "Your focus mix is ready: 42 minutes, no lyrics." },
  { name: "Maps", icon: "map" as Name, bg: "#22c55e", text: "Leave in 12 minutes to make the 3:00 ferry." },
  { name: "Photos", icon: "photo" as Name, bg: "#3b82f6", text: "18 new photos from Saturday are backed up." },
  { name: "Wallet", icon: "wallet" as Name, bg: "#0ea5e9", text: "Your card ending 4242 is set as the default." },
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
          <span className="grid size-14 place-items-center rounded-2xl text-white shadow-lg transition-transform group-hover:scale-105 group-active:scale-95" style={{ background: a.bg }}>
            <Glyph name={a.icon} />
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
