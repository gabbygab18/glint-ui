"use client";

import { MotionConfig, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface GaugeSegment {
  label: string;
  tokens: number;
  /** Any CSS color. Picked from a default palette when empty. */
  color?: string;
}

export interface TokenGaugeProps {
  segments: GaugeSegment[];
  /** Context window size in tokens. */
  limit: number;
  /** Fraction at which the gauge turns amber. Red comes at 95%. */
  warnAt?: number;
  /** Ring diameter in pixels. */
  size?: number;
  className?: string;
}

const PALETTE = ["var(--primary)", "#38bdf8", "#a78bfa", "#f472b6", "#fbbf24"];
const compact = (n: number) => (n >= 1000 ? `${Math.round(n / 100) / 10}k` : String(n));
const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * A context-window meter for AI chats: a ring split by what fills the context (system, files,
 * chat…), the percentage in the middle, and a legend. It turns amber, then red, as it fills.
 * Hover or focus a legend row to pick out its slice.
 */
export function TokenGauge({ segments, limit, warnAt = 0.8, size = 160, className }: TokenGaugeProps) {
  const [hot, setHot] = useState<number | null>(null);
  const used = segments.reduce((s, x) => s + x.tokens, 0);
  const ratio = Math.min(1, used / limit);
  const level = ratio >= 0.95 ? "full" : ratio >= warnAt ? "warn" : "ok";
  const stroke = 12;
  const radius = 50 - stroke / 2;
  const C = 2 * Math.PI * radius;
  const gap = segments.length > 1 ? 1.2 : 0;

  const lens = segments.map((s) => Math.max(0, (Math.min(s.tokens, limit) / limit) * C - gap));
  const arcs = segments.map((s, i) => {
    const start = lens.slice(0, i).reduce((a, l) => a + l + gap, 0);
    return { len: r2(lens[i]), offset: r2(-start), color: s.color ?? PALETTE[i % PALETTE.length] };
  });

  return (
    <MotionConfig reducedMotion="user">
      <div
        role="meter"
        aria-label="Context used"
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
        aria-valuetext={`${Math.round(ratio * 100)}% used, ${compact(used)} of ${compact(limit)} tokens`}
        className={cn("flex items-center gap-5", className)}
      >
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
            <circle cx="50" cy="50" r={radius} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-foreground/10" />
            {arcs.map((a, i) => (
              <motion.circle
                key={i}
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={a.color}
                strokeWidth={stroke}
                initial={{ strokeDasharray: `0 ${r2(C)}`, strokeDashoffset: a.offset }}
                animate={{ strokeDasharray: `${a.len} ${r2(C)}`, strokeDashoffset: a.offset, opacity: hot === null || hot === i ? 1 : 0.3 }}
                transition={{ type: "spring", bounce: 0.1, duration: 0.7 }}
              />
            ))}
          </svg>
          <div className="absolute inset-0 grid place-content-center text-center">
            <p
              className={cn(
                "font-display text-3xl font-bold tabular-nums transition-colors",
                level === "full" ? "text-destructive" : level === "warn" ? "text-amber-500" : "text-foreground",
              )}
            >
              {Math.round(ratio * 100)}%
            </p>
            <p className="text-[11px] tabular-nums text-muted-foreground">
              {compact(used)} / {compact(limit)}
            </p>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <ul className="space-y-0.5">
            {segments.map((s, i) => (
              <li key={s.label}>
                <button
                  type="button"
                  onPointerEnter={() => setHot(i)}
                  onPointerLeave={() => setHot(null)}
                  onFocus={() => setHot(i)}
                  onBlur={() => setHot(null)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    hot === i ? "bg-muted" : "",
                  )}
                >
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: arcs[i].color }} aria-hidden />
                  <span className="mr-auto truncate text-foreground">{s.label}</span>
                  <span className="tabular-nums text-muted-foreground">{compact(s.tokens)}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className={cn("mt-2 px-2 text-xs", level === "full" ? "text-destructive" : level === "warn" ? "text-amber-500" : "text-muted-foreground")}>
            {level === "full" ? "Almost full: older messages will be summarized." : level === "warn" ? "Getting full. Consider compacting." : `${compact(limit - used)} tokens left`}
          </p>
        </div>
      </div>
    </MotionConfig>
  );
}
