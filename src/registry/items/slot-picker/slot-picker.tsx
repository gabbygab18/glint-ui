"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useId, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface SlotDay {
  id: string;
  /** Short weekday, e.g. "Tue". */
  weekday: string;
  /** Day of month, e.g. "15". */
  date: string;
  slots: string[];
  /** Slots already booked. */
  taken?: string[];
}

export interface SlotPickerProps {
  days: SlotDay[];
  /** e.g. "30 min call with Ana". */
  title?: string;
  confirmLabel?: string;
  onConfirm?: (day: SlotDay, slot: string) => void;
  className?: string;
}

/**
 * A booking picker: a strip of days and that day's open times. Switching days slides the times
 * in from the side you moved toward, picking a time grows the confirm bar with your choice in
 * it, and confirming folds everything into a booked summary. Arrow keys move within each row.
 */
export function SlotPicker({ days, title = "Pick a time", confirmLabel = "Confirm", onConfirm, className }: SlotPickerProps) {
  const firstOpen = Math.max(0, days.findIndex((d) => d.slots.some((s) => !d.taken?.includes(s))));
  const [day, setDay] = useState(firstOpen);
  const [dir, setDir] = useState(1);
  const [slot, setSlot] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);
  const id = useId();
  const d = days[day];
  const free = (s: string) => !d.taken?.includes(s);

  const goDay = (i: number) => {
    if (i === day) return;
    setDir(i > day ? 1 : -1);
    setDay(i);
    setSlot(null);
  };

  // Roving focus within a row of radio buttons, skipping the ones that can't be picked.
  const rove = (e: KeyboardEvent, count: number, at: number, ok: (i: number) => boolean, go: (i: number) => void, prefix: string) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    let next = at;
    do next = (next + step + count) % count;
    while (next !== at && !ok(next));
    go(next);
    document.getElementById(`${id}-${prefix}${next}`)?.focus();
  };
  const dayOpen = (i: number) => days[i].slots.some((s) => !days[i].taken?.includes(s));

  if (booked && slot)
    return (
      <MotionConfig reducedMotion="user">
        <motion.div
          layoutId={`${id}-card`}
          className={cn("w-full rounded-3xl border border-border bg-card p-6 text-center text-card-foreground shadow-xl", className)}
        >
          <motion.div
            className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-500 text-white"
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", bounce: 0.5, duration: 0.6, delay: 0.1 }}
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </motion.div>
          <p className="mt-3 font-display text-lg font-bold" role="status">
            Booked for {d.weekday} {d.date} at {slot}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{title}</p>
          <button
            type="button"
            onClick={() => setBooked(false)}
            className="mt-4 rounded-xl px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Change time
          </button>
        </motion.div>
      </MotionConfig>
    );

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}>
        <motion.div layoutId={`${id}-card`} className={cn("w-full overflow-hidden rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-xl", className)}>
          <p className="mb-3 px-1 text-sm font-semibold">{title}</p>

          <div role="radiogroup" aria-label="Day" className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}>
            {days.map((x, i) => {
              const open = x.slots.filter((s) => !x.taken?.includes(s)).length;
              return (
                <button
                  key={x.id}
                  id={`${id}-d${i}`}
                  type="button"
                  role="radio"
                  aria-checked={i === day}
                  aria-label={`${x.weekday} ${x.date}, ${open ? `${open} times open` : "fully booked"}`}
                  tabIndex={i === day ? 0 : -1}
                  disabled={!open}
                  onClick={() => goDay(i)}
                  onKeyDown={(e) => rove(e, days.length, day, dayOpen, goDay, "d")}
                  className={cn(
                    "relative flex flex-col items-center rounded-xl py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35",
                    i === day ? "text-primary-foreground" : "hover:bg-muted",
                  )}
                >
                  {i === day && <motion.span layoutId={`${id}-day`} className="absolute inset-0 rounded-xl bg-primary" />}
                  <span className={cn("relative text-[10px] font-medium uppercase", i !== day && "text-muted-foreground")}>{x.weekday}</span>
                  <span className="relative font-display text-lg font-bold leading-tight">{x.date}</span>
                  <span className={cn("relative mt-0.5 size-1 rounded-full", open ? (i === day ? "bg-primary-foreground/70" : "bg-primary") : "bg-transparent")} />
                </button>
              );
            })}
          </div>

          <div className="relative mt-4 min-h-[7.5rem] overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.div
                key={d.id}
                role="radiogroup"
                aria-label={`Times on ${d.weekday} ${d.date}`}
                custom={dir}
                variants={{
                  in: (k: number) => ({ x: `${k * 40}%`, opacity: 0 }),
                  on: { x: "0%", opacity: 1 },
                  out: (k: number) => ({ x: `${k * -40}%`, opacity: 0 }),
                }}
                initial="in"
                animate="on"
                exit="out"
                className="grid grid-cols-3 gap-1.5"
              >
                {d.slots.map((s, i) => {
                  const ok = free(s);
                  const on = s === slot;
                  const firstFocusable = slot ? on : i === d.slots.findIndex(free);
                  return (
                    <button
                      key={s}
                      id={`${id}-s${i}`}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      disabled={!ok}
                      tabIndex={firstFocusable ? 0 : -1}
                      onClick={() => setSlot(s)}
                      onKeyDown={(e) => rove(e, d.slots.length, i, (n) => free(d.slots[n]), (n) => setSlot(d.slots[n]), "s")}
                      className={cn(
                        "relative rounded-xl border py-2 text-sm font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        on ? "border-primary text-foreground" : ok ? "border-border hover:border-foreground/30" : "border-transparent text-muted-foreground/50 line-through",
                      )}
                    >
                      {on && <motion.span layoutId={`${id}-slot`} className="absolute inset-0 rounded-[11px] bg-primary/15" />}
                      <span className="relative">{s}</span>
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          <AnimatePresence initial={false}>
            {slot && (
              <motion.div
                key="bar"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-3 flex items-center gap-3 rounded-2xl bg-muted/60 p-2 pl-3.5">
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="text-xs text-muted-foreground">Your time</p>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.p key={`${d.id}-${slot}`} className="truncate font-semibold tabular-nums" initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }}>
                        {d.weekday} {d.date} · {slot}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBooked(true);
                      onConfirm?.(d, slot);
                    }}
                    className="shrink-0 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {confirmLabel}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
    </MotionConfig>
  );
}
