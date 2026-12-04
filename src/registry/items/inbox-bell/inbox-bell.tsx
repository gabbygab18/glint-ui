"use client";

import { AnimatePresence, MotionConfig, motion, useAnimate } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface InboxItem {
  id: string;
  title: string;
  body?: string;
  /** Short time label, e.g. "2m". */
  time?: string;
  read?: boolean;
}

export interface InboxBellProps {
  items: InboxItem[];
  /** Called with the ids that were marked read. */
  onRead?: (ids: string[]) => void;
  /** Start with the inbox open. */
  defaultOpen?: boolean;
  /** Which edge of the bell the panel lines up with. */
  align?: "left" | "right";
  className?: string;
}

/**
 * A notification bell: the unread count pops on a badge and the bell rings when new items arrive.
 * Opening it shows the inbox; tap an item to mark it read, or mark everything read at once.
 * Esc or a click outside closes it.
 */
export function InboxBell({ items, onRead, defaultOpen = false, align = "right", className }: InboxBellProps) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());
  const [bell, ring] = useAnimate<HTMLSpanElement>();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const isRead = (i: InboxItem) => i.read || readIds.has(i.id);
  const unread = items.filter((i) => !isRead(i)).length;

  // Ring when the unread count goes up.
  const last = useRef(unread);
  useEffect(() => {
    if (unread > last.current && bell.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      ring(bell.current, { rotate: [0, 18, -16, 12, -8, 4, 0] }, { duration: 0.7 });
    last.current = unread;
  }, [unread, bell, ring]);

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const markRead = (ids: string[]) => {
    const fresh = ids.filter((x) => !readIds.has(x));
    if (!fresh.length) return;
    setReadIds((s) => new Set([...s, ...fresh]));
    onRead?.(fresh);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root} className={cn("relative inline-block", className)}>
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
          onClick={() => setOpen((o) => !o)}
          className="relative grid size-11 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span ref={bell} className="inline-grid origin-top">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
          </span>
          <AnimatePresence>
            {unread > 0 && (
              <motion.span
                key={unread}
                className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white ring-2 ring-background"
                initial={{ scale: 0.4 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", bounce: 0.55, duration: 0.4 }}
              >
                {unread > 9 ? "9+" : unread}
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              id={id}
              role="dialog"
              aria-label="Notifications"
              className={cn(
                "absolute top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl",
                align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left",
              )}
              initial={{ opacity: 0, scale: 0.92, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4, transition: { duration: 0.12 } }}
              transition={{ type: "spring", bounce: 0.25, duration: 0.35 }}
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <p className="text-sm font-semibold">Notifications</p>
                <button
                  type="button"
                  disabled={!unread}
                  onClick={() => markRead(items.map((i) => i.id))}
                  className="text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:underline disabled:opacity-40"
                >
                  Mark all read
                </button>
              </div>
              <ul className="max-h-80 overflow-y-auto p-1.5">
                {items.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted-foreground">You&apos;re all caught up.</li>}
                {items.map((item, i) => {
                  const read = isRead(item);
                  return (
                    <motion.li
                      key={item.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.04 * i, duration: 0.25 }}
                    >
                      <button
                        type="button"
                        onClick={() => markRead([item.id])}
                        className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                      >
                        <span className={cn("mt-1.5 size-2 shrink-0 rounded-full transition-colors", read ? "bg-transparent" : "bg-primary")} aria-hidden />
                        <span className="min-w-0 flex-1">
                          <span className={cn("block text-sm", read ? "text-muted-foreground" : "font-medium text-foreground")}>{item.title}</span>
                          {item.body && <span className="mt-0.5 block truncate text-xs text-muted-foreground">{item.body}</span>}
                        </span>
                        {item.time && <span className="shrink-0 text-[11px] text-muted-foreground">{item.time}</span>}
                        <span className="sr-only">{read ? "(read)" : "(unread)"}</span>
                      </button>
                    </motion.li>
                  );
                })}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
