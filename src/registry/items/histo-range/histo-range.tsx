"use client";

import { MotionConfig, motion } from "motion/react";
import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

export interface HistoRangeProps {
  /** The raw values the histogram is built from (e.g. every product price). */
  data: number[];
  min?: number;
  max?: number;
  step?: number;
  /** Number of histogram bars. */
  bins?: number;
  defaultValue?: [number, number];
  onChange?: (range: [number, number], count: number) => void;
  /** Formats values for the labels and screen readers. */
  format?: (n: number) => string;
  label?: string;
  className?: string;
}

/**
 * A two-handle range slider sitting on a histogram of the data. Bars inside the range light up
 * and the label shows how many results it keeps. Drag either handle, or click the track to move
 * the nearest one; arrow keys, Page Up/Down, Home and End work on each handle.
 */
export function HistoRange({
  data,
  min: minProp,
  max: maxProp,
  step = 1,
  bins = 32,
  defaultValue,
  onChange,
  format = (n) => String(n),
  label = "Range",
  className,
}: HistoRangeProps) {
  const min = minProp ?? Math.floor(Math.min(...data));
  const max = maxProp ?? Math.ceil(Math.max(...data));
  const [range, setRange] = useState<[number, number]>(defaultValue ?? [min, max]);
  const track = useRef<HTMLDivElement>(null);
  const active = useRef<0 | 1>(0);

  const counts = useMemo(() => {
    const c = new Array(bins).fill(0);
    for (const v of data) c[Math.min(bins - 1, Math.max(0, Math.floor(((v - min) / (max - min)) * bins)))]++;
    return c;
  }, [data, bins, min, max]);
  const peak = Math.max(1, ...counts);
  const inRange = data.filter((v) => v >= range[0] && v <= range[1]).length;

  // Two decimals: long float strings differ between server HTML and the browser.
  const pct = (v: number) => Math.round(((v - min) / (max - min)) * 10000) / 100;
  const snap = (v: number) => Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min));

  const set = (i: 0 | 1, v: number) => {
    const next: [number, number] = [...range];
    next[i] = i === 0 ? Math.min(snap(v), range[1]) : Math.max(snap(v), range[0]);
    if (next[0] === range[0] && next[1] === range[1]) return;
    setRange(next);
    onChange?.(next, data.filter((x) => x >= next[0] && x <= next[1]).length);
  };

  const valueAt = (e: PointerEvent) => {
    const r = track.current!.getBoundingClientRect();
    return min + ((e.clientX - r.left) / r.width) * (max - min);
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    const v = valueAt(e);
    // Nearest handle; when both sit together, pick by direction from them.
    active.current = Math.abs(v - range[0]) < Math.abs(v - range[1]) || (range[0] === range[1] && v < range[0]) ? 0 : 1;
    e.preventDefault(); // keep focus on the handle we move to
    e.currentTarget.setPointerCapture(e.pointerId);
    set(active.current, v);
    (e.currentTarget.querySelectorAll<HTMLElement>("[role=slider]")[active.current] as HTMLElement | undefined)?.focus();
  };

  const onKey = (i: 0 | 1) => (e: KeyboardEvent) => {
    const big = Math.max(step, (max - min) / 10);
    const delta = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: big, PageDown: -big }[e.key];
    if (delta !== undefined) set(i, range[i] + delta);
    else if (e.key === "Home") set(i, i === 0 ? min : range[0]);
    else if (e.key === "End") set(i, i === 1 ? max : range[1]);
    else return;
    e.preventDefault();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full", className)}>
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <p className="text-sm font-medium text-foreground">
            {label}{" "}
            <span className="tabular-nums text-muted-foreground">
              {format(range[0])} – {format(range[1])}
            </span>
          </p>
          <p className="text-xs tabular-nums text-muted-foreground" aria-live="polite">
            {inRange} result{inRange === 1 ? "" : "s"}
          </p>
        </div>

        <div className="flex h-20 items-end gap-px" aria-hidden>
          {counts.map((c, i) => {
            const mid = min + ((i + 0.5) / bins) * (max - min);
            const on = mid >= range[0] && mid <= range[1];
            return (
              <motion.span
                key={i}
                className={cn("flex-1 origin-bottom rounded-t-[3px] transition-colors duration-200", on ? "bg-primary" : "bg-foreground/12")}
                style={{ height: `${Math.max(4, Math.round((c / peak) * 100))}%` }}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: i * 0.012, type: "spring", bounce: 0.2, duration: 0.5 }}
              />
            );
          })}
        </div>

        <div ref={track} onPointerDown={onDown} onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && set(active.current, valueAt(e))} className="relative h-6 cursor-pointer touch-none">
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-foreground/12" />
          <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-primary" style={{ left: `${pct(range[0])}%`, right: `${100 - pct(range[1])}%` }} />
          {([0, 1] as const).map((i) => (
            <div
              key={i}
              role="slider"
              tabIndex={0}
              aria-label={i === 0 ? `Minimum ${label.toLowerCase()}` : `Maximum ${label.toLowerCase()}`}
              aria-valuemin={i === 0 ? min : range[0]}
              aria-valuemax={i === 0 ? range[1] : max}
              aria-valuenow={range[i]}
              aria-valuetext={format(range[i])}
              onKeyDown={onKey(i)}
              className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-background shadow-md transition-transform hover:scale-110 focus-visible:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
              style={{ left: `${pct(range[i])}%`, zIndex: range[0] === range[1] && i === 0 ? 2 : 1 }}
            />
          ))}
        </div>
        <div className="flex justify-between text-[11px] tabular-nums text-muted-foreground">
          <span>{format(min)}</span>
          <span>{format(max)}</span>
        </div>
      </div>
    </MotionConfig>
  );
}
