"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface LineMenuItem {
  label: string;
  href: string;
}

export interface LineMenuProps {
  items: LineMenuItem[];
  /** Width of the open menu in px. */
  width?: number;
  /** Height of each row in px. */
  rowHeight?: number;
  /** Side the rows grow toward from the button. */
  align?: "left" | "right";
  /** Seconds between rows. */
  stagger?: number;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const BTN = 44;
const LINE_W = 20;
const LINES = [15, 21, 27];
const GAP = 6;

/**
 * A hamburger whose three lines are the menu: opening stretches each line out into a full row,
 * and the labels fade in on top. Rows past the third grow out of the bottom line.
 */
export function LineMenu({
  items,
  width = 240,
  rowHeight = 44,
  align = "left",
  stagger = 0.045,
  defaultOpen = false,
  onOpenChange,
  className,
}: LineMenuProps) {
  const [open, setOpen] = useState(defaultOpen);
  const reduce = useReducedMotion();
  const btn = useRef<HTMLButtonElement>(null);
  const rows = useRef<(HTMLAnchorElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const s = reduce ? 0 : stagger;

  const set = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => rows.current[0]?.focus({ preventScroll: true }), reduce ? 0 : 260);
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) {
        setOpen(false);
        onOpenChange?.(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => {
      clearTimeout(t);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, reduce, onOpenChange]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      set(false);
      btn.current?.focus();
      return;
    }
    if (!open || !["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const at = rows.current.indexOf(document.activeElement as HTMLAnchorElement);
    const n = items.length;
    const next = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : (at + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
    rows.current[next]?.focus();
  };

  const x0 = (BTN - LINE_W) / 2;
  const xOpen = align === "left" ? 0 : BTN - width;

  return (
    <div ref={root} className={cn("relative inline-block size-11", className)} onKeyDown={onKey}>
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => set(!open)}
        className="relative grid size-11 place-items-center rounded-xl text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        {/* The close mark draws in once the lines have left. */}
        {[45, -45].map((r) => (
          <motion.span
            key={r}
            aria-hidden
            className="absolute h-0.5 w-5 rounded-full bg-current"
            initial={false}
            animate={{ rotate: open ? r : 0, scaleX: open ? 1 : 0, opacity: open ? 1 : 0 }}
            transition={{ duration: reduce ? 0 : 0.3, delay: open && !reduce ? 0.12 : 0 }}
          />
        ))}
      </button>

      <nav id={id} aria-label="Menu" className="pointer-events-none absolute left-0 top-0 z-20">
        <ul>
          {items.map((item, i) => {
            const line = LINES[Math.min(i, LINES.length - 1)];
            const order = open ? i : items.length - 1 - i;
            return (
              <li key={item.href + i}>
                <motion.a
                  ref={(el) => {
                    rows.current[i] = el;
                  }}
                  href={item.href}
                  tabIndex={open ? 0 : -1}
                  aria-hidden={!open}
                  onClick={() => set(false)}
                  className={cn(
                    "absolute left-0 top-0 flex items-center overflow-hidden text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    open ? "pointer-events-auto" : "pointer-events-none",
                    "group",
                  )}
                  initial={false}
                  animate={
                    open
                      ? { x: xOpen, y: BTN + 8 + i * (rowHeight + GAP), width, height: rowHeight, borderRadius: 12, opacity: 1 }
                      : { x: x0, y: line - 1, width: LINE_W, height: 2, borderRadius: 1, opacity: i < LINES.length ? 1 : 0 }
                  }
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34, delay: order * s }}
                >
                  {/* Row fill; while closed the ink layer on top makes it read as a hamburger line. */}
                  <span aria-hidden className="absolute inset-0 border border-border bg-card transition-colors group-hover:bg-muted" style={{ borderRadius: "inherit" }} />
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 bg-foreground"
                    initial={false}
                    animate={{ opacity: open ? 0 : 1 }}
                    transition={{ duration: reduce ? 0 : 0.2, delay: open && !reduce ? 0.05 + i * s : 0 }}
                  />
                  <motion.span
                    className="relative flex w-full items-center justify-between whitespace-nowrap px-4"
                    initial={false}
                    animate={{ opacity: open ? 1 : 0, x: open ? 0 : -6 }}
                    transition={{ duration: reduce ? 0 : 0.22, delay: open && !reduce ? 0.14 + i * s : 0 }}
                  >
                    {item.label}
                    <span aria-hidden className="text-muted-foreground transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
                  </motion.span>
                </motion.a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
