"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface MullStatusProps {
  /** Status words to cycle through. */
  words?: string[];
  /** Seconds each word stays. */
  interval?: number;
  /** Sweep a highlight across the text. */
  shimmer?: boolean;
  /** Stable text for screen readers (the cycling words are hidden from them). */
  label?: string;
  className?: string;
}

const WORDS = ["Thinking", "Reading the docs", "Connecting dots", "Weighing options", "Drafting a reply"];

// Closed blobs with matching commands, so the path can morph point-for-point.
const BLOBS = [
  "M12 3C17 3 21 7 21 12C21 17 17 21 12 21C7 21 3 17 3 12C3 7 7 3 12 3Z",
  "M12 2C18 4 20 8 21 12C22 17 16 22 12 20C7 21 2 17 4 12C3 7 6 1 12 2Z",
  "M12 4C16 2 22 6 20 12C21 18 15 20 12 21C8 22 4 16 3 12C2 8 8 5 12 4Z",
];

/**
 * A "the AI is working" indicator: a soft blob that keeps morphing next to status words that
 * swap in place, with a highlight sweeping across the text.
 */
export function MullStatus({ words = WORDS, interval = 2, shimmer = true, label = "Working", className }: MullStatusProps) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (words.length < 2) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % words.length), interval * 1000);
    return () => window.clearInterval(t);
  }, [words.length, interval]);

  const word = words[i % words.length] ?? "";

  return (
    <MotionConfig reducedMotion="user">
      <div role="status" aria-label={label} className={cn("inline-flex items-center gap-2.5 text-sm font-medium text-foreground", className)}>
        <motion.svg viewBox="0 0 24 24" className="size-5 shrink-0 text-primary" animate={{ rotate: 360 }} transition={{ duration: 8, ease: "linear", repeat: Infinity }} aria-hidden>
          <motion.path
            d={BLOBS[0]}
            fill="currentColor"
            fillOpacity={0.9}
            animate={{ d: [...BLOBS, BLOBS[0]] }}
            transition={{ duration: 3.2, ease: "easeInOut", repeat: Infinity }}
          />
          <motion.circle cx="12" cy="12" r="3" fill="white" fillOpacity={0.85} animate={{ r: [2.5, 3.6, 2.5] }} transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity }} />
        </motion.svg>

        <motion.span layout className="relative inline-flex overflow-hidden" aria-hidden transition={{ type: "spring", bounce: 0, duration: 0.4 }}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={word}
              className={cn(
                "whitespace-nowrap",
                shimmer && "bg-[linear-gradient(90deg,var(--muted-foreground)_0%,var(--muted-foreground)_40%,var(--foreground)_50%,var(--muted-foreground)_60%,var(--muted-foreground)_100%)] bg-[length:250%_100%] bg-clip-text text-transparent",
              )}
              initial={{ y: "90%", opacity: 0, filter: "blur(4px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)", ...(shimmer ? { backgroundPosition: ["100% 0", "-100% 0"] } : {}) }}
              exit={{ y: "-90%", opacity: 0, filter: "blur(4px)" }}
              transition={{
                duration: 0.35,
                ease: [0.22, 1, 0.36, 1],
                backgroundPosition: { duration: 1.8, ease: "linear", repeat: Infinity },
              }}
            >
              {word}…
            </motion.span>
          </AnimatePresence>
        </motion.span>
      </div>
    </MotionConfig>
  );
}
