"use client";

import { AnimatePresence, MotionConfig, motion, useAnimate } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface SeatMapProps {
  rows?: number;
  seatsPerRow?: number;
  /** An aisle gap after this seat number (0 for none). */
  aisleAfter?: number;
  /** Seat ids that are already sold, e.g. ["C4", "C5"]. */
  taken?: string[];
  price?: number;
  /** The first rows from the screen cost more. */
  premiumRows?: number;
  premiumPrice?: number;
  maxSeats?: number;
  currency?: string;
  onChange?: (seats: string[], total: number) => void;
  className?: string;
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * A cinema seat picker: tap seats to pick them (they pop), sold seats are crossed out, the front
 * rows cost more, and a running total shows your seats as chips. Picking past the limit shakes.
 * Arrow keys move around the room, Space or Enter picks.
 */
export function SeatMap({
  rows = 8,
  seatsPerRow = 10,
  aisleAfter = 5,
  taken = [],
  price = 12,
  premiumRows = 0,
  premiumPrice = 18,
  maxSeats = 6,
  currency = "$",
  onChange,
  className,
}: SeatMapProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const [focus, setFocus] = useState({ r: rows - 3, c: Math.floor(seatsPerRow / 2) });
  const [note, setNote] = useState("");
  const [room, shake] = useAnimate<HTMLDivElement>();
  const grid = useRef<HTMLDivElement>(null);
  const sold = new Set(taken);

  const seatId = (r: number, c: number) => `${LETTERS[r]}${c + 1}`;
  const cost = (id: string) => (LETTERS.indexOf(id[0]) >= rows - premiumRows ? premiumPrice : price);
  const total = picked.reduce((s, id) => s + cost(id), 0);

  const toggle = (id: string) => {
    if (sold.has(id)) return;
    let next: string[];
    if (picked.includes(id)) next = picked.filter((x) => x !== id);
    else if (picked.length >= maxSeats) {
      setNote(`You can pick up to ${maxSeats} seats`);
      if (room.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) shake(room.current, { x: [0, -7, 7, -4, 4, 0] }, { duration: 0.35 });
      return;
    } else next = [...picked, id];
    setNote("");
    setPicked(next);
    onChange?.(next, next.reduce((s, x) => s + cost(x), 0));
  };

  const onKey = (e: KeyboardEvent) => {
    const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    const at = (e.target as HTMLElement).dataset.seat;
    if (d && at) {
      const from = { r: LETTERS.indexOf(at[0]), c: Number(at.slice(1)) - 1 };
      const next = { r: Math.max(0, Math.min(rows - 1, from.r + d[0])), c: Math.max(0, Math.min(seatsPerRow - 1, from.c + d[1])) };
      setFocus(next);
      grid.current?.querySelector<HTMLElement>(`[data-seat="${seatId(next.r, next.c)}"]`)?.focus();
      e.preventDefault();
    }
  };

  // Rows are listed from the back (A) to the front (closest to the screen).
  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-xl", className)}>
        <div ref={room}>
          <div
            ref={grid}
            role="grid"
            aria-label={`Seats. ${maxSeats} at most. Arrow keys move, Space picks.`}
            onKeyDown={onKey}
            className="mx-auto flex w-fit flex-col gap-1.5"
          >
            {Array.from({ length: rows }, (_, r) => (
              <div key={r} role="row" className="flex items-center gap-1.5">
                <span className="w-4 text-center text-[10px] font-medium text-muted-foreground" aria-hidden>
                  {LETTERS[r]}
                </span>
                {Array.from({ length: seatsPerRow }, (_, c) => {
                  const id = seatId(r, c);
                  const isSold = sold.has(id);
                  const on = picked.includes(id);
                  const premium = r >= rows - premiumRows;
                  return (
                    <span key={c} role="gridcell" className={cn("flex", aisleAfter > 0 && c === aisleAfter && "ml-3")}>
                      <motion.button
                        type="button"
                        data-seat={id}
                        tabIndex={focus.r === r && focus.c === c ? 0 : -1}
                        aria-disabled={isSold || undefined}
                        aria-pressed={on}
                        aria-label={`Seat ${id}, ${isSold ? "sold" : `${currency}${cost(id)}`}`}
                        onClick={() => toggle(id)}
                        onFocus={() => setFocus({ r, c })}
                        whileHover={isSold ? undefined : { y: -2 }}
                        whileTap={isSold ? undefined : { scale: 0.85 }}
                        animate={{ scale: on ? [1, 1.25, 1] : 1 }}
                        transition={{ duration: 0.3 }}
                        className={cn(
                          "relative h-6 w-6 rounded-t-lg rounded-b-sm text-[0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-7 sm:w-7",
                          isSold
                            ? "cursor-not-allowed bg-foreground/10"
                            : on
                              ? "bg-primary shadow-[0_0_14px_color-mix(in_oklab,var(--primary)_55%,transparent)]"
                              : premium
                                ? "bg-violet-400/35 hover:bg-violet-400/60"
                                : "bg-foreground/20 hover:bg-foreground/35",
                        )}
                      >
                        {isSold && (
                          <svg viewBox="0 0 24 24" className="absolute inset-1 text-foreground/35" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden>
                            <path d="M7 7l10 10M17 7L7 17" />
                          </svg>
                        )}
                      </motion.button>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
          {/* The screen, at the front. */}
          <div className="mx-auto mt-5 w-4/5" aria-hidden>
            <div className="h-1.5 rounded-[50%] bg-[linear-gradient(90deg,transparent,var(--primary),transparent)] shadow-[0_-8px_24px_color-mix(in_oklab,var(--primary)_45%,transparent)]" />
            <p className="mt-1.5 text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Screen</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground" aria-hidden>
          <span className="flex items-center gap-1.5"><i className="size-3 rounded-sm bg-foreground/20" /> {currency}{price}</span>
          {premiumRows > 0 && <span className="flex items-center gap-1.5"><i className="size-3 rounded-sm bg-violet-400/50" /> Premium {currency}{premiumPrice}</span>}
          <span className="flex items-center gap-1.5"><i className="size-3 rounded-sm bg-primary" /> Yours</span>
          <span className="flex items-center gap-1.5"><i className="size-3 rounded-sm bg-foreground/10" /> Sold</span>
        </div>

        <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
          <div className="flex min-h-7 min-w-0 flex-1 flex-wrap gap-1.5">
            <AnimatePresence initial={false}>
              {picked.length === 0 && (
                <motion.span key="none" className="text-sm text-muted-foreground" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {note || "Pick your seats"}
                </motion.span>
              )}
              {[...picked].sort().map((id) => (
                <motion.button
                  key={id}
                  layout
                  type="button"
                  onClick={() => toggle(id)}
                  aria-label={`Remove seat ${id}`}
                  className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-foreground hover:bg-primary/25"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                >
                  {id} ×
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-muted-foreground">{picked.length} seat{picked.length === 1 ? "" : "s"}</p>
            <p className="font-display text-lg font-bold tabular-nums">
              {currency}
              {total}
            </p>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {note || (picked.length ? `${picked.length} seats picked, total ${currency}${total}` : "")}
        </p>
        {note && picked.length > 0 && <p className="mt-2 text-xs text-destructive">{note}</p>}
      </div>
    </MotionConfig>
  );
}
