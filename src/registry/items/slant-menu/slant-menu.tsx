"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface SlantMenuLink {
  label: string;
  href: string;
}

export interface SlantMenuProps {
  items: SlantMenuLink[];
  /** Small links along the bottom of the panel. */
  socials?: SlantMenuLink[];
  /** Brand shown at the top left. */
  logo?: ReactNode;
  /** Corner the diagonal wipe starts from. */
  from?: "top-right" | "top-left";
  /** Color of the thin band that leads the wipe. */
  accentColor?: string;
  /** How far each link steps in from the one above, in px. */
  step?: number;
  /** `fixed` covers the viewport, `absolute` stays inside the nearest positioned parent. */
  position?: "fixed" | "absolute";
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const ease = [0.7, 0, 0.2, 1] as const;

// A triangle twice the box's size: grown from one corner, its long edge sweeps across on a diagonal.
const shapes = {
  "top-right": { closed: "polygon(100% 0%, 100% 0%, 100% 0%)", open: "polygon(-100% 0%, 100% 0%, 100% 200%)" },
  "top-left": { closed: "polygon(0% 0%, 0% 0%, 0% 0%)", open: "polygon(0% 0%, 200% 0%, 0% 200%)" },
};

/**
 * A full-screen menu that cuts in on a diagonal: a thin accent band leads the wipe from one
 * corner, the panel follows, and the links step down the page like a staircase, each sliding in
 * along the same slant. Hovering a link leans it over.
 */
export function SlantMenu({
  items,
  socials = [],
  logo,
  from = "top-right",
  accentColor = "#c6ff3d",
  step = 28,
  position = "fixed",
  defaultOpen = false,
  onOpenChange,
  className,
}: SlantMenuProps) {
  const [open, setOpen] = useState(defaultOpen);
  const reduce = useReducedMotion();
  const toggle = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const id = useId();
  const pos = position === "fixed" ? "fixed" : "absolute";
  const shape = shapes[from];
  const sx = from === "top-right" ? 1 : -1; // links slide in from the wipe's corner
  const d = reduce ? 0 : 1;

  const set = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => firstLink.current?.focus({ preventScroll: true }), reduce ? 0 : 500);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      onOpenChange?.(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, reduce, onOpenChange]);

  return (
    <div className={cn("contents", className)}>
      <header className={`${pos} inset-x-0 top-0 z-50 flex items-center justify-between p-5 sm:p-7`}>
        <div className={cn("text-lg font-semibold tracking-tight transition-colors duration-500", open ? "text-background" : "text-foreground")}>{logo}</div>
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => set(!open)}
          className={cn(
            "flex items-center gap-2.5 rounded-full px-3 py-2 text-sm font-semibold uppercase tracking-[0.16em] outline-none transition-colors duration-500 focus-visible:ring-2 focus-visible:ring-ring",
            open ? "text-background" : "text-foreground",
          )}
        >
          {open ? "Close" : "Menu"}
          {/* Two slashes that cross into an X. */}
          <span aria-hidden className="relative grid size-5 place-items-center">
            <motion.span className="absolute h-[2px] w-5 rounded-full bg-current" initial={false} animate={{ rotate: open ? 45 : -60, y: open ? 0 : -3 }} transition={{ duration: 0.5 * d, ease }} />
            <motion.span className="absolute h-[2px] w-5 rounded-full bg-current" initial={false} animate={{ rotate: open ? -45 : -60, y: open ? 0 : 3 }} transition={{ duration: 0.5 * d, ease }} />
          </span>
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <div key="slant" className={`${pos} inset-0 z-40 overflow-hidden`}>
            <motion.div
              aria-hidden
              className="absolute inset-0"
              style={{ background: accentColor }}
              initial={{ clipPath: shape.closed }}
              animate={{ clipPath: shape.open, transition: { duration: 0.75 * d, ease } }}
              exit={{ clipPath: shape.closed, transition: { duration: 0.6 * d, ease, delay: 0.12 * d } }}
            />
            <motion.nav
              id={id}
              aria-label="Menu"
              className="absolute inset-0 flex flex-col justify-between bg-foreground px-6 pb-7 pt-24 text-background sm:px-12"
              initial={{ clipPath: shape.closed }}
              animate={{ clipPath: shape.open, transition: { duration: 0.75 * d, ease, delay: 0.1 * d } }}
              exit={{ clipPath: shape.closed, transition: { duration: 0.6 * d, ease } }}
            >
              <ul className="space-y-1">
                {items.map((item, i) => (
                  <li key={item.href + i} style={{ paddingLeft: i * step }}>
                    <motion.a
                      ref={i === 0 ? firstLink : undefined}
                      href={item.href}
                      onClick={() => set(false)}
                      className="group inline-block rounded-lg text-[clamp(2rem,6.5vw,4.25rem)] font-semibold uppercase leading-[1.02] tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      initial={{ opacity: 0, x: 60 * sx, y: -40 }}
                      animate={{ opacity: 1, x: 0, y: 0, transition: { duration: 0.6 * d, ease: [0.2, 0.8, 0.2, 1], delay: (0.35 + i * 0.06) * d } }}
                      exit={{ opacity: 0, x: -30 * sx, y: 20, transition: { duration: 0.25 * d, delay: (items.length - i) * 0.03 * d } }}
                    >
                      {/* The lean lives on an inner span: Motion owns the link's own transform. */}
                      <span className="inline-flex origin-bottom-left items-center gap-3 transition-transform duration-300 ease-out group-hover:-skew-x-12 group-focus-visible:-skew-x-12">
                      {item.label}
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden
                        className="size-[0.6em] -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                        fill="none"
                        stroke={accentColor}
                        strokeWidth={3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M7 17 17 7M8 7h9v9" />
                      </svg>
                      </span>
                    </motion.a>
                  </li>
                ))}
              </ul>
              {socials.length > 0 && (
                <motion.ul
                  className="flex flex-wrap gap-x-6 gap-y-2 text-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.4 * d, delay: 0.7 * d } }}
                  exit={{ opacity: 0, transition: { duration: 0.15 * d } }}
                >
                  {socials.map((s) => (
                    <li key={s.href}>
                      <a href={s.href} className="opacity-70 outline-none transition-opacity hover:opacity-100 focus-visible:underline">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </motion.ul>
              )}
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
