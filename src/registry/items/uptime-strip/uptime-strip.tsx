"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface UptimeDay {
  /** e.g. "Sep 14". */
  label: string;
  /** Percent up that day, or null when there is no data. */
  uptime: number | null;
  /** Optional note for the tooltip, e.g. "API latency spike". */
  note?: string;
}

export interface UptimeStripProps {
  days: UptimeDay[];
  title?: string;
  /** At or above this percent a day is green. */
  good?: number;
  /** At or above this percent a day is amber; below it, red. */
  fair?: number;
  className?: string;
}

const pct = (n: number) => `${+n.toFixed(2)}%`;

/**
 * A status-page uptime strip: one bar per day, colored by how that day went, with the overall
 * percentage above. Hover a bar, or focus the strip and use the arrow keys, to read the day.
 */
export function UptimeStrip({ days, title = "Uptime", good = 99.9, fair = 98, className }: UptimeStripProps) {
  const [active, setActive] = useState<number | null>(null);
  const known = days.filter((d) => d.uptime !== null) as (UptimeDay & { uptime: number })[];
  const overall = known.length ? known.reduce((s, d) => s + d.uptime, 0) / known.length : null;
  const tone = (u: number | null) => (u === null ? "bg-foreground/12" : u >= good ? "bg-emerald-500" : u >= fair ? "bg-amber-400" : "bg-red-500");
  const day = active !== null ? days[active] : null;

  const onKey = (e: KeyboardEvent) => {
    const last = days.length - 1;
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) setActive((a) => Math.min(last, Math.max(0, (a ?? last) + step)));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(last);
    else return;
    e.preventDefault();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full", className)}>
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="text-sm tabular-nums text-muted-foreground">{overall === null ? "No data" : `${pct(Math.round(overall * 100) / 100)} uptime`}</p>
        </div>

        <div
          role="group"
          tabIndex={0}
          aria-label={`${title}, last ${days.length} days. Use the arrow keys to read each day.`}
          onKeyDown={onKey}
          onBlur={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
          className="relative rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
        >
          <div className="flex h-9 items-end gap-[2px]">
            {days.map((d, i) => (
              <motion.span
                key={i}
                onPointerEnter={() => setActive(i)}
                className={cn("h-full flex-1 origin-bottom rounded-[3px] transition-opacity", tone(d.uptime), active !== null && active !== i && "opacity-45")}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: active === i ? 1.12 : 1 }}
                transition={{ type: "spring", bounce: 0.3, duration: 0.45, delay: active === null ? i * 0.006 : 0 }}
              />
            ))}
          </div>

          <AnimatePresence>
            {day && active !== null && (
              <motion.div
                key="tip"
                className="pointer-events-none absolute bottom-full z-10 mb-3 w-44 -translate-x-1/2 rounded-xl border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-xl"
                style={{ left: `clamp(5.5rem, ${Math.round(((active + 0.5) / days.length) * 1000) / 10}%, calc(100% - 5.5rem))` }}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4, transition: { duration: 0.1 } }}
                transition={{ duration: 0.15 }}
              >
                <p className="font-medium">{day.label}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-muted-foreground">
                  <span className={cn("size-2 rounded-full", tone(day.uptime))} />
                  {day.uptime === null ? "No data" : `${pct(day.uptime)} up`}
                </p>
                {day.note && <p className="mt-1 text-muted-foreground">{day.note}</p>}
              </motion.div>
            )}
          </AnimatePresence>
          <span className="sr-only" aria-live="polite">
            {day ? `${day.label}: ${day.uptime === null ? "no data" : `${pct(day.uptime)} up`}${day.note ? `, ${day.note}` : ""}` : ""}
          </span>
        </div>

        <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
          <span>{days.length} days ago</span>
          <span>Today</span>
        </div>
      </div>
    </MotionConfig>
  );
}
