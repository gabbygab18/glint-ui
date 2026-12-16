"use client";

import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface HopBarItem {
  id: string;
  label: string;
  icon: ReactNode;
}

export interface HopBarProps {
  items: HopBarItem[];
  /** Controlled active id. */
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** How high the ball jumps in px. Further hops jump higher, up to twice this. */
  hop?: number;
  /** Seconds one hop takes. */
  duration?: number;
  /** Ball color. */
  color?: string;
  /** Show each tab's label under its icon. */
  showLabels?: boolean;
  className?: string;
}

/**
 * A tab bar whose highlight is a ball that hops to the tab you pick: it stretches as it takes off,
 * arcs over the tabs in between and squashes when it lands, while a shadow tracks it along the bar.
 */
export function HopBar({
  items,
  value,
  defaultValue,
  onChange,
  hop = 26,
  duration = 0.5,
  color = "#c6ff3d",
  showLabels = true,
  className,
}: HopBarProps) {
  const [inner, setInner] = useState(defaultValue ?? items[0]?.id);
  const active = value ?? inner;
  const index = Math.max(0, items.findIndex((i) => i.id === active));
  const reduce = useReducedMotion();
  // Where the ball took off from. Recorded during render when the active tab changes (picked here
  // or set from outside), so every change replays the hop from the right place.
  const [jump, setJump] = useState({ from: index, to: index, key: 0 });
  if (jump.to !== index) setJump({ from: jump.to, to: index, key: jump.key + 1 });
  const hopKey = jump.key;
  const distance = Math.abs(index - jump.from);

  const pick = (i: number) => {
    if (i === index) return;
    setInner(items[i].id);
    onChange?.(items[i].id);
  };

  const n = items.length;
  const height = Math.min(hop * 2, hop * (0.8 + distance * 0.35));
  const startX = `${jump.from * 100}%`;
  const endX = `${index * 100}%`;
  const still = reduce || hopKey === 0;
  const t = { duration: still ? 0 : duration, times: [0, 0.15, 0.55, 0.85, 1], ease: "easeInOut" as const };

  return (
    <nav aria-label="Tabs" className={cn("relative rounded-[1.75rem] border border-border bg-card p-1.5 shadow-xl", className)}>
      <ul className="relative grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {/* The ball and its shadow sit in a track one tab wide, moved in whole-tab steps. */}
        {/* Shadow under the ball; skipped with labels, where it would smudge the active one. */}
        {!showLabels && (
          <motion.li
            key={`shadow-${hopKey}`}
            aria-hidden
            className="pointer-events-none absolute left-0 top-[48px] flex justify-center"
            style={{ width: `${100 / n}%` }}
            initial={{ x: still ? endX : startX }}
            animate={{ x: endX, scaleX: still ? 1 : [1, 0.9, 0.45, 1.1, 1], opacity: still ? 0.35 : [0.35, 0.3, 0.12, 0.4, 0.35] }}
            transition={t}
          >
            <span className="h-1.5 w-8 rounded-full bg-foreground blur-[2px]" />
          </motion.li>
        )}
        <motion.li
          key={`ball-${hopKey}`}
          aria-hidden
          className="pointer-events-none absolute left-0 top-0.5 flex justify-center"
          style={{ width: `${100 / n}%`, transformOrigin: "50% 100%" }}
          initial={{ x: still ? endX : startX }}
          animate={{
            x: endX,
            y: still ? 0 : [0, 2, -height, 0, 0],
            scaleX: still ? 1 : [1, 1.15, 0.9, 1.2, 1],
            scaleY: still ? 1 : [1, 0.85, 1.12, 0.78, 1],
          }}
          transition={t}
        >
          <span className="size-11 rounded-full" style={{ background: color }} />
        </motion.li>

        {items.map((item, i) => {
          const on = i === index;
          return (
            <li key={item.id} className="relative">
              <button
                type="button"
                aria-current={on ? "page" : undefined}
                aria-label={showLabels ? undefined : item.label}
                onClick={() => pick(i)}
                className="group flex w-full flex-col items-center gap-0.5 rounded-2xl px-2 pb-1.5 pt-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <motion.span
                  className={cn("grid size-11 place-items-center transition-colors [&>svg]:size-5", on ? "text-black" : "text-muted-foreground group-hover:text-foreground")}
                  // Turns dark only as the ball lands under it, not while it is still in the air.
                  style={{ transitionDelay: on && !still ? `${duration * 0.7}s` : "0s" }}
                  initial={false}
                  // The icon rides the ball's landing with a small bump of its own.
                  animate={on && !still ? { y: [0, 0, -4, 1, 0] } : { y: 0 }}
                  transition={{ ...t, times: [0, 0.6, 0.8, 0.92, 1] }}
                >
                  {item.icon}
                </motion.span>
                {showLabels && (
                  <span className={cn("text-[11px] font-medium transition-colors", on ? "text-foreground" : "text-muted-foreground")}>{item.label}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
