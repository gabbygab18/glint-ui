"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface UnfurlPillLink {
  label: string;
  href: string;
}

export interface UnfurlPillProps {
  items: UnfurlPillLink[];
  /** Controlled href of the current page. */
  value?: string;
  defaultValue?: string;
  onChange?: (href: string) => void;
  /** Small mark at the start of the pill. */
  logo?: ReactNode;
  /** Open on click, or as soon as the pointer is over the pill. */
  openOn?: "click" | "hover";
  className?: string;
}

/**
 * A small pill that only says where you are. Opening unrolls it sideways into the full row of
 * links, which fan out from the middle; picking one rolls it back up with the new page's name.
 */
export function UnfurlPill({ items, value, defaultValue, onChange, logo, openOn = "click", className }: UnfurlPillProps) {
  const [inner, setInner] = useState(defaultValue ?? items[0]?.href);
  const current = value ?? inner;
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const leaveTimer = useRef(0);
  const id = useId();
  const at = Math.max(0, items.findIndex((i) => i.href === current));
  const mid = (items.length - 1) / 2;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 34 };

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    if (!open) return;
    if (openOn === "click") {
      const t = setTimeout(() => links.current[at]?.focus({ preventScroll: true }), reduce ? 0 : 120);
      const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
      document.addEventListener("pointerdown", onDown);
      return () => {
        clearTimeout(t);
        document.removeEventListener("pointerdown", onDown);
      };
    }
  }, [open, openOn, at, reduce]);

  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  const pick = (href: string) => {
    setInner(href);
    onChange?.(href);
    close(true);
  };

  return (
    <div
      ref={root}
      className={cn("inline-flex", className)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) close(true);
        if (!open || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
        const i = links.current.indexOf(document.activeElement as HTMLAnchorElement);
        if (i < 0) return;
        e.preventDefault();
        links.current[(i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length]?.focus();
      }}
      onPointerEnter={() => {
        if (openOn !== "hover") return;
        clearTimeout(leaveTimer.current);
        setOpen(true);
      }}
      onPointerLeave={() => {
        if (openOn !== "hover") return;
        leaveTimer.current = window.setTimeout(() => setOpen(false), 220);
      }}
    >
      <motion.div
        layout
        transition={spring}
        style={{ borderRadius: 999 }}
        className="flex items-center gap-1 overflow-hidden border border-border bg-card p-1.5 text-card-foreground shadow-lg"
      >
        {logo && (
          <motion.span layout="position" transition={spring} className="grid size-8 shrink-0 place-items-center">
            {logo}
          </motion.span>
        )}
        <AnimatePresence mode="popLayout" initial={false}>
          {open ? (
            <motion.ul key="links" id={id} className="flex items-center gap-0.5" aria-label="Pages">
              {items.map((item, i) => {
                const on = i === at;
                const lag = reduce ? 0 : Math.abs(i - mid) * 0.035;
                return (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, x: (mid - i) * 14, filter: "blur(4px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)", transition: { ...spring, delay: 0.05 + lag } }}
                    exit={{ opacity: 0, x: (mid - i) * 10, filter: "blur(4px)", transition: { duration: reduce ? 0 : 0.15 } }}
                  >
                    <a
                      ref={(el) => {
                        links.current[i] = el;
                      }}
                      href={item.href}
                      aria-current={on ? "page" : undefined}
                      onClick={() => pick(item.href)}
                      className={cn(
                        "block whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                        on ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {item.label}
                    </a>
                  </motion.li>
                );
              })}
            </motion.ul>
          ) : (
            <motion.button
              key="label"
              ref={trigger}
              type="button"
              aria-expanded={false}
              aria-controls={id}
              aria-label={`${items[at]?.label}, open navigation`}
              onClick={() => setOpen(true)}
              className="flex items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-2.5 pr-2 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
              initial={{ opacity: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)", transition: { duration: reduce ? 0 : 0.2, delay: reduce ? 0 : 0.08 } }}
              exit={{ opacity: 0, filter: "blur(4px)", transition: { duration: reduce ? 0 : 0.1 } }}
            >
              <span className="text-muted-foreground">Page</span>
              <span className="relative block overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={items[at]?.href}
                    className="block"
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "-100%" }}
                    transition={spring}
                  >
                    {items[at]?.label}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span aria-hidden className="grid size-6 place-items-center rounded-full bg-muted">
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </motion.button>
          )}
        </AnimatePresence>
        {open && openOn === "click" && (
          <motion.button
            layout="position"
            type="button"
            aria-label="Close navigation"
            onClick={() => close(true)}
            className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            initial={{ opacity: 0, rotate: -90 }}
            animate={{ opacity: 1, rotate: 0, transition: { ...spring, delay: reduce ? 0 : 0.1 } }}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </motion.button>
        )}
      </motion.div>
    </div>
  );
}
