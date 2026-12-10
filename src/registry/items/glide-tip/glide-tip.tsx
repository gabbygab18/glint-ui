"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface GlideTipItem {
  label: string;
  icon: ReactNode;
  /** Keyboard shortcut shown in the tip, e.g. "⌘B". */
  shortcut?: string;
  onClick?: () => void;
  pressed?: boolean;
}

export interface GlideTipProps {
  items: GlideTipItem[];
  /** Wait before the first tip shows, in ms. Moving to a neighbor is instant after that. */
  delay?: number;
  placement?: "top" | "bottom";
  className?: string;
}

/**
 * A toolbar with one shared tooltip that glides from button to button instead of blinking out
 * and back. The first tip waits a moment; once it's up, moving along the row slides it over and
 * swaps the text in the direction you moved. Works with focus too; Escape hides it.
 */
export function GlideTip({ items, delay = 450, placement = "top", className }: GlideTipProps) {
  const [tip, setTip] = useState<{ i: number; x: number } | null>(null);
  const [dir, setDir] = useState(1);
  const bar = useRef<HTMLDivElement>(null);
  const wait = useRef(0);
  const cool = useRef(0);
  const warm = useRef(false);
  const last = useRef(-1);
  const id = useId();

  useEffect(() => () => {
    clearTimeout(wait.current);
    clearTimeout(cool.current);
  }, []);

  const show = (i: number, el: HTMLElement) => {
    clearTimeout(wait.current);
    clearTimeout(cool.current);
    const x = el.offsetLeft + el.offsetWidth / 2;
    const go = () => {
      warm.current = true;
      setDir(i >= last.current ? 1 : -1);
      last.current = i;
      setTip({ i, x });
    };
    if (warm.current) go();
    else wait.current = window.setTimeout(go, delay);
  };
  const hide = () => {
    clearTimeout(wait.current);
    setTip(null);
    // Stay "warm" briefly so hopping across a gap doesn't restart the wait.
    cool.current = window.setTimeout(() => (warm.current = false), 300);
  };

  const item = tip ? items[tip.i] : null;
  const top = placement === "top";

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={bar}
        role="toolbar"
        aria-label="Formatting"
        onPointerLeave={hide}
        onKeyDown={(e) => {
          if (e.key === "Escape") hide();
          const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (!step) return;
          const btns = [...(bar.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
          const at = btns.indexOf(document.activeElement as HTMLButtonElement);
          btns[(at + step + btns.length) % btns.length]?.focus();
          e.preventDefault();
        }}
        className={cn("relative flex w-fit items-center gap-1 rounded-2xl border border-border bg-card p-1.5 text-card-foreground shadow-lg", className)}
      >
        {items.map((it, i) => (
          <button
            key={it.label}
            type="button"
            tabIndex={i === 0 ? 0 : -1}
            aria-label={it.label}
            aria-pressed={it.pressed}
            aria-describedby={tip?.i === i ? `${id}-tip` : undefined}
            aria-keyshortcuts={it.shortcut}
            onClick={it.onClick}
            onPointerEnter={(e) => show(i, e.currentTarget)}
            onFocus={(e) => {
              warm.current = true;
              show(i, e.currentTarget);
            }}
            onBlur={(e) => !bar.current?.contains(e.relatedTarget as Node) && hide()}
            className={cn(
              "grid size-9 place-items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-[18px]",
              it.pressed ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {it.icon}
          </button>
        ))}

        <AnimatePresence>
          {tip && item && (
            <motion.div
              key="tip"
              id={`${id}-tip`}
              role="tooltip"
              layout
              className={cn("pointer-events-none absolute z-20 -translate-x-1/2 whitespace-nowrap", top ? "bottom-full mb-2.5" : "top-full mt-2.5")}
              style={{ left: tip.x, borderRadius: 10 }}
              initial={{ opacity: 0, y: top ? 4 : -4, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: top ? 4 : -4, scale: 0.94, transition: { duration: 0.12 } }}
              transition={{ type: "spring", bounce: 0.15, duration: 0.32 }}
            >
              <div className="flex items-center gap-2 overflow-hidden rounded-[10px] bg-foreground px-2.5 py-1.5 text-xs font-medium text-background shadow-xl">
                <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                  <motion.span
                    key={tip.i}
                    custom={dir}
                    className="flex items-center gap-2"
                    variants={{
                      in: (d: number) => ({ opacity: 0, x: d * 10, filter: "blur(2px)" }),
                      on: { opacity: 1, x: 0, filter: "blur(0px)" },
                      out: (d: number) => ({ opacity: 0, x: d * -10, filter: "blur(2px)" }),
                    }}
                    initial="in"
                    animate="on"
                    exit="out"
                    transition={{ duration: 0.18 }}
                  >
                    {item.label}
                    {item.shortcut && <kbd className="rounded bg-background/15 px-1 font-sans text-[10px] text-background/75">{item.shortcut}</kbd>}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
