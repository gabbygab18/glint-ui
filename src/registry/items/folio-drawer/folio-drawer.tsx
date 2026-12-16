"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface FolioDrawerItem {
  label: string;
  href: string;
  /** One line shown in the caption while this link is hovered or focused. */
  note?: string;
}

export interface FolioDrawerProps {
  items: FolioDrawerItem[];
  /** Small heading at the top of the drawer. */
  title?: string;
  /** Label of the button that opens the drawer. */
  triggerLabel?: string;
  /** Shown under the caption, e.g. an address or email. */
  footer?: ReactNode;
  /** Edge the drawer slides in from. */
  side?: "left" | "right";
  /** Drawer width in px (it never gets wider than its container). */
  width?: number;
  /** Show i, ii, iii… next to each link. */
  numbered?: boolean;
  /** `fixed` covers the viewport, `absolute` stays inside the nearest positioned parent. */
  position?: "fixed" | "absolute";
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const ease = [0.65, 0, 0.35, 1] as const;
const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii"];

/**
 * An editorial drawer set like a book's contents page: big serif links rise line by line out of
 * their own baselines, a hairline rule draws down the edge, and hovering a link dims the rest,
 * slants it into italic and prints its note in the caption below.
 */
export function FolioDrawer({
  items,
  title = "Contents",
  triggerLabel = "Index",
  footer,
  side = "left",
  width = 520,
  numbered = true,
  position = "fixed",
  defaultOpen = false,
  onOpenChange,
  className,
}: FolioDrawerProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [hovered, setHovered] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const trigger = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const id = useId();
  const pos = position === "fixed" ? "fixed" : "absolute";
  const off = side === "left" ? "-100%" : "100%";
  const d = reduce ? 0 : 1;

  const set = (next: boolean) => {
    setOpen(next);
    setHovered(null);
    onOpenChange?.(next);
    if (!next) trigger.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => firstLink.current?.focus({ preventScroll: true }), reduce ? 0 : 450);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      onOpenChange?.(false);
      trigger.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, reduce, onOpenChange]);

  const note = hovered === null ? null : items[hovered]?.note;

  return (
    <div className={cn("contents", className)}>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => set(!open)}
        className="group inline-flex items-baseline gap-2 rounded-md px-1 font-serif text-lg italic text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span aria-hidden className="inline-block h-px w-6 translate-y-[-0.3em] bg-current transition-all duration-300 group-hover:w-9" />
        {triggerLabel}
      </button>

      <AnimatePresence>
        {open && (
          <div key="folio" className={`${pos} inset-0 z-50 overflow-hidden`}>
            <motion.button
              type="button"
              tabIndex={-1}
              aria-label="Close menu"
              className="absolute inset-0 cursor-default bg-black/45"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.4 * d, delay: 0.15 * d } }}
              transition={{ duration: 0.5 * d }}
              onClick={() => set(false)}
            />
            <motion.nav
              id={id}
              aria-label={title}
              className={cn("absolute inset-y-0 flex flex-col bg-background text-foreground [container-type:size]", side === "left" ? "left-0" : "right-0")}
              style={{ width: `min(${width}px, 100%)` }}
              initial={{ x: off }}
              animate={{ x: "0%", transition: { duration: 0.7 * d, ease } }}
              exit={{ x: off, transition: { duration: 0.55 * d, ease, delay: 0.1 * d } }}
            >
              {/* Hairline down the inner edge. */}
              <motion.span
                aria-hidden
                className={cn("absolute inset-y-0 w-px origin-top bg-border", side === "left" ? "right-0" : "left-0")}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1, transition: { duration: 0.9 * d, ease, delay: 0.35 * d } }}
              />
              <div className="flex items-center justify-between px-7 pt-6 sm:px-10">
                <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-muted-foreground">{title}</span>
                <button
                  type="button"
                  onClick={() => set(false)}
                  className="rounded-md px-1 font-serif text-base italic text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Close
                </button>
              </div>

              <ul className="mt-6 min-h-0 flex-1 overflow-y-auto px-7 sm:px-10" onPointerLeave={() => setHovered(null)}>
                {items.map((item, i) => (
                  <li key={item.href + i} className="border-b border-border/60 first:border-t">
                    <a
                      ref={i === 0 ? firstLink : undefined}
                      href={item.href}
                      onClick={() => set(false)}
                      onPointerEnter={() => setHovered(i)}
                      onFocus={() => setHovered(i)}
                      onBlur={() => setHovered((h) => (h === i ? null : h))}
                      className={cn(
                        "flex items-baseline gap-4 py-2.5 outline-none transition-opacity duration-300 focus-visible:underline focus-visible:decoration-1 focus-visible:underline-offset-8",
                        hovered !== null && hovered !== i && "opacity-30",
                      )}
                    >
                      {numbered && (
                        <span aria-hidden className="w-7 shrink-0 font-serif text-sm italic text-muted-foreground">
                          {ROMAN[i] ?? i + 1}.
                        </span>
                      )}
                      {/* Each label rises out of its own baseline. */}
                      <span className="block overflow-hidden pb-[0.08em]">
                        <motion.span
                          className={cn(
                            "block font-serif text-[clamp(1.5rem,min(9cqw,7.5cqh),3.1rem)] leading-[1.08] tracking-tight transition-[font-style,transform] duration-300",
                            hovered === i && "translate-x-2 italic",
                          )}
                          initial={{ y: "110%" }}
                          animate={{ y: "0%", transition: { duration: 0.75 * d, ease, delay: (0.3 + i * 0.07) * d } }}
                          exit={{ y: "110%", transition: { duration: 0.35 * d, ease } }}
                        >
                          {item.label}
                        </motion.span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <div className="px-7 pb-7 sm:px-10">
                <div className="relative h-10 overflow-hidden" aria-live="polite">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={note ?? "empty"}
                      className="absolute inset-x-0 top-0 font-serif text-[15px] italic leading-snug text-muted-foreground"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 * d }}
                    >
                      {note ?? ""}
                    </motion.p>
                  </AnimatePresence>
                </div>
                {footer && <div className="mt-4 text-xs text-muted-foreground">{footer}</div>}
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
