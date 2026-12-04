"use client";

import { AnimatePresence, MotionConfig, animate, motion, useAnimate, useMotionValue } from "motion/react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Phase = "idle" | "busy" | "done" | "error";

export interface CommitButtonProps {
  label?: string;
  busyLabel?: string;
  doneLabel?: string;
  errorLabel?: string;
  /** The real work. While it runs the fill creeps toward 90%, then completes when it resolves. */
  onAction?: () => Promise<unknown>;
  /** Without onAction, how long the simulated save takes, in seconds. */
  duration?: number;
  /** How long the done state shows before resetting, in seconds. */
  holdDone?: number;
  className?: string;
}

/**
 * A save button that shows its own progress: a fill sweeps across while the work runs, the
 * label rolls to "Saved" with a drawn check, then it settles back. Errors shake and offer a retry.
 */
export function CommitButton({
  label = "Save changes",
  busyLabel = "Saving",
  doneLabel = "Saved",
  errorLabel = "Try again",
  onAction,
  duration = 1.6,
  holdDone = 1.6,
  className,
}: CommitButtonProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const fill = useMotionValue(0);
  const [scope, shake] = useAnimate<HTMLButtonElement>();
  const timer = useRef<number | undefined>(undefined);

  const run = async () => {
    if (phase === "busy") return;
    window.clearTimeout(timer.current);
    setPhase("busy");
    fill.set(0);
    let ok = true;
    if (onAction) {
      const creep = animate(fill, 0.9, { duration: 6, ease: [0.1, 0.8, 0.3, 1] });
      try {
        await onAction();
      } catch {
        ok = false;
      }
      creep.stop();
    } else {
      await animate(fill, 0.97, { duration, ease: [0.4, 0, 0.2, 1] });
    }
    if (!ok) {
      setPhase("error");
      fill.set(0);
      if (scope.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        shake(scope.current, { x: [0, -7, 6, -4, 2, 0] }, { duration: 0.4 });
      return;
    }
    await animate(fill, 1, { duration: 0.15 });
    setPhase("done");
    timer.current = window.setTimeout(() => {
      setPhase("idle");
      fill.set(0);
    }, holdDone * 1000);
  };

  const text = { idle: label, busy: busyLabel, done: doneLabel, error: errorLabel }[phase];

  return (
    <MotionConfig reducedMotion="user">
      <motion.button
        ref={scope}
        layout
        type="button"
        onClick={run}
        aria-busy={phase === "busy"}
        transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
        className={cn(
          "relative isolate inline-flex h-11 items-center justify-center gap-2 overflow-hidden rounded-full border px-6 text-sm font-semibold outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          phase === "done"
            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
            : phase === "error"
              ? "border-destructive/50 text-destructive"
              : "border-border bg-card text-foreground hover:border-foreground/30",
          className,
        )}
      >
        {/* Progress fill, grows from the left while the work runs. */}
        <motion.span
          aria-hidden
          className="absolute inset-0 -z-10 origin-left bg-foreground/10"
          style={{ scaleX: fill, opacity: phase === "busy" ? 1 : 0 }}
        />
        <AnimatePresence mode="popLayout" initial={false}>
          {phase === "done" && (
            <motion.svg
              key="check"
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
            >
              <motion.path d="M5 12.5l4.5 4.5L19 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.05 }} />
            </motion.svg>
          )}
          {phase === "busy" && (
            <motion.span
              key="spin"
              aria-hidden
              className="size-3.5 rounded-full border-2 border-current border-t-transparent"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1, rotate: 360 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ rotate: { repeat: Infinity, duration: 0.8, ease: "linear" } }}
            />
          )}
        </AnimatePresence>
        <span className="relative inline-grid overflow-hidden" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={text}
              className="whitespace-nowrap"
              initial={{ y: "110%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-110%", opacity: 0 }}
              transition={{ type: "spring", bounce: 0.25, duration: 0.4 }}
            >
              {text}
            </motion.span>
          </AnimatePresence>
        </span>
      </motion.button>
    </MotionConfig>
  );
}
