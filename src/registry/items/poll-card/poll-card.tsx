"use client";

import { MotionConfig, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface PollOption {
  label: string;
  /** Votes so far, before this visitor's. */
  votes: number;
}

export interface PollCardProps {
  question: string;
  options: PollOption[];
  /** Called with the chosen option's index. */
  onVote?: (index: number) => void;
  className?: string;
}

function Percent({ value, delay }: { value: number; delay: number }) {
  const n = useMotionValue(0);
  const text = useTransform(n, (v) => `${Math.round(v)}%`);
  useEffect(() => {
    const c = animate(n, value, { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [n, value, delay]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

/**
 * A poll you answer in one tap: after voting, each bar grows to its share (your vote included),
 * the percentages count up and your pick is marked. Results are announced to screen readers.
 */
export function PollCard({ question, options, onVote, className }: PollCardProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const counts = options.map((o, i) => o.votes + (i === picked ? 1 : 0));
  const total = counts.reduce((a, b) => a + b, 0);
  const top = Math.max(...counts);

  const vote = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    onVote?.(i);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-80 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xl", className)}>
        <p className="font-display text-base font-semibold leading-snug">{question}</p>
        <ul className="mt-4 grid gap-2" aria-live="polite">
          {options.map((o, i) => {
            const share = total ? (counts[i] / total) * 100 : 0;
            const mine = i === picked;
            const winning = picked !== null && counts[i] === top;
            return (
              <li key={o.label}>
                <button
                  type="button"
                  onClick={() => vote(i)}
                  disabled={picked !== null}
                  aria-pressed={mine}
                  aria-label={picked === null ? `Vote ${o.label}` : `${o.label}: ${Math.round(share)} percent${mine ? ", your vote" : ""}`}
                  className={cn(
                    "relative flex h-11 w-full items-center overflow-hidden rounded-xl border px-3.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    picked === null ? "border-border hover:border-foreground/40 hover:bg-muted/50" : "cursor-default border-transparent",
                  )}
                >
                  {picked !== null && (
                    <motion.span
                      aria-hidden
                      className={cn("absolute inset-y-0 left-0 rounded-xl", winning ? "bg-primary/35" : "bg-muted")}
                      initial={{ width: 0 }}
                      animate={{ width: `${share}%` }}
                      transition={{ duration: 0.8, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )}
                  <span className={cn("relative flex-1", winning && "font-semibold")}>{o.label}</span>
                  {mine && (
                    <motion.svg
                      viewBox="0 0 24 24"
                      className="relative mr-2 size-4 text-foreground"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", bounce: 0.5, duration: 0.4, delay: 0.3 }}
                    >
                      <path d="M5 12.5l4.5 4.5L19 7" />
                    </motion.svg>
                  )}
                  {picked !== null && (
                    <span className="relative text-xs font-medium text-muted-foreground">
                      <Percent value={share} delay={i * 0.06} />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          {total.toLocaleString()} votes{picked === null ? " · tap to vote" : " · thanks for voting"}
        </p>
      </div>
    </MotionConfig>
  );
}
