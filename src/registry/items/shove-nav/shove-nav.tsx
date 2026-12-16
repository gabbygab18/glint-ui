"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface ShoveNavLink {
  label: string;
  href: string;
  /** Small line under the label. */
  hint?: string;
}

export interface ShoveNavGroup {
  title: string;
  links: ShoveNavLink[];
}

export interface ShoveNavProps {
  groups: ShoveNavGroup[];
  /** The page. It is pushed down to make room for the menu. */
  children: ReactNode;
  /** Brand shown at the left of the bar. */
  logo?: ReactNode;
  /** Label of the menu button. */
  triggerLabel?: string;
  /** Corner radius the page takes on while pushed down, in px. */
  radius?: number;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * A menu that opens by shoving the page down. The bar stays put, the page slides down by exactly
 * the menu's height with rounded top corners, and the link groups underneath fall into place
 * column by column. Tap the page or press Escape to pull it back up.
 */
export function ShoveNav({ groups, children, logo, triggerLabel = "Menu", radius = 20, defaultOpen = false, onOpenChange, className }: ShoveNavProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [height, setHeight] = useState(0);
  const reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const id = useId();

  const set = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    const el = panel.current!;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => firstLink.current?.focus({ preventScroll: true }), reduce ? 0 : 250);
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

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 230, damping: 30 };

  return (
    <div className={cn("relative flex flex-col overflow-hidden bg-muted", className)}>
      <header className="relative z-20 flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-5">
        <div className="text-base font-semibold tracking-tight text-foreground">{logo}</div>
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => set(!open)}
          className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          {triggerLabel}
          <motion.svg
            viewBox="0 0 24 24"
            aria-hidden
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ rotate: open ? 180 : 0 }}
            transition={spring}
          >
            <path d="M6 9l6 6 6-6" />
          </motion.svg>
        </button>
      </header>

      <div className="relative min-h-0 flex-1">
        {/* The menu sits under the page and is uncovered as the page moves down. */}
        <nav ref={panel} id={id} aria-label="Menu" inert={!open} className="absolute inset-x-0 top-0 px-5 pb-6 pt-5">
          <div className="grid gap-x-8 gap-y-5" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(9rem, 1fr))` }}>
            {groups.map((group, g) => (
              <motion.div
                key={group.title}
                initial={false}
                animate={{ opacity: open ? 1 : 0, y: open ? 0 : -14 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 28, delay: open ? 0.06 + g * 0.06 : 0 }}
              >
                <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">{group.title}</p>
                <ul className="space-y-0.5">
                  {group.links.map((link, i) => (
                    <li key={link.href}>
                      <a
                        ref={g === 0 && i === 0 ? firstLink : undefined}
                        href={link.href}
                        onClick={() => set(false)}
                        className="-mx-2 block rounded-lg px-2 py-1.5 outline-none transition-colors hover:bg-background focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="block text-sm font-medium text-foreground">{link.label}</span>
                        {link.hint && <span className="block text-xs text-muted-foreground">{link.hint}</span>}
                      </a>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </nav>

        <motion.div
          className="absolute inset-0 z-10 overflow-hidden bg-background"
          initial={false}
          animate={{
            y: open ? height : 0,
            borderTopLeftRadius: open ? radius : 0,
            borderTopRightRadius: open ? radius : 0,
            boxShadow: open ? "0 -18px 40px -16px rgba(0,0,0,0.35)" : "0 0 0 0 rgba(0,0,0,0)",
          }}
          transition={spring}
        >
          <div inert={open} className="h-full">
            {children}
          </div>
          {open && <button type="button" tabIndex={-1} aria-label="Close menu" className="absolute inset-0 cursor-pointer" onClick={() => set(false)} />}
        </motion.div>
      </div>
    </div>
  );
}
