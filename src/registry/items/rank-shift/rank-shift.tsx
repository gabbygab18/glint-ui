"use client";

import { AnimatePresence, MotionConfig, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface RankRow {
  id: string;
  name: string;
  score: number;
}

export interface RankShiftProps {
  rows: RankRow[];
  /** Row to call out (e.g. the current user). */
  highlightId?: string;
  /** Show at most this many rows. */
  limit?: number;
  title?: string;
  className?: string;
}

const TINTS = ["#d9ff6b", "#38bdf8", "#a78bfa", "#f472b6", "#fbbf24", "#34d399", "#fb7185", "#60a5fa"];
const MEDALS = ["#fbbf24", "#cbd5e1", "#d97706"];

/**
 * A live leaderboard. When scores change, rows slide to their new places, scores count up,
 * bars stretch, and a small ▲/▼ badge shows how many places each row moved.
 */
export function RankShift({ rows, highlightId, limit = 8, title = "Leaderboard", className }: RankShiftProps) {
  const sorted = [...rows].sort((a, b) => b.score - a.score);
  const top = Math.max(1, sorted[0]?.score ?? 1);

  // Work out who moved by comparing with the previous rows (React's "previous props" pattern).
  const [prev, setPrev] = useState(rows);
  const [moves, setMoves] = useState<{ v: number; by: Record<string, number> }>({ v: 0, by: {} });
  if (rows !== prev) {
    const was = new Map([...prev].sort((a, b) => b.score - a.score).map((r, i) => [r.id, i]));
    const by: Record<string, number> = {};
    sorted.forEach((r, i) => {
      const old = was.get(r.id);
      if (old !== undefined && old !== i) by[r.id] = old - i;
    });
    setPrev(rows);
    setMoves((m) => ({ v: m.v + 1, by }));
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-xl", className)}>
        <p className="mb-3 px-2 text-sm font-semibold">{title}</p>
        <ol className="space-y-1">
          {sorted.slice(0, limit).map((r, i) => {
            const delta = moves.by[r.id];
            const me = r.id === highlightId;
            return (
              <motion.li
                key={r.id}
                layout
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                className={cn("relative flex items-center gap-3 rounded-2xl px-2 py-2", me ? "bg-primary/10 ring-1 ring-primary/40" : "")}
              >
                <span className="grid w-6 shrink-0 place-items-center text-sm font-bold tabular-nums" style={{ color: MEDALS[i] }}>
                  {i + 1}
                </span>
                <span
                  className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-bold text-black/75"
                  style={{ background: TINTS[[...r.id].reduce((s, c) => s + c.charCodeAt(0), 0) % TINTS.length] }}
                  aria-hidden
                >
                  {r.name.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium">
                      {r.name}
                      {me && <span className="ml-1.5 text-xs text-muted-foreground">(you)</span>}
                    </p>
                    <AnimatePresence>
                      {delta ? (
                        <motion.span
                          key={`${moves.v}-${r.id}`}
                          className={cn("rounded-full px-1.5 text-[10px] font-bold tabular-nums", delta > 0 ? "bg-emerald-500/15 text-emerald-500" : "bg-red-500/15 text-red-500")}
                          initial={{ opacity: 0, y: delta > 0 ? 6 : -6, scale: 0.7 }}
                          animate={{ opacity: [0, 1, 1, 0], y: 0, scale: 1 }}
                          transition={{ duration: 2.2, times: [0, 0.1, 0.8, 1] }}
                          aria-label={`${delta > 0 ? "up" : "down"} ${Math.abs(delta)}`}
                        >
                          {delta > 0 ? "▲" : "▼"} {Math.abs(delta)}
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-foreground/10">
                    <motion.div className="h-full rounded-full bg-primary" initial={false} animate={{ width: `${Math.round((r.score / top) * 100)}%` }} transition={{ type: "spring", bounce: 0, duration: 0.8 }} />
                  </div>
                </div>
                <Count value={r.score} />
              </motion.li>
            );
          })}
        </ol>
      </div>
    </MotionConfig>
  );
}

function Count({ value }: { value: number }) {
  const n = useMotionValue(value);
  const shown = useTransform(n, (v) => Math.round(v).toLocaleString("en-US"));
  useEffect(() => {
    const c = animate(n, value, { duration: 0.8, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [n, value]);
  return <motion.span className="w-14 shrink-0 text-right text-sm font-semibold tabular-nums">{shown}</motion.span>;
}
