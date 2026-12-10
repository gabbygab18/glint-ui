"use client";

import { MotionConfig, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface DonutSlice {
  label: string;
  value: number;
  color?: string;
}

export interface SliceDonutProps {
  data: DonutSlice[];
  /** Chart size in pixels. */
  size?: number;
  /** Ring thickness in pixels. */
  thickness?: number;
  /** Put before numbers, e.g. "$". */
  prefix?: string;
  /** Center caption when nothing is highlighted. */
  totalLabel?: string;
  className?: string;
}

const PALETTE = ["#a3e635", "#38bdf8", "#f472b6", "#facc15", "#a78bfa", "#fb923c", "#34d399", "#f87171"];

function Num({ value, prefix }: { value: number; prefix: string }) {
  const n = useMotionValue(value);
  const shown = useTransform(n, (v) => prefix + Math.round(v).toLocaleString("en-US"));
  useEffect(() => {
    const c = animate(n, value, { duration: 0.6, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [n, value]);
  return <motion.span>{shown}</motion.span>;
}

/**
 * A donut chart you can poke at: pointing at a slice (or its legend row) lifts it out and puts
 * its number in the middle, and switching a legend row off folds that slice away while the rest
 * re-share the ring and the total counts to its new value.
 */
export function SliceDonut({ data, size = 220, thickness = 26, prefix = "", totalLabel = "Total", className }: SliceDonutProps) {
  const [hidden, setHidden] = useState<string[]>([]);
  const [hot, setHot] = useState<string | null>(null);

  const r = (size - thickness - 12) / 2;
  const C = Math.round(2 * Math.PI * r * 100) / 100;
  const shown = data.filter((d) => !hidden.includes(d.label));
  const total = shown.reduce((s, d) => s + d.value, 0);
  const color = (i: number) => data[i].color ?? PALETTE[i % PALETTE.length];

  // Each slice's start and length along the ring; hidden slices keep their place with length 0.
  const arcs = data.map((d, i) => {
    const before = data.slice(0, i).filter((x) => !hidden.includes(x.label)).reduce((s, x) => s + x.value, 0);
    const len = hidden.includes(d.label) || !total ? 0 : (d.value / total) * C;
    return { start: total ? (before / total) * C : 0, len };
  });
  const focus = hot && !hidden.includes(hot) ? data.find((d) => d.label === hot) : undefined;
  const pct = (v: number) => (total ? Math.round((v / total) * 100) : 0);

  const toggle = (label: string) =>
    setHidden((h) => (h.includes(label) ? h.filter((x) => x !== label) : h.length + 1 < data.length ? [...h, label] : h));

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", bounce: 0.15, duration: 0.6 }}>
      <div className={cn("flex flex-wrap items-center justify-center gap-6", className)}>
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="size-full -rotate-90"
            role="img"
            aria-label={shown.map((d) => `${d.label} ${prefix}${d.value} (${pct(d.value)}%)`).join(", ")}
            onPointerLeave={() => setHot(null)}
          >
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={thickness} className="text-foreground/5" />
            {data.map((d, i) => {
              const a = arcs[i];
              const gap = a.len > 6 ? 3 : 0;
              const on = focus?.label === d.label;
              return (
                <motion.circle
                  key={d.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={color(i)}
                  strokeLinecap="butt"
                  className="cursor-pointer"
                  onPointerEnter={() => setHot(d.label)}
                  initial={{ strokeDasharray: `0 ${C}`, strokeDashoffset: 0 }}
                  animate={{
                    strokeDasharray: `${Math.max(0, a.len - gap)} ${C}`,
                    strokeDashoffset: -a.start,
                    strokeWidth: on ? thickness + 10 : thickness,
                    opacity: focus && !on ? 0.35 : 1,
                  }}
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center" aria-live="polite">
            <p className="text-xs font-medium text-muted-foreground">{focus ? focus.label : totalLabel}</p>
            <p className="font-display text-2xl font-bold tabular-nums">
              <Num value={focus ? focus.value : total} prefix={prefix} />
            </p>
            <p className="h-4 text-xs tabular-nums text-muted-foreground">{focus ? `${pct(focus.value)}%` : ""}</p>
          </div>
        </div>

        <ul className="min-w-40 space-y-1" aria-label="Slices">
          {data.map((d, i) => {
            const off = hidden.includes(d.label);
            return (
              <li key={d.label}>
                <button
                  type="button"
                  aria-pressed={!off}
                  onClick={() => toggle(d.label)}
                  onPointerEnter={() => setHot(d.label)}
                  onPointerLeave={() => setHot(null)}
                  onFocus={() => setHot(d.label)}
                  onBlur={() => setHot(null)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    off && "text-muted-foreground",
                  )}
                >
                  <motion.span className="size-2.5 shrink-0 rounded-full" animate={{ scale: off ? 0.6 : 1, opacity: off ? 0.35 : 1 }} style={{ background: color(i) }} />
                  <span className={cn("flex-1 truncate", off && "line-through")}>{d.label}</span>
                  <span className="tabular-nums text-muted-foreground">{off ? "—" : `${pct(d.value)}%`}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </MotionConfig>
  );
}
