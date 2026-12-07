"use client";

import { AnimatePresence, MotionConfig, motion, useAnimate } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface SaveDockProps {
  /** Show the dock: there are changes that are not saved yet. */
  dirty: boolean;
  /** Save the changes. Return a promise to show a spinner until it settles. */
  onSave: () => void | Promise<void>;
  /** Throw the changes away. */
  onReset?: () => void;
  message?: string;
  /** Bump this number (e.g. when someone tries to leave) to shake the dock for attention. */
  attention?: number;
  /** "fixed" sits at the bottom of the viewport; "absolute" inside the nearest positioned parent. */
  position?: "fixed" | "absolute";
  className?: string;
}

/**
 * A floating "unsaved changes" bar. It rises when the form is dirty, shakes and flashes when
 * someone tries to leave without saving, shows a spinner while saving and a tick when done.
 */
export function SaveDock({ dirty, onSave, onReset, message = "You have unsaved changes", attention = 0, position = "fixed", className }: SaveDockProps) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [bar, animate] = useAnimate<HTMLDivElement>();
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Shake when attention is requested.
  const seen = useRef(attention);
  useEffect(() => {
    if (attention === seen.current) return;
    seen.current = attention;
    if (!bar.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = bar.current;
    animate(el, { x: [0, -10, 9, -7, 5, -2, 0] }, { duration: 0.45 });
    // A red ring flashes, then the inline shadow is cleared so the class shadow returns.
    animate(
      el,
      { boxShadow: ["0 0 0 0px color-mix(in oklab, var(--destructive) 0%, transparent)", "0 0 0 4px color-mix(in oklab, var(--destructive) 45%, transparent)", "0 0 0 0px color-mix(in oklab, var(--destructive) 0%, transparent)"] },
      { duration: 0.9 },
    ).then(() => {
      el.style.boxShadow = "";
    });
  }, [attention, bar, animate]);

  const save = async () => {
    setStatus("saving");
    try {
      await onSave();
      setStatus("saved");
      timer.current = window.setTimeout(() => setStatus("idle"), 1100);
    } catch {
      setStatus("error");
    }
  };

  const visible = dirty || status === "saving" || status === "saved";
  const busy = status === "saving";

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {visible && (
          <motion.div
            className={cn("inset-x-0 bottom-4 z-50 flex justify-center px-4", position, className)}
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0, transition: { duration: 0.22, ease: "easeIn" } }}
            transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
          >
            <div
              ref={bar}
              role="region"
              aria-label="Unsaved changes"
              className="flex w-full max-w-md items-center gap-3 rounded-2xl border border-border bg-card py-2 pl-4 pr-2 text-card-foreground shadow-2xl"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={status === "saved" ? "saved" : status === "error" ? "error" : "dirty"}
                  className={cn("mr-auto flex items-center gap-2 text-sm", status === "error" && "text-destructive")}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  aria-live="polite"
                >
                  {status === "saved" ? (
                    <>
                      <svg viewBox="0 0 24 24" className="size-4 text-primary" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35 }} />
                      </svg>
                      Saved
                    </>
                  ) : status === "error" ? (
                    "Couldn't save. Try again."
                  ) : (
                    <>
                      <span className="size-2 rounded-full bg-amber-400" aria-hidden />
                      {message}
                    </>
                  )}
                </motion.p>
              </AnimatePresence>
              {onReset && status !== "saved" && (
                <button
                  type="button"
                  onClick={onReset}
                  disabled={busy}
                  className="h-9 rounded-xl px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                >
                  Reset
                </button>
              )}
              {status !== "saved" && (
                <button
                  type="button"
                  onClick={save}
                  disabled={busy}
                  className="relative h-9 min-w-20 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className={cn(busy && "invisible")}>Save</span>
                  {busy && (
                    <span className="absolute inset-0 grid place-items-center" aria-label="Saving">
                      <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
                    </span>
                  )}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
