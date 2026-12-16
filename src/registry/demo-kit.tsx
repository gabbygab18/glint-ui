"use client";

// Shared sample content for demos. Not part of any component's source.
import { useId, type ReactNode } from "react";

/** Stable remote sample images (CORS-enabled, safe for WebGL textures). */
export const demoImages = (count: number, w = 600, h = 800) =>
  Array.from({ length: count }, (_, i) => `https://picsum.photos/seed/glint-${i + 1}/${w}/${h}`);

export const Title = ({ children }: { children: ReactNode }) => (
  <div className="pointer-events-none relative z-10 text-center">
    <p className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">{children}</p>
  </div>
);

export const Card = ({ title, body }: { title: string; body: string }) => (
  <div className="w-72 rounded-2xl border border-border bg-card p-6">
    <div className="mb-10 size-10 rounded-lg bg-gradient-to-br from-lime-300 to-cyan-400" />
    <h3 className="text-lg font-semibold text-foreground">{title}</h3>
    <p className="mt-1 text-sm text-muted-foreground">{body}</p>
  </div>
);

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export const dockItems = [
  { label: "Home", icon: icon("M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z") },
  { label: "Search", icon: icon("M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm10 3-5.2-5.2") },
  { label: "Mail", icon: icon("M3 6h18v12H3zm0 0 9 7 9-7") },
  { label: "Music", icon: icon("M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0z") },
  { label: "Settings", icon: icon("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.5 7.5 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7.5 7.5 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7.5 7.5 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7.5 7.5 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z") },
];

export const notifications = [
  { who: "Vercel", what: "Deployment ready", tint: "bg-white" },
  { who: "Supabase", what: "New sign-up: ana@acme.dev", tint: "bg-emerald-400" },
  { who: "GitHub", what: "PR #128 merged", tint: "bg-violet-400" },
  { who: "Stripe", what: "Payment received: $49.00", tint: "bg-indigo-400" },
  { who: "Linear", what: "ENG-42 moved to Done", tint: "bg-cyan-400" },
].map((n) => (
  <div key={n.who} className="flex w-80 items-center gap-3 rounded-xl border border-border bg-card/90 p-3">
    <span className={`size-9 shrink-0 rounded-lg ${n.tint}`} />
    <div>
      <p className="text-sm font-medium text-foreground">{n.who}</p>
      <p className="text-xs text-muted-foreground">{n.what}</p>
    </div>
  </div>
));

// Real brand marks (shared with the landing page).
export { stackLogos as logos } from "@/components/stack-logo";

export const stackCards = ["from-lime-300 to-emerald-500", "from-cyan-300 to-blue-600", "from-violet-300 to-fuchsia-600", "from-amber-200 to-orange-500"].map(
  (g, i) => (
    <div key={g} className={`grid h-64 w-52 place-items-end rounded-2xl bg-gradient-to-br p-4 shadow-2xl ${g}`}>
      <span className="text-4xl font-black text-black/70">0{i + 1}</span>
    </div>
  ),
);


// Filled icons from the Glint icon set, for nav and tab bar demos. Mask ids come from useId so two
// copies on one page never share a mask.
const solid = { fill: "currentColor", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const line = { ...solid, fill: "none" } as const;
const cut = { fill: "none", stroke: "#000", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const big = "matrix(1.06 0 0 1.06 -0.72 -0.72)";
export type NavIconName = "home" | "search" | "heart" | "user" | "bell" | "compass" | "bag" | "chat";

export function NavIcon({ name, className }: { name: NavIconName; className?: string }) {
  const m = `m${useId().replace(/[^\w-]/g, "")}`;
  const mask = (hole: ReactNode, body: ReactNode) => (
    <>
      <mask id={m} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff" />
        {hole}
      </mask>
      <g mask={`url(#${m})`}>{body}</g>
    </>
  );
  const body = {
    home: mask(<path d="M9.5 21v-4.5a2.5 2.5 0 0 1 5 0V21" {...cut} />, <path d="M3.5 10.2 12 3.5l8.5 6.7V19a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z" {...solid} />),
    search: (
      <g transform={big}>
        <path d="M4.5 11a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" {...solid} strokeWidth={1.89} />
        <path d="M16 16l4.5 4.5" {...line} strokeWidth={1.89} />
      </g>
    ),
    heart: (
      <g transform={big}>
        <path d="M12 20.5C7 17.5 3.5 14.2 3.5 9.8A4.3 4.3 0 0 1 7.8 5.5c1.7 0 3.2.9 4.2 2.4 1-1.5 2.5-2.4 4.2-2.4a4.3 4.3 0 0 1 4.3 4.3c0 4.4-3.5 7.7-8.5 10.7Z" {...solid} strokeWidth={1.89} />
      </g>
    ),
    user: (
      <g transform={big}>
        <path d="M8 8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM4.5 20.5c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6Z" {...solid} strokeWidth={1.89} />
      </g>
    ),
    bell: (
      <>
        <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15Z" {...solid} />
        <path d="M10 21h4M12 3v2" {...line} />
      </>
    ),
    compass: mask(<path d="M15.5 8.5l-2 5-5 2 2-5Z" {...cut} />, <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z" {...solid} />),
    bag: mask(
      <path d="M9.5 12a2.5 2.5 0 0 0 5 0" {...cut} />,
      <>
        <path d="M5 8h14l-1 11.2a2 2 0 0 1-2 1.8H8a2 2 0 0 1-2-1.8Z" {...solid} />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" {...line} />
      </>,
    ),
    chat: mask(
      <path d="M8.65 10.5a.35 .35 0 1 0 .7 0a.35 .35 0 1 0 -.7 0ZM12.15 10.5a.35 .35 0 1 0 .7 0a.35 .35 0 1 0 -.7 0ZM15.65 10.5a.35 .35 0 1 0 .7 0a.35 .35 0 1 0 -.7 0Z" fill="#000" stroke="#000" strokeWidth={1.89} />,
      <path d="M20 14.5a2.5 2.5 0 0 1-2.5 2.5H9.5L5 20.5v-14A2.5 2.5 0 0 1 7.5 4h10A2.5 2.5 0 0 1 20 6.5Z" {...solid} />,
    ),
  }[name];
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className ?? "size-5"}>
      {body}
    </svg>
  );
}
