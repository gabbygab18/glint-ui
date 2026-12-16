"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface CurtainDropItem {
  label: string;
  href: string;
  /** Short line under the label. */
  description?: string;
  /** Picture along the bottom of the column. */
  image?: string;
  /** Column color; falls back to `colors`. */
  color?: string;
}

export interface CurtainDropProps {
  items: CurtainDropItem[];
  /** Brand shown at the top left. */
  logo?: ReactNode;
  /** Column colors, used in turn for items without their own. */
  colors?: string[];
  /** Seconds between each column dropping. */
  stagger?: number;
  /** How much wider the hovered column gets (1 = no change). */
  grow?: number;
  /** `fixed` covers the viewport, `absolute` stays inside the nearest positioned parent. */
  position?: "fixed" | "absolute";
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * A menu that drops in like a row of curtains: one tall column per section falls from the top in
 * turn and settles with a small bounce, its picture easing into place as it lands. The column
 * under the pointer widens while the others make room. In a narrow space the columns become rows.
 */
export function CurtainDrop({
  items,
  logo,
  colors = ["#4338ca", "#0f766e", "#b45309", "#27272a"],
  stagger = 0.07,
  grow = 1.5,
  position = "fixed",
  defaultOpen = false,
  onOpenChange,
  className,
}: CurtainDropProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [hovered, setHovered] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const toggle = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const id = useId();
  const pos = position === "fixed" ? "fixed" : "absolute";
  const s = reduce ? 0 : stagger;
  const d = reduce ? 0 : 1;

  const set = (next: boolean) => {
    setOpen(next);
    setHovered(null);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => firstLink.current?.focus({ preventScroll: true }), reduce ? 0 : 450);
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
      <header className={`${pos} inset-x-0 top-0 z-50 flex h-16 items-center justify-between px-5 sm:px-7`}>
        <div className="text-lg font-semibold tracking-tight text-foreground">{logo}</div>
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => set(!open)}
          className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span aria-hidden className="relative block size-3">
            <motion.span className="absolute inset-x-0 top-[3px] h-0.5 rounded-full bg-current" initial={false} animate={{ rotate: open ? 45 : 0, y: open ? 2.5 : 0 }} transition={{ duration: 0.3 * d }} />
            <motion.span className="absolute inset-x-0 bottom-[3px] h-0.5 rounded-full bg-current" initial={false} animate={{ rotate: open ? -45 : 0, y: open ? -2.5 : 0 }} transition={{ duration: 0.3 * d }} />
          </span>
          {open ? "Close" : "Menu"}
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="curtains"
            className={`${pos} inset-0 z-40 overflow-hidden bg-background @container`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2 * d } }}
            exit={{ opacity: 0, transition: { duration: 0.2 * d, delay: (items.length * s + 0.35) * d } }}
          >
            <nav id={id} aria-label="Menu" className="absolute inset-0 px-3 pb-3 pt-16 sm:px-4 sm:pb-4">
              <ul className="flex size-full flex-col gap-2 @[34rem]:flex-row @[34rem]:gap-3" onPointerLeave={() => setHovered(null)}>
                {items.map((item, i) => {
                  const color = item.color ?? colors[i % colors.length];
                  return (
                    <motion.li
                      key={item.href + i}
                      className="min-h-0 min-w-0 overflow-hidden rounded-xl transition-[flex-grow] duration-500 ease-out"
                      style={{ background: color, flexGrow: hovered === i ? grow : 1, flexBasis: 0 }}
                      initial={{ y: "-110%" }}
                      animate={{ y: "0%", transition: reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 17, mass: 0.9, delay: i * s } }}
                      exit={{ y: "-110%", transition: { duration: 0.45 * d, ease: [0.7, 0, 0.84, 0], delay: (items.length - 1 - i) * s } }}
                    >
                      <a
                        ref={i === 0 ? firstLink : undefined}
                        href={item.href}
                        onClick={() => set(false)}
                        onPointerEnter={() => setHovered(i)}
                        onFocus={() => setHovered(i)}
                        className="group relative flex size-full flex-row items-center gap-4 p-4 text-white outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-white/70 @[34rem]:flex-col @[34rem]:items-stretch @[34rem]:gap-0"
                      >
                        <span className="text-xs font-medium tabular-nums opacity-70">{String(i + 1).padStart(2, "0")}</span>
                        {/* Vertical label in columns, a normal line in rows. */}
                        <span className="flex min-h-0 min-w-0 flex-1 items-center @[34rem]:items-end @[34rem]:justify-end @[34rem]:pb-4">
                          <span className="truncate text-2xl font-semibold tracking-tight @[34rem]:rotate-180 @[34rem]:text-[clamp(1.6rem,3.2cqw,2.6rem)] @[34rem]:[writing-mode:vertical-rl]">
                            {item.label}
                          </span>
                        </span>
                        {item.description && (
                          <span className="hidden text-xs leading-snug opacity-80 @[34rem]:mb-3 @[34rem]:line-clamp-2 @[34rem]:block">{item.description}</span>
                        )}
                        {item.image && (
                          <span className="relative hidden h-[30%] shrink-0 overflow-hidden rounded-lg @[34rem]:-mx-1.5 @[34rem]:-mb-1.5 @[34rem]:block">
                            <motion.img
                              src={item.image}
                              alt=""
                              className="absolute inset-0 size-full object-cover"
                              initial={{ scale: 1.25, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1, transition: { duration: 0.9 * d, ease: [0.2, 0.8, 0.2, 1], delay: (0.25 + i * s) * d } }}
                              draggable={false}
                            />
                          </span>
                        )}
                        <svg
                          viewBox="0 0 24 24"
                          aria-hidden
                          className="ml-auto size-5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 @[34rem]:absolute @[34rem]:right-4 @[34rem]:top-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2.4}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M7 17 17 7M8 7h9v9" />
                        </svg>
                      </a>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
