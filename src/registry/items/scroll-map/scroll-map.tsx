"use client";

import { MotionConfig, motion } from "motion/react";
import { useEffect, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { cn } from "@/lib/utils";

export interface MapSection {
  /** id of the section element inside the scrolling box. */
  id: string;
  label: string;
  /** Block color in the map. */
  color?: string;
}

export interface ScrollMapProps {
  /** The scrolling element the map mirrors. */
  container: RefObject<HTMLElement | null>;
  sections: MapSection[];
  /** Map height in pixels. */
  height?: number;
  className?: string;
}

type Block = { id: string; top: number; height: number };

/**
 * A minimap for a long scrolling area: each section is a block scaled to its real length, a
 * window shows what's on screen, and you drag the window or click a block to travel there.
 * The section you're reading is highlighted. Arrow keys and Page Up/Down work on the map.
 */
export function ScrollMap({ container, sections, height = 260, className }: ScrollMapProps) {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [view, setView] = useState({ top: 0, size: 1, total: 1 });

  useEffect(() => {
    const box = container.current;
    if (!box) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const base = box.getBoundingClientRect().top - box.scrollTop;
      setBlocks(
        sections.flatMap((s) => {
          const el = document.getElementById(s.id);
          if (!el) return [];
          const r = el.getBoundingClientRect();
          return [{ id: s.id, top: r.top - base, height: r.height }];
        }),
      );
      setView({ top: box.scrollTop, size: box.clientHeight, total: box.scrollHeight });
    };
    const schedule = () => (raf ||= requestAnimationFrame(measure));
    schedule();
    box.addEventListener("scroll", schedule, { passive: true });
    const ro = new ResizeObserver(schedule);
    ro.observe(box);
    if (box.firstElementChild) ro.observe(box.firstElementChild);
    return () => {
      cancelAnimationFrame(raf);
      box.removeEventListener("scroll", schedule);
      ro.disconnect();
    };
  }, [container, sections]);

  const scale = height / Math.max(1, view.total);
  const middle = view.top + view.size / 2;
  const current = blocks.find((b) => middle >= b.top && middle < b.top + b.height)?.id;
  const px = (n: number) => Math.round(n * scale * 10) / 10;

  const go = (top: number, smooth = false) => container.current?.scrollTo({ top, behavior: smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    const map = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - map.top;
    const windowTop = view.top * scale;
    const insideWindow = y >= windowTop && y <= windowTop + view.size * scale;
    // Grab the window where it was clicked; clicking elsewhere centers the window there first.
    const grab = insideWindow ? y - windowTop : (view.size * scale) / 2;
    if (!insideWindow) go(y / scale - view.size / 2, true);
    e.currentTarget.setPointerCapture(e.pointerId);
    const el = e.currentTarget;
    const move = (ev: globalThis.PointerEvent) => go((ev.clientY - map.top - grab) / scale);
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
  };

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowDown: 60, ArrowUp: -60, PageDown: view.size * 0.9, PageUp: -view.size * 0.9 }[e.key];
    if (step) go(view.top + step, e.key.startsWith("Page"));
    else if (e.key === "Home") go(0, true);
    else if (e.key === "End") go(view.total, true);
    else return;
    e.preventDefault();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("flex gap-2", className)}>
        <div
          role="scrollbar"
          aria-controls={container.current?.id || undefined}
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((view.top / Math.max(1, view.total - view.size)) * 100) || 0}
          aria-label="Page map"
          tabIndex={0}
          onPointerDown={onDown}
          onKeyDown={onKey}
          className="relative w-14 shrink-0 cursor-pointer touch-none select-none overflow-hidden rounded-lg bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={{ height }}
        >
          {blocks.map((b, i) => {
            const s = sections.find((x) => x.id === b.id)!;
            return (
              <div
                key={b.id}
                className={cn("absolute inset-x-1.5 overflow-hidden rounded-[3px] transition-opacity duration-300", b.id === current ? "opacity-100" : "opacity-45")}
                style={{ top: px(b.top) + 1, height: Math.max(3, px(b.height) - 2), background: s.color ?? `color-mix(in oklab, var(--foreground) ${18 + (i % 3) * 6}%, transparent)` }}
              >
                {/* A few faux text lines. */}
                <div className="space-y-[3px] p-1" aria-hidden>
                  <div className="h-[3px] w-3/5 rounded-full bg-background/60" />
                  {Array.from({ length: Math.min(12, Math.floor(px(b.height) / 6)) }, (_, k) => (
                    <div key={k} className="h-[2px] rounded-full bg-background/35" style={{ width: `${70 + ((k * 37) % 30)}%` }} />
                  ))}
                </div>
              </div>
            );
          })}
          <motion.div
            className="pointer-events-none absolute inset-x-0 rounded-md border-2 border-primary bg-primary/10"
            initial={false}
            animate={{ top: px(view.top), height: Math.max(12, px(view.size)) }}
            transition={{ type: "spring", bounce: 0, duration: 0.2 }}
          />
        </div>
        <ul className="relative w-28 text-xs" style={{ height }} aria-label="Sections">
          {blocks.map((b) => {
            const s = sections.find((x) => x.id === b.id)!;
            return (
              <li key={b.id} className="absolute inset-x-0" style={{ top: px(b.top) }}>
                <button
                  type="button"
                  onClick={() => go(b.top, true)}
                  aria-current={b.id === current ? "location" : undefined}
                  className={cn("max-w-full truncate rounded px-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", b.id === current ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground")}
                >
                  {s.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </MotionConfig>
  );
}
