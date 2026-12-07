"use client";

import { MotionConfig, motion } from "motion/react";
import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { cn } from "@/lib/utils";

export interface StarRateProps {
  max?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Allow half stars. */
  half?: boolean;
  /** Star size in pixels. */
  size?: number;
  readOnly?: boolean;
  /** Words for each whole star, shown next to the stars. */
  labels?: string[];
  label?: string;
  className?: string;
}

const STAR = "M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z";
const LABELS = ["Awful", "Meh", "Okay", "Good", "Loved it"];

/**
 * A star rating with half stars. Hovering previews the score, clicking sets it with a little pop
 * and burst, clicking the same score again clears it. Arrow keys, Home/End and number keys work.
 */
export function StarRate({ max = 5, defaultValue = 0, onChange, half = true, size = 28, readOnly = false, labels = LABELS, label = "Rating", className }: StarRateProps) {
  const [value, setValue] = useState(defaultValue);
  const [hover, setHover] = useState<number | null>(null);
  const [burst, setBurst] = useState({ n: 0, at: -1 });
  const shown = hover ?? value;
  const step = half ? 0.5 : 1;

  const set = (v: number) => {
    const next = Math.max(0, Math.min(max, v));
    setValue(next);
    onChange?.(next);
    if (next > 0) setBurst((b) => ({ n: b.n + 1, at: Math.ceil(next) - 1 }));
  };

  const at = (e: MouseEvent<HTMLElement>, i: number) => {
    const r = e.currentTarget.getBoundingClientRect();
    return half && e.clientX - r.left < r.width / 2 ? i + 0.5 : i + 1;
  };

  const onKey = (e: KeyboardEvent) => {
    if (readOnly) return;
    const delta = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step }[e.key];
    const n = Number(e.key);
    if (delta !== undefined) set(value + delta);
    else if (e.key === "Home") set(0);
    else if (e.key === "End") set(max);
    else if (e.key.length === 1 && n >= 0 && n <= max) set(n);
    else return;
    e.preventDefault();
  };

  const word = shown > 0 ? labels[Math.ceil(shown) - 1] : "";

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("inline-flex items-center gap-3", className)}>
        <div
          role="slider"
          tabIndex={readOnly ? -1 : 0}
          aria-label={label}
          aria-readonly={readOnly || undefined}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={value ? `${value} of ${max} stars${labels[Math.ceil(value) - 1] ? `, ${labels[Math.ceil(value) - 1]}` : ""}` : "No rating"}
          onKeyDown={onKey}
          onPointerLeave={() => setHover(null)}
          className="flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
        >
          {Array.from({ length: max }, (_, i) => {
            const fill = Math.max(0, Math.min(1, shown - i));
            const popping = burst.at === i;
            return (
              <span
                key={i}
                className={cn("relative px-0.5", !readOnly && "cursor-pointer")}
                onPointerMove={readOnly ? undefined : (e) => setHover(at(e, i))}
                onClick={readOnly ? undefined : (e) => set(at(e, i) === value ? 0 : at(e, i))}
              >
                <motion.span
                  key={popping ? `pop-${burst.n}` : "still"}
                  className="relative block"
                  style={{ width: size, height: size }}
                  initial={popping ? { scale: 0.6, rotate: -12 } : false}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", bounce: 0.6, duration: 0.5 }}
                >
                  <svg viewBox="0 0 24 24" className="absolute inset-0 size-full text-foreground/15" fill="currentColor" aria-hidden>
                    <path d={STAR} />
                  </svg>
                  <span className="absolute inset-y-0 left-0 overflow-hidden transition-[width] duration-150" style={{ width: `${fill * 100}%` }}>
                    <svg viewBox="0 0 24 24" className="text-amber-400" style={{ width: size, height: size }} fill="currentColor" aria-hidden>
                      <path d={STAR} />
                    </svg>
                  </span>
                </motion.span>
                {popping &&
                  Array.from({ length: 6 }, (_, k) => {
                    const a = (k / 6) * Math.PI * 2;
                    return (
                      <motion.span
                        key={`${burst.n}-${k}`}
                        className="pointer-events-none absolute left-1/2 top-1/2 -ml-[3px] -mt-[3px] size-1.5 rounded-full bg-amber-400"
                        initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                        animate={{ x: Math.round(Math.cos(a) * size * 0.75), y: Math.round(Math.sin(a) * size * 0.75), opacity: 0, scale: 0.4 }}
                        transition={{ duration: 0.55, ease: "easeOut" }}
                        aria-hidden
                      />
                    );
                  })}
              </span>
            );
          })}
        </div>
        <span className="min-w-20 text-sm tabular-nums text-muted-foreground" aria-hidden>
          {shown > 0 ? (
            <>
              <span className="font-semibold text-foreground">{shown}</span> {word}
            </>
          ) : (
            "Rate it"
          )}
        </span>
      </div>
    </MotionConfig>
  );
}
