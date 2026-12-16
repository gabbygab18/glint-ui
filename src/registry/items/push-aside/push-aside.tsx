"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface PushAsideItem {
  label: string;
  href: string;
  icon?: ReactNode;
}

export interface PushAsideProps {
  items: PushAsideItem[];
  /** The page. It slides aside to reveal the menu behind it. */
  children: ReactNode;
  /** href of the current page, highlighted in the menu. */
  active?: string;
  /** Shown at the top of the menu. */
  header?: ReactNode;
  /** Shown at the bottom of the menu. */
  footer?: ReactNode;
  /** Side the menu sits on. */
  side?: "left" | "right";
  /** Width of the menu in px. */
  width?: number;
  /** How small the page gets while pushed aside (1 = no shrink). */
  scale?: number;
  /** Corner radius of the pushed page in px. */
  radius?: number;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * A menu that lives behind the page. Opening pushes the whole page aside, shrinking and
 * rounding it like a card, and the links slide out from under it one by one. Tap the page,
 * press Escape or pick a link to slide it back.
 */
export function PushAside({
  items,
  children,
  active,
  header,
  footer,
  side = "left",
  width = 240,
  scale = 0.88,
  radius = 24,
  defaultOpen = false,
  onOpenChange,
  className,
}: PushAsideProps) {
  const [open, setOpen] = useState(defaultOpen);
  const reduce = useReducedMotion();
  const toggle = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const dir = side === "left" ? 1 : -1;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 30 };

  const set = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
    if (!next) requestAnimationFrame(() => toggle.current?.focus({ preventScroll: true })); // after the page stops being inert
  };

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => firstLink.current?.focus({ preventScroll: true }), reduce ? 0 : 200);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      onOpenChange?.(false);
      requestAnimationFrame(() => toggle.current?.focus({ preventScroll: true })); // after the page stops being inert
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, reduce, onOpenChange]);

  return (
    <div className={cn("relative isolate overflow-hidden bg-muted", className)}>
      {/* The menu, behind the page. */}
      <nav
        aria-label="Menu"
        inert={!open}
        className={cn("absolute inset-y-0 flex flex-col justify-between p-6", side === "left" ? "left-0" : "right-0 items-end text-right")}
        style={{ width }}
      >
        <div>
          {header && (
            <motion.div
              className="mb-8"
              initial={false}
              animate={{ opacity: open ? 1 : 0, x: open ? 0 : -dir * 16 }}
              transition={{ duration: reduce ? 0 : 0.3, delay: open && !reduce ? 0.05 : 0 }}
            >
              {header}
            </motion.div>
          )}
          <ul className="space-y-1">
            {items.map((item, i) => {
              const on = item.href === active;
              return (
                <motion.li
                  key={item.href + i}
                  initial={false}
                  animate={{ opacity: open ? 1 : 0, x: open ? 0 : -dir * 28 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30, delay: open ? 0.08 + i * 0.04 : 0 }}
                >
                  <a
                    ref={i === 0 ? firstLink : undefined}
                    href={item.href}
                    aria-current={on ? "page" : undefined}
                    onClick={() => set(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring [&>svg]:size-5 [&>svg]:shrink-0",
                      side === "right" && "flex-row-reverse",
                      on ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:bg-background/60 hover:text-foreground",
                    )}
                  >
                    {item.icon}
                    {item.label}
                  </a>
                </motion.li>
              );
            })}
          </ul>
        </div>
        {footer && (
          <motion.div initial={false} animate={{ opacity: open ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.3, delay: open && !reduce ? 0.25 : 0 }}>
            {footer}
          </motion.div>
        )}
      </nav>

      {/* The page. */}
      <motion.div
        className="absolute inset-0 z-10 overflow-hidden bg-background"
        style={{ transformOrigin: side === "left" ? "0% 50%" : "100% 50%" }}
        initial={false}
        animate={{
          x: open ? dir * width : 0,
          scale: open ? scale : 1,
          borderRadius: open ? radius : 0,
          boxShadow: open ? "0 30px 60px -12px rgba(0,0,0,0.45)" : "0 0 0 0 rgba(0,0,0,0)",
        }}
        transition={spring}
      >
        <div inert={open} className="h-full">
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-label="Open menu"
            onClick={() => set(true)}
            className={cn(
              "absolute top-4 z-10 grid size-10 place-items-center rounded-xl border border-border bg-card text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
              side === "left" ? "left-4" : "right-4",
            )}
          >
            <span aria-hidden className="grid gap-1">
              <span className="block h-0.5 w-4 rounded-full bg-current" />
              <span className="block h-0.5 w-4 rounded-full bg-current" />
            </span>
          </button>
          {children}
        </div>
        {open && <button type="button" tabIndex={-1} aria-label="Close menu" className="absolute inset-0 z-20 cursor-pointer" onClick={() => set(false)} />}
      </motion.div>
    </div>
  );
}
