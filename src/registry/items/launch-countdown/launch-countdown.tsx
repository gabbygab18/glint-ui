"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface LaunchCountdownProps {
  /** When the countdown ends: a Date, a timestamp in ms, or a date string. */
  target: Date | number | string;
  /** Shown when the countdown reaches zero. */
  doneText?: string;
  /** Called once when it reaches zero. */
  onDone?: () => void;
  className?: string;
}

const UNITS = [
  { label: "Days", ms: 86_400_000 },
  { label: "Hours", ms: 3_600_000 },
  { label: "Minutes", ms: 60_000 },
  { label: "Seconds", ms: 1000 },
];

function split(left: number) {
  let rest = Math.max(0, left);
  return UNITS.map((u) => {
    const v = Math.floor(rest / u.ms);
    rest -= v * u.ms;
    return v;
  });
}

/** One digit that rolls down to its new value. */
function Digit({ d }: { d: string }) {
  return (
    <span className="relative inline-block h-[1.1em] w-[0.62em] overflow-hidden">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={d}
          className="absolute inset-0 text-center"
          initial={{ y: "-100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
        >
          {d}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * A countdown to a date: days, hours, minutes and seconds in tiles whose digits roll as they
 * change. It renders placeholders on the server and starts ticking in the browser, so the HTML
 * never disagrees with the live clock.
 */
export function LaunchCountdown({ target, doneText = "We're live!", onDone, className }: LaunchCountdownProps) {
  const end = new Date(target).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = window.setInterval(tick, 1000);
    return () => window.clearInterval(t);
  }, []);

  const left = now === null ? null : end - now;
  const finished = left !== null && left <= 0;

  useEffect(() => {
    if (finished) onDone?.();
    // onDone fires once when the countdown first reaches zero.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  if (finished) {
    return <p className={cn("font-display text-4xl font-bold text-highlight", className)}>{doneText}</p>;
  }

  const values = left === null ? null : split(left);
  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("flex gap-3", className)} role="timer" aria-live="off">
        {UNITS.map((u, i) => {
          const text = values ? String(values[i]).padStart(2, "0") : "--";
          return (
            <div key={u.label} className="flex flex-col items-center">
              <div className="flex h-20 min-w-[4.5rem] items-center justify-center rounded-2xl border border-border bg-card px-2 font-display text-4xl font-bold tabular-nums text-foreground shadow-lg">
                {text.split("").map((d, k) => (
                  <Digit key={k} d={d} />
                ))}
              </div>
              <span className="mt-2 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{u.label}</span>
            </div>
          );
        })}
        {values && (
          <span className="sr-only">
            {values[0]} days, {values[1]} hours, {values[2]} minutes left
          </span>
        )}
      </div>
    </MotionConfig>
  );
}
