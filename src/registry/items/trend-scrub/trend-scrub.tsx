"use client";

import { AnimatePresence, MotionConfig, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

export interface TrendPoint {
  label: string;
  value: number;
}

export interface TrendScrubProps {
  data: TrendPoint[];
  title?: string;
  prefix?: string;
  suffix?: string;
  /** Digits after the decimal point. */
  decimals?: number;
  color?: string;
  /** Chart height in pixels. */
  height?: number;
  className?: string;
}

const W = 400;

function Num({ value, fmt }: { value: number; fmt: (n: number) => string }) {
  const n = useMotionValue(value);
  const shown = useTransform(n, fmt);
  useEffect(() => {
    const c = animate(n, value, { duration: 0.35, ease: "easeOut" });
    return () => c.stop();
  }, [n, value]);
  return <motion.span>{shown}</motion.span>;
}

/**
 * A stat card with a line chart you can scrub: drag or hover along it and a dot rides the line
 * while the big number and change rolls to that day. New data redraws the line in place.
 * Arrow keys step through points; Home and End jump to the ends.
 */
export function TrendScrub({ data, title = "Revenue", prefix = "", suffix = "", decimals = 0, color = "var(--primary)", height = 140, className }: TrendScrubProps) {
  const [at, setAt] = useState<number | null>(null);
  const id = useId();
  const last = data.length - 1;
  const i = at === null ? last : Math.min(at, last);
  const values = data.map((d) => d.value);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pad = (hi - lo) * 0.12 || 1;
  const x = (k: number) => (last ? (k / last) * W : W / 2);
  const y = (v: number) => height - ((v - lo + pad) / (hi - lo + pad * 2)) * height;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const line = data.map((d, k) => `${k ? "L" : "M"}${r2(x(k))},${r2(y(d.value))}`).join(" ");
  const area = `${line} L${W},${height} L0,${height} Z`;

  const fmt = (n: number) => `${prefix}${n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;
  const now = data[i]?.value ?? 0;
  const first = data[0]?.value ?? 0;
  const change = first ? ((now - first) / Math.abs(first)) * 100 : 0;
  const up = change >= 0;

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setAt(Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * last));
  };
  const onKey = (e: KeyboardEvent) => {
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setAt(Math.max(0, Math.min(last, next)));
  };

  const leftPct = r2((x(i) / W) * 100);
  const topPct = r2((y(now) / height) * 100);

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full", className)}>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{title}</p>
            <p className="font-display text-3xl font-bold tabular-nums">
              <Num value={now} fmt={fmt} />
            </p>
          </div>
          <div className="text-right">
            <p className={cn("text-sm font-semibold tabular-nums", up ? "text-emerald-500" : "text-rose-500")}>
              {up ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
            </p>
            <div className="relative h-4 overflow-hidden text-xs text-muted-foreground">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p key={data[i]?.label} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.15 }}>
                  {data[i]?.label}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div
          role="slider"
          tabIndex={0}
          aria-label={`${title} by day`}
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={i}
          aria-valuetext={`${data[i]?.label}: ${fmt(now)}`}
          onPointerMove={pick}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            pick(e);
          }}
          onPointerLeave={(e) => e.pointerType === "mouse" && setAt(null)}
          onKeyDown={onKey}
          onBlur={() => setAt(null)}
          className="relative cursor-crosshair touch-none rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={{ height }}
        >
          <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
            <defs>
              <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor={color} stopOpacity={0.35} />
                <stop offset="1" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <motion.path d={area} fill={`url(#${id}-fill)`} initial={{ opacity: 0 }} animate={{ d: area, opacity: 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
            <motion.path
              d={line}
              fill="none"
              stroke={color}
              strokeWidth={2.25}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }}
              animate={{ d: line, pathLength: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], pathLength: { duration: 1.1 } }}
            />
          </svg>
          {/* Guide and dot are HTML so they stay round however the chart stretches. */}
          <motion.div
            className="pointer-events-none absolute inset-y-0 w-px bg-foreground/25"
            initial={false}
            animate={{ left: `${leftPct}%`, opacity: at === null ? 0 : 1 }}
            transition={{ type: "spring", bounce: 0, duration: 0.25 }}
          />
          <motion.div
            className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card"
            style={{ background: color, boxShadow: `0 0 0 5px color-mix(in oklab, ${color} 25%, transparent)` }}
            initial={false}
            animate={{ left: `${leftPct}%`, top: `${topPct}%` }}
            transition={{ type: "spring", bounce: 0, duration: 0.25 }}
          />
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-muted-foreground" aria-hidden>
          <span>{data[0]?.label}</span>
          <span>{data[last]?.label}</span>
        </div>
      </div>
    </MotionConfig>
  );
}
