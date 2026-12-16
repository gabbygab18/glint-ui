"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface LayerDrawerItem {
  label: string;
  /** Leaf links need an href; items with children open a new layer instead. */
  href?: string;
  /** Small text under the label. */
  hint?: string;
  children?: LayerDrawerItem[];
}

export interface LayerDrawerProps {
  items: LayerDrawerItem[];
  /** Heading of the first layer. */
  title?: string;
  /** Label of the button that opens the drawer. */
  triggerLabel?: string;
  /** Edge the drawer slides in from. */
  side?: "left" | "right";
  /** Layer width in px. */
  width?: number;
  /** How far each covered layer peeks out from under the one above, in px. */
  peek?: number;
  /** `fixed` covers the viewport, `absolute` stays inside the nearest positioned parent. */
  position?: "fixed" | "absolute";
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const ease = [0.32, 0.72, 0, 1] as const;

/**
 * A drawer where each submenu lands as a new layer on top of the last. Covered layers stay in
 * view, pushed back, dimmed and fanned out at the edge, so you can see how deep you are and
 * tap any of them to jump back to it.
 */
export function LayerDrawer({
  items,
  title = "Menu",
  triggerLabel = "Menu",
  side = "right",
  width = 320,
  peek = 16,
  position = "fixed",
  defaultOpen = false,
  onOpenChange,
  className,
}: LayerDrawerProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [path, setPath] = useState<number[]>([]);
  const reduce = useReducedMotion();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  // Index of the row that opened each layer, to put focus back on it when that layer closes.
  const returnTo = useRef<number | null>(null);
  const id = useId();
  const dir = side === "right" ? 1 : -1;
  const d = reduce ? 0 : 0.5;

  // Layer 0 is the root list; each index in `path` opens the next one.
  const layers = [{ title, items, key: "root" }];
  for (let i = 0; i < path.length; i++) {
    const parent = layers[i].items[path[i]];
    if (!parent?.children) break;
    layers.push({ title: parent.label, items: parent.children, key: path.slice(0, i + 1).join("-") });
  }
  const top = layers.length - 1;

  const set = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
    if (!next) {
      setPath([]);
      trigger.current?.focus({ preventScroll: true });
    }
  };
  const back = (to = path.length - 1) => {
    returnTo.current = path[to] ?? null;
    setPath(path.slice(0, Math.max(0, to)));
  };

  // Focus the first row of each new layer, or the row a closed layer came from.
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      const rows = panel.current?.querySelectorAll<HTMLElement>(`[data-layer="${top}"] [data-row]`);
      const i = returnTo.current ?? 0;
      returnTo.current = null;
      rows?.[Math.min(i, rows.length - 1)]?.focus({ preventScroll: true });
    }, reduce ? 0 : 180);
    return () => clearTimeout(t);
  }, [open, top, reduce]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      if (path.length) back();
      else set(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const pos = position === "fixed" ? "fixed" : "absolute";

  return (
    <div className={cn("contents", className)}>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => set(!open)}
        className="inline-flex items-center gap-2.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span aria-hidden className="grid gap-[3px]">
          <span className="block h-0.5 w-3.5 rounded-full bg-current" />
          <span className="block h-0.5 w-3.5 rounded-full bg-current" />
          <span className="block h-0.5 w-2.5 rounded-full bg-current" />
        </span>
        {triggerLabel}
      </button>

      <AnimatePresence>
        {open && (
          <div key="drawer" className={`${pos} inset-0 z-50 overflow-hidden`}>
            <motion.button
              type="button"
              tabIndex={-1}
              aria-label="Close menu"
              className="absolute inset-0 cursor-default bg-black/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: d * 0.8 }}
              onClick={() => set(false)}
            />
            <motion.div
              ref={panel}
              id={id}
              role="dialog"
              aria-label={title}
              className={cn("absolute inset-y-3", side === "right" ? "right-3" : "left-3")}
              style={{ width: `min(${width}px, calc(100% - ${24 + peek * 3}px))` }}
              initial={{ x: `${dir * 110}%` }}
              animate={{ x: 0 }}
              exit={{ x: `${dir * 110}%` }}
              transition={{ duration: d, ease }}
            >
              <AnimatePresence initial={false}>
                {layers.map((layer, depth) => {
                  const below = top - depth; // how many layers cover this one
                  return (
                    <motion.section
                      key={layer.key}
                      data-layer={depth}
                      aria-hidden={below > 0}
                      inert={below > 0}
                      className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl"
                      style={{ zIndex: depth, transformOrigin: side === "right" ? "0% 50%" : "100% 50%" }}
                      initial={{ x: `${dir * 105}%` }}
                      animate={{ x: -dir * peek * below, scale: 1 - below * 0.05, opacity: below > 3 ? 0 : 1 }}
                      exit={{ x: `${dir * 105}%` }}
                      transition={{ duration: d, ease }}
                    >
                      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-3">
                        {depth > 0 && (
                          <button
                            type="button"
                            onClick={() => back()}
                            className="grid size-8 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label={`Back to ${layers[depth - 1].title}`}
                          >
                            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                              <path d={side === "right" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
                            </svg>
                          </button>
                        )}
                        <h2 className={cn("flex-1 truncate font-semibold", depth === 0 && "pl-2")}>{layer.title}</h2>
                        {depth === 0 && (
                          <button
                            type="button"
                            onClick={() => set(false)}
                            aria-label="Close menu"
                            className="grid size-8 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden>
                              <path d="M6 6l12 12M18 6 6 18" />
                            </svg>
                          </button>
                        )}
                      </header>
                      <ul className="flex-1 space-y-0.5 overflow-y-auto p-2">
                        {layer.items.map((item, i) => {
                          const rowClass =
                            "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left outline-none transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring";
                          const body = (
                            <>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[15px] font-medium">{item.label}</span>
                                {item.hint && <span className="block truncate text-xs text-muted-foreground">{item.hint}</span>}
                              </span>
                              {item.children && (
                                <>
                                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] tabular-nums text-muted-foreground group-hover:bg-background">
                                    {item.children.length}
                                  </span>
                                  <svg viewBox="0 0 24 24" className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                                    <path d="M9 5l7 7-7 7" />
                                  </svg>
                                </>
                              )}
                            </>
                          );
                          return (
                            <li key={item.label + i}>
                              {item.children ? (
                                <button type="button" data-row onClick={() => setPath([...path.slice(0, depth), i])} className={rowClass}>
                                  {body}
                                </button>
                              ) : (
                                <a data-row href={item.href} onClick={() => set(false)} className={rowClass}>
                                  {body}
                                </a>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </motion.section>
                  );
                })}
              </AnimatePresence>
              {/* Covered layers are inert, so a strip over each peeking edge takes you back to it. */}
              {layers.slice(0, top).map((layer, depth) => (
                <button
                  key={`peek-${layer.key}`}
                  type="button"
                  tabIndex={-1}
                  aria-label={`Back to ${layer.title}`}
                  onClick={() => back(depth)}
                  className="absolute inset-y-6"
                  style={{
                    zIndex: top + 1,
                    width: peek,
                    [side === "right" ? "left" : "right"]: -peek * (top - depth),
                  }}
                />
              ))}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
