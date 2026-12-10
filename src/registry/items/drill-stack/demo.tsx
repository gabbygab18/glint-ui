"use client";

import { Bell, Lock, Monitor, Moon, Sun, Type, Wifi } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { DrillStack, type DrillPage } from "./drill-stack";

function Toggle({ label, on: start = false }: { label: string; on?: boolean }) {
  const [on, setOn] = useState(start);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setOn(!on)}
      className="flex w-full items-center justify-between rounded-2xl bg-muted/50 px-3.5 py-3 text-left text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {label}
      <span className={cn("flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200", on ? "justify-end bg-primary" : "justify-start bg-foreground/20")}>
        <motion.span layout transition={{ type: "spring", bounce: 0.25, duration: 0.35 }} className="size-5 rounded-full bg-white shadow-sm" />
      </span>
    </button>
  );
}

function Brightness() {
  const [v, setV] = useState(70);
  return (
    <div className="rounded-2xl bg-muted/50 p-3.5">
      <div className="mb-2 flex justify-between text-sm font-medium">
        Brightness <span className="tabular-nums text-muted-foreground">{v}%</span>
      </div>
      <input type="range" min={0} max={100} value={v} onChange={(e) => setV(+e.target.value)} aria-label="Brightness" className="w-full accent-[var(--primary)]" />
    </div>
  );
}

const icon = "size-4";
const root: DrillPage = {
  title: "Settings",
  items: [
    { label: "Wi-Fi", hint: "Studio", icon: <Wifi className={icon} />, page: { title: "Wi-Fi", content: <div className="space-y-2"><Toggle label="Wi-Fi" on /><Toggle label="Ask to join networks" /></div> } },
    { label: "Notifications", icon: <Bell className={icon} />, page: { title: "Notifications", content: <div className="space-y-2"><Toggle label="Show previews" on /><Toggle label="Sounds" on /><Toggle label="Badges" /></div> } },
    {
      label: "Display",
      hint: "Auto",
      icon: <Monitor className={icon} />,
      page: {
        title: "Display",
        items: [
          { label: "Appearance", hint: "Dark", icon: <Moon className={icon} />, page: { title: "Appearance", items: [{ label: "Light", icon: <Sun className={icon} /> }, { label: "Dark", hint: "✓", icon: <Moon className={icon} /> }] } },
          { label: "Text size", hint: "Medium", icon: <Type className={icon} />, page: { title: "Text size", content: <p className="px-1 text-sm leading-relaxed text-muted-foreground">Drag to pick a size that is easy to read. Apps that support it follow along.</p> } },
        ],
        content: <Brightness />,
      },
    },
    { label: "Privacy", icon: <Lock className={icon} />, page: { title: "Privacy", content: <div className="space-y-2"><Toggle label="Share analytics" /><Toggle label="Personalized tips" on /></div> } },
  ],
};

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(22rem,90vw)]">
      <DrillStack root={root} {...p} />
    </div>
  );
}
