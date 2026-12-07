"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface PomoRingProps {
  /** Focus length in minutes. */
  focus?: number;
  /** Break length in minutes. */
  rest?: number;
  /** Focus sessions per round (shown as dots). */
  sessions?: number;
  /** Start the next phase by itself. */
  autoContinue?: boolean;
  /** Play a soft chime when a phase ends. */
  sound?: boolean;
  /** Ring diameter in pixels. */
  size?: number;
  onPhaseEnd?: (phase: "focus" | "rest") => void;
  className?: string;
}

const fmt = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

function chime() {
  try {
    const ctx = new AudioContext();
    [660, 880].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + i * 0.18 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.18 + 0.6);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.18);
      o.stop(ctx.currentTime + i * 0.18 + 0.65);
    });
    window.setTimeout(() => ctx.close(), 1200);
  } catch {}
}

/**
 * A focus timer: a ring that drains as the minutes run, focus and break phases that hand over
 * with a soft chime, and dots that fill for each finished session. Start, pause, skip, reset.
 */
export function PomoRing({ focus = 25, rest = 5, sessions = 4, autoContinue = true, sound = true, size = 220, onPhaseEnd, className }: PomoRingProps) {
  const [phase, setPhase] = useState<"focus" | "rest">("focus");
  const [done, setDone] = useState(0);
  const [running, setRunning] = useState(false);
  const total = (phase === "focus" ? focus : rest) * 60_000;
  const [left, setLeft] = useState(total);
  const end = useRef(0);

  // Reset the clock when the lengths change while stopped.
  const [lengths, setLengths] = useState(`${focus}/${rest}`);
  if (lengths !== `${focus}/${rest}` && !running) {
    setLengths(`${focus}/${rest}`);
    setLeft(total);
  }

  const finish = (skipped = false) => {
    if (sound && !skipped) chime();
    onPhaseEnd?.(phase);
    const next = phase === "focus" ? "rest" : "focus";
    if (phase === "focus" && !skipped) setDone((d) => (d + 1) % (sessions + 1 || 1));
    setPhase(next);
    const ms = (next === "focus" ? focus : rest) * 60_000;
    setLeft(ms);
    end.current = Date.now() + ms;
    // A skip keeps the timer paused or running as it was.
    setRunning(skipped ? running : autoContinue);
  };

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      const ms = end.current - Date.now();
      if (ms <= 0) finish();
      else setLeft(ms);
    }, 200);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phase]);

  const toggle = () => {
    if (!running) end.current = Date.now() + left;
    setRunning((r) => !r);
  };
  const reset = () => {
    setRunning(false);
    setLeft(total);
  };

  const stroke = 8;
  const r = 50 - stroke / 2;
  const C = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, left / total));

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("inline-flex flex-col items-center gap-5", className)}>
        <div className="relative" style={{ width: size, height: size }}>
          <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
            <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-foreground/10" />
            <circle
              cx="50"
              cy="50"
              r={r}
              fill="none"
              strokeWidth={stroke}
              strokeLinecap="round"
              stroke={phase === "focus" ? "var(--primary)" : "#38bdf8"}
              strokeDasharray={Math.round(C * 100) / 100}
              strokeDashoffset={Math.round(C * (1 - frac) * 100) / 100}
              className="transition-[stroke-dashoffset,stroke] duration-200 ease-linear"
            />
          </svg>
          <div className="absolute inset-0 grid place-content-center text-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={phase}
                className={cn("text-xs font-semibold uppercase tracking-widest", phase === "focus" ? "text-primary" : "text-sky-400")}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
              >
                {phase === "focus" ? "Focus" : "Break"}
              </motion.p>
            </AnimatePresence>
            <p className="font-display text-5xl font-bold tabular-nums text-foreground" role="timer" aria-live="off">
              {fmt(left)}
            </p>
            <div className="mt-2 flex justify-center gap-1.5" aria-label={`${done} of ${sessions} sessions done`} role="img">
              {Array.from({ length: sessions }, (_, i) => (
                <motion.span key={i} className="size-2 rounded-full" animate={{ backgroundColor: i < done ? "var(--primary)" : "color-mix(in oklab, var(--foreground) 18%, transparent)", scale: i === done - 1 ? [1, 1.6, 1] : 1 }} />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={reset} aria-label="Reset" className="grid size-10 place-items-center rounded-full border border-border text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />
            </svg>
          </button>
          <button
            type="button"
            onClick={toggle}
            className="flex h-12 min-w-32 items-center justify-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground transition-transform hover:scale-[1.03] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={running ? "p" : "s"} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ duration: 0.15 }}>
                {running ? "Pause" : left < total ? "Resume" : "Start"}
              </motion.span>
            </AnimatePresence>
          </button>
          <button type="button" onClick={() => finish(true)} aria-label="Skip to next phase" className="grid size-10 place-items-center rounded-full border border-border text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
              <path d="M5 5.5v13l9-6.5zM16 5h3v14h-3z" />
            </svg>
          </button>
        </div>
        <span className="sr-only" aria-live="polite">
          {phase === "focus" ? "Focus session" : "Break"} {running ? "running" : "paused"}
        </span>
      </div>
    </MotionConfig>
  );
}
