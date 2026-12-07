"use client";

import { motion, useMotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface FillDotsProps {
  count: number;
  /** Controlled index. Leave empty to let the dots keep their own. */
  index?: number;
  onIndexChange?: (index: number) => void;
  /** Move on by itself. */
  autoplay?: boolean;
  /** Seconds per slide when autoplaying. */
  duration?: number;
  /** Hold the timer while the pointer or focus is on the dots. */
  pauseOnHover?: boolean;
  label?: string;
  className?: string;
}

/**
 * Carousel dots where the current one stretches into a pill that fills up while the slide plays,
 * then hands over to the next. Hovering or focusing pauses the fill; clicking a dot jumps there.
 */
export function FillDots({ count, index: controlled, onIndexChange, autoplay = true, duration = 4, pauseOnHover = true, label = "Slides", className }: FillDotsProps) {
  const [own, setOwn] = useState(0);
  const index = controlled ?? own;
  const progress = useMotionValue(0);
  const paused = useRef(false);

  const go = (i: number) => {
    const next = ((i % count) + count) % count;
    progress.set(0);
    if (controlled === undefined) setOwn(next);
    onIndexChange?.(next);
  };

  // Fill the current pill; when it is full, move on. Restarts whenever the index changes.
  useEffect(() => {
    progress.set(0);
    if (!autoplay || count < 2) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (!paused.current) progress.set(progress.get() + (now - last) / (duration * 1000));
      last = now;
      if (progress.get() >= 1) {
        progress.set(0);
        const next = (index + 1) % count;
        if (controlled === undefined) setOwn(next);
        onIndexChange?.(next);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, autoplay, duration, count]);

  const hold = (on: boolean) => {
    if (pauseOnHover) paused.current = on;
  };

  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex items-center gap-1.5 rounded-full bg-foreground/5 p-1.5", className)}
      onPointerEnter={() => hold(true)}
      onPointerLeave={() => hold(false)}
      onFocus={() => hold(true)}
      onBlur={() => hold(false)}
    >
      {Array.from({ length: count }, (_, i) => {
        const on = i === index;
        return (
          <button
            key={i}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            aria-current={on ? "true" : undefined}
            onClick={() => go(i)}
            className="group grid h-4 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <motion.span
              className={cn("relative block h-2 overflow-hidden rounded-full", on ? "bg-foreground/20" : "bg-foreground/25 group-hover:bg-foreground/45")}
              initial={false}
              animate={{ width: on ? 28 : 8 }}
              transition={{ type: "spring", bounce: 0.25, duration: 0.4 }}
            >
              {on && <motion.span className="absolute inset-0 origin-left rounded-full bg-primary" style={{ scaleX: autoplay ? progress : 1 }} />}
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}
