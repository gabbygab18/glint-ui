"use client";

import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

export interface CrumbFoldProps {
  items: Crumb[];
  /** How many crumbs stay visible when folded: the first one plus the last few. */
  visible?: number;
  className?: string;
}

/**
 * Breadcrumbs that fold their middle into "…" when the trail gets long. Click the dots and the
 * hidden crumbs slide out; a soft highlight glides from crumb to crumb as you hover.
 */
export function CrumbFold({ items, visible = 3, className }: CrumbFoldProps) {
  const group = useId();
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const folded = !open && items.length > visible;
  const tail = Math.max(1, visible - 1);
  const hidden = folded ? items.slice(1, items.length - tail) : [];
  const last = items.length - 1;

  const nav = useRef<HTMLElement>(null);
  const opened = useRef(false);

  // After unfolding, move focus to the first crumb that appeared (the "…" button is gone).
  useEffect(() => {
    if (!open || !opened.current) return;
    opened.current = false;
    nav.current?.querySelectorAll<HTMLElement>("li > a, li > span")[1]?.focus();
  }, [open]);

  const sep = (
    <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 text-muted-foreground/60" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 6l6 6-6 6" />
    </svg>
  );

  const pill = (i: number) =>
    hover === i && <motion.span layoutId="crumb-hover" className="absolute inset-0 -z-10 rounded-lg bg-muted" transition={{ type: "spring", bounce: 0.15, duration: 0.35 }} />;

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={group}>
        <nav ref={nav} aria-label="Breadcrumb" className={className}>
          <ol className="flex flex-wrap items-center gap-0.5 text-sm" onPointerLeave={() => setHover(null)}>
            {items.map((c, i) => {
              if (hidden.includes(c)) {
                if (i !== 1) return null;
                return (
                  <li key="fold" className="flex items-center gap-0.5">
                      {sep}
                      <motion.button
                        type="button"
                        layout
                        onClick={() => {
                          opened.current = true;
                          setOpen(true);
                        }}
                        onPointerEnter={() => setHover(-1)}
                        aria-label={`Show ${hidden.length} more`}
                        className="relative isolate rounded-lg px-2 py-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {pill(-1)}…
                      </motion.button>
                  </li>
                );
              }
              const current = i === last;
              const revealed = open && i > 0 && i < items.length - tail;
              return (
                <motion.li
                  key={c.label + i}
                  layout
                  className="flex items-center gap-0.5"
                  initial={revealed ? { opacity: 0, x: -8, filter: "blur(4px)" } : false}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.25, delay: revealed ? (i - 1) * 0.05 : 0 }}
                >
                  {i > 0 && sep}
                  {current || !c.href ? (
                    <span
                      aria-current={current ? "page" : undefined}
                      onPointerEnter={() => setHover(i)}
                      className={cn("relative isolate rounded-lg px-2 py-1", current ? "font-semibold text-foreground" : "text-muted-foreground")}
                    >
                      {pill(i)}
                      {c.label}
                    </span>
                  ) : (
                    <a
                      href={c.href}
                      onPointerEnter={() => setHover(i)}
                      onFocus={() => setHover(i)}
                      className="relative isolate rounded-lg px-2 py-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {pill(i)}
                      {c.label}
                    </a>
                  )}
                </motion.li>
              );
            })}
            <AnimatePresence>
              {open && items.length > visible && (
                <motion.li layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="ml-1">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-2 py-1 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Fold
                  </button>
                </motion.li>
              )}
            </AnimatePresence>
          </ol>
        </nav>
      </LayoutGroup>
    </MotionConfig>
  );
}
