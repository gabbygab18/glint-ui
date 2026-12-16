"use client";

import { NavIcon } from "../../demo-kit";
import { PushAside } from "./push-aside";

const items = [
  { label: "Home", href: "#home", icon: <NavIcon name="home" /> },
  { label: "Discover", href: "#discover", icon: <NavIcon name="compass" /> },
  { label: "Saved", href: "#saved", icon: <NavIcon name="heart" /> },
  { label: "Messages", href: "#messages", icon: <NavIcon name="chat" /> },
  { label: "Profile", href: "#profile", icon: <NavIcon name="user" /> },
];

const trips = [
  { place: "Lisbon", when: "Mar 14 - 18", tint: "from-amber-300 to-rose-400" },
  { place: "Kyoto", when: "Apr 2 - 9", tint: "from-lime-300 to-emerald-500" },
  { place: "Oaxaca", when: "May 20 - 26", tint: "from-sky-300 to-indigo-500" },
];

export default function Demo(p: Record<string, unknown>) {
  const right = p.side === "right";
  return (
    <PushAside
      items={items}
      active="#home"
      header={<p className="text-lg font-semibold tracking-tight text-foreground">wander</p>}
      footer={<p className="text-xs text-muted-foreground">Signed in as Ana</p>}
      {...p}
      className="absolute inset-0"
    >
      <div className={`px-6 pt-20 sm:px-10 ${right ? "text-right" : ""}`}>
        <p className="text-sm text-muted-foreground">Good morning, Ana</p>
        <h3 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Your next trips</h3>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {trips.map((t) => (
            <div key={t.place} className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className={`h-20 bg-gradient-to-br ${t.tint}`} />
              <div className="p-3 text-left">
                <p className="font-medium text-foreground">{t.place}</p>
                <p className="text-xs text-muted-foreground">{t.when}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PushAside>
  );
}
