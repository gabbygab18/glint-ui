"use client";

import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface GridListItem {
  id: string;
  title: string;
  subtitle?: string;
  /** Shown on the right in list view. */
  meta?: string;
  /** Thumbnail: an image URL, or a CSS background (e.g. a gradient). */
  image?: string;
  background?: string;
  /** Drawn on the thumbnail, e.g. an emoji or initials. */
  mark?: ReactNode;
}

type View = "grid" | "list";

export interface GridListProps {
  items: GridListItem[];
  defaultView?: View;
  /** Smallest grid tile width in pixels. */
  tileWidth?: number;
  onViewChange?: (view: View) => void;
  className?: string;
}

/**
 * One set of items shown as a grid or a list. Switching views moves every thumbnail and title
 * to its new spot in one smooth reshuffle instead of a jump, so you never lose your place.
 */
export function GridList({ items, defaultView = "grid", tileWidth = 120, onViewChange, className }: GridListProps) {
  const [view, setView] = useState<View>(defaultView);
  const id = useId();
  const grid = view === "grid";

  const pick = (v: View) => {
    if (v === view) return;
    setView(v);
    onViewChange?.(v);
  };

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", bounce: 0.12, duration: 0.5 }}>
      <LayoutGroup id={id}>
        <div className={cn("w-full", className)}>
          <div role="radiogroup" aria-label="View" className="mb-3 ml-auto flex w-fit gap-1 rounded-xl bg-muted p-1">
            {(["grid", "list"] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={view === v}
                aria-label={v === "grid" ? "Grid view" : "List view"}
                onClick={() => pick(v)}
                className={cn("relative grid size-8 place-items-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", view === v ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {view === v && <motion.span layoutId="gl-pill" className="absolute inset-0 rounded-lg bg-background shadow-sm" />}
                <svg viewBox="0 0 24 24" className="relative size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
                  {v === "grid" ? (
                    <>
                      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
                      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
                      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
                      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
                    </>
                  ) : (
                    <>
                      <rect x="4" y="5" width="4" height="4" rx="1" />
                      <rect x="4" y="15" width="4" height="4" rx="1" />
                      <path d="M11 7h9M11 17h9" />
                    </>
                  )}
                </svg>
              </button>
            ))}
          </div>

          <ul
            className={cn(grid ? "grid gap-3" : "flex flex-col gap-1")}
            style={grid ? { gridTemplateColumns: `repeat(auto-fill, minmax(${tileWidth}px, 1fr))` } : undefined}
          >
            {items.map((it) => (
              <motion.li
                key={it.id}
                layout
                className={cn("flex min-w-0 rounded-2xl", grid ? "flex-col gap-2" : "items-center gap-3 p-1.5 hover:bg-muted/60")}
              >
                <motion.div
                  layout
                  className={cn("relative grid shrink-0 place-items-center overflow-hidden bg-muted bg-cover bg-center", grid ? "aspect-square w-full text-4xl" : "size-11 text-xl")}
                  style={{ borderRadius: grid ? 16 : 10, background: it.image ? `center / cover url(${it.image})` : it.background }}
                >
                  {it.mark && <motion.span layout="position" aria-hidden>{it.mark}</motion.span>}
                </motion.div>
                <motion.div layout="position" className={cn("min-w-0", !grid && "flex-1")}>
                  <p className="truncate text-sm font-semibold">{it.title}</p>
                  {it.subtitle && <p className="truncate text-xs text-muted-foreground">{it.subtitle}</p>}
                </motion.div>
                {!grid && it.meta && (
                  <motion.span className="shrink-0 pr-1.5 text-xs tabular-nums text-muted-foreground" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {it.meta}
                  </motion.span>
                )}
              </motion.li>
            ))}
          </ul>
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
