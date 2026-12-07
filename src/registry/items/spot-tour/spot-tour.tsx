"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface TourStep {
  /** CSS selector of the element to spotlight, e.g. "#search". */
  target: string;
  title: string;
  body?: string;
}

export interface SpotTourProps {
  steps: TourStep[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called when the last step's Done is pressed. */
  onFinish?: () => void;
  /** Space around the spotlighted element, in pixels. */
  padding?: number;
  /** "fixed" covers the page; "absolute" stays inside the nearest positioned parent. */
  position?: "fixed" | "absolute";
  className?: string;
}

type Box = { x: number; y: number; w: number; h: number };
const GAP = 12;

/**
 * A guided tour: the page dims and a spotlight glides from one element to the next, with a card
 * that places itself above or below the target. Next, Back, Skip, the arrow keys and Esc all work.
 */
export function SpotTour({ steps, open, onOpenChange, onFinish, padding = 8, position = "fixed", className }: SpotTourProps) {
  const id = useId();
  const [step, setStep] = useState(0);
  const [hole, setHole] = useState<Box | null>(null);
  const [card, setCard] = useState<{ x: number; y: number } | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const cardEl = useRef<HTMLDivElement>(null);
  const current = steps[Math.min(step, steps.length - 1)];
  const last = step >= steps.length - 1;

  // Measure the target (and place the card) whenever the step, size or scroll changes.
  useEffect(() => {
    if (!open) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const root = layer.current?.getBoundingClientRect();
      const el = document.querySelector(current.target);
      if (!root || !el) return;
      const r = el.getBoundingClientRect();
      const box = { x: r.left - root.left - padding, y: r.top - root.top - padding, w: r.width + padding * 2, h: r.height + padding * 2 };
      setHole(box);
      const cw = cardEl.current?.offsetWidth ?? 288;
      const ch = cardEl.current?.offsetHeight ?? 140;
      const below = box.y + box.h + GAP;
      const y = below + ch <= root.height - GAP || box.y - GAP - ch < GAP ? below : box.y - GAP - ch;
      const x = Math.min(Math.max(GAP, box.x + box.w / 2 - cw / 2), root.width - cw - GAP);
      setCard({ x, y });
    };
    const schedule = () => (raf ||= requestAnimationFrame(measure));
    schedule();
    const el = document.querySelector(current.target);
    if (el && position === "fixed") el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
    };
  }, [open, current.target, padding, position]);

  useEffect(() => {
    if (open) cardEl.current?.focus();
  }, [open, step]);

  const close = () => {
    onOpenChange(false);
    setStep(0);
  };
  const next = () => {
    if (!last) return setStep((s) => s + 1);
    close();
    onFinish?.();
  };
  const back = () => setStep((s) => Math.max(0, s - 1));

  const spring = { type: "spring", bounce: 0.15, duration: 0.5 } as const;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            ref={layer}
            className={cn("inset-0 z-[90] overflow-hidden", position, className)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
              else if (e.key === "ArrowRight") next();
              else if (e.key === "ArrowLeft") back();
            }}
          >
            {/* The spotlight: a clear box whose huge shadow dims everything else. */}
            {hole && (
              <motion.div
                className="pointer-events-none absolute left-0 top-0 rounded-xl shadow-[0_0_0_9999px_rgb(0_0_0/0.62)] ring-2 ring-primary/70"
                initial={false}
                animate={{ x: hole.x, y: hole.y, width: hole.w, height: hole.h }}
                transition={spring}
              />
            )}
            <motion.div
              ref={cardEl}
              role="dialog"
              aria-labelledby={`${id}-t`}
              aria-describedby={current.body ? `${id}-b` : undefined}
              tabIndex={-1}
              className="absolute left-0 top-0 w-72 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-2xl outline-none"
              initial={false}
              animate={card ? { x: card.x, y: card.y, opacity: 1 } : { opacity: 0 }}
              transition={spring}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Step {step + 1} of {steps.length}
                  </p>
                  <p id={`${id}-t`} className="mt-1 font-semibold">
                    {current.title}
                  </p>
                  {current.body && (
                    <p id={`${id}-b`} className="mt-1 text-sm text-muted-foreground">
                      {current.body}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
              <div className="mt-4 flex items-center gap-2">
                <div className="mr-auto flex gap-1" aria-hidden>
                  {steps.map((_, i) => (
                    <span key={i} className={cn("h-1.5 rounded-full transition-all duration-300", i === step ? "w-4 bg-primary" : "w-1.5 bg-foreground/20")} />
                  ))}
                </div>
                {step === 0 ? (
                  <button type="button" onClick={close} className="h-8 rounded-full px-3 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    Skip
                  </button>
                ) : (
                  <button type="button" onClick={back} className="h-8 rounded-full border border-border px-3 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={next}
                  className="h-8 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {last ? "Done" : "Next"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
