"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SplitCompareProps {
  /** Shown on the left of the divider. */
  before: ReactNode;
  /** Shown on the right of the divider. */
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** Starting divider position, 0 to 100. */
  initial?: number;
  className?: string;
}

/**
 * A before/after comparison: drag anywhere to move the divider, or focus the handle and use the
 * arrow keys. Both layers stay fully rendered; the top one is clipped, so nothing reflows.
 */
export function SplitCompare({ before, after, beforeLabel = "Before", afterLabel = "After", initial = 50, className }: SplitCompareProps) {
  const [pos, setPos] = useState(initial);
  const box = useRef<HTMLDivElement>(null);

  const fromPointer = (clientX: number) => {
    const b = box.current?.getBoundingClientRect();
    if (b) setPos(Math.max(0, Math.min(100, ((clientX - b.left) / b.width) * 100)));
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    fromPointer(e.clientX);
  };

  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    const next =
      e.key === "ArrowLeft" ? pos - step : e.key === "ArrowRight" ? pos + step : e.key === "Home" ? 0 : e.key === "End" ? 100 : null;
    if (next === null) return;
    e.preventDefault();
    setPos(Math.max(0, Math.min(100, next)));
  };

  return (
    <div
      ref={box}
      onPointerDown={onDown}
      onPointerMove={(e) => e.buttons === 1 && fromPointer(e.clientX)}
      className={cn("relative aspect-[16/10] w-full touch-none select-none overflow-hidden rounded-2xl border border-border bg-card", className)}
    >
      <div className="absolute inset-0">{after}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {before}
      </div>

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur" style={{ opacity: pos > 12 ? 1 : 0 }}>
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur" style={{ opacity: pos < 88 ? 1 : 0 }}>
        {afterLabel}
      </span>

      <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.5)]" style={{ left: `${pos}%` }} />
      <div
        role="slider"
        tabIndex={0}
        aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`${Math.round(pos)}% ${beforeLabel}`}
        onKeyDown={onKey}
        className="absolute top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full border-2 border-white bg-black/40 text-white shadow-xl backdrop-blur outline-none focus-visible:ring-4 focus-visible:ring-ring"
        style={{ left: `${pos}%` }}
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
        </svg>
      </div>
    </div>
  );
}
