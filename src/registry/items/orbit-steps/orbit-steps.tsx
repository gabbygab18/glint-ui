"use client";

import { AnimatePresence, MotionConfig, motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useRef, useState, type RefObject } from "react";
import { cn } from "@/lib/utils";

export interface OrbitStep {
  title: string;
  body?: string;
}

export interface OrbitStepsProps {
  steps: OrbitStep[];
  /** Scrolling element that holds this section. The window when empty. */
  container?: RefObject<HTMLElement | null>;
  /** Height of the pinned panel, as CSS (match the scrolling box). */
  height?: string;
  /** Radius of the arc in pixels. */
  radius?: number;
  /** Degrees between neighbouring steps on the arc. */
  spacing?: number;
  className?: string;
}

/**
 * Numbered steps ride around a large arc as you scroll. The panel stays pinned while the arc
 * turns, the step at the front lights up, and its title and text swap in beside it.
 */
export function OrbitSteps({ steps, container, height = "100vh", radius = 240, spacing = 26, className }: OrbitStepsProps) {
  const section = useRef<HTMLDivElement>(null);
  const n = steps.length;
  const { scrollYProgress } = useScroll({ target: section, container, offset: ["start start", "end end"] });
  const turn = useTransform(scrollYProgress, [0, 1], [0, -(n - 1) * spacing]);
  const upright = useTransform(turn, (r) => -r);
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(n - 1, Math.max(0, Math.round(v * (n - 1))))));
  const step = steps[active];

  return (
    <MotionConfig reducedMotion="user">
      <div ref={section} className={cn("relative", className)} style={{ height: `calc(${height} * ${1 + (n - 1) * 0.5})` }}>
        <div className="sticky top-0 flex items-center overflow-hidden" style={{ height }}>
          {/* The arc. Its center sits off to the left so only the right-hand curve shows. */}
          <motion.div
            className="absolute top-1/2 rounded-full border border-dashed border-foreground/15"
            style={{ width: radius * 2, height: radius * 2, left: -radius * 1.45, marginTop: -radius, rotate: turn }}
            aria-hidden
          >
            {steps.map((_, i) => {
              const on = i === active;
              return (
                <div key={i} className="absolute left-1/2 top-1/2" style={{ transform: `rotate(${i * spacing}deg) translateX(${radius}px)` }}>
                  <motion.span style={{ rotate: upright }} className="block">
                    <span
                      className={cn(
                        "grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-sm font-bold tabular-nums transition-all duration-300",
                        on ? "scale-110 border-primary bg-primary text-primary-foreground shadow-[0_0_24px_color-mix(in_oklab,var(--primary)_55%,transparent)]" : "border-border bg-card text-muted-foreground",
                      )}
                      style={{ rotate: `${-i * spacing}deg` }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </motion.span>
                </div>
              );
            })}
          </motion.div>

          <div className="relative ml-auto w-[58%] pr-6" aria-hidden>
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Step {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={active} initial={{ opacity: 0, y: 14, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -10, filter: "blur(4px)" }} transition={{ duration: 0.25 }}>
                <p className="mt-2 font-display text-2xl font-bold leading-tight text-foreground">{step.title}</p>
                {step.body && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Screen readers get the whole list at once. */}
          <ol className="sr-only">
            {steps.map((s, i) => (
              <li key={i}>
                {s.title}. {s.body}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </MotionConfig>
  );
}
