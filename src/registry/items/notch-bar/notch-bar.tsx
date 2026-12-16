"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export interface NotchBarItem {
  id: string;
  label: string;
  icon: ReactNode;
}

export interface NotchBarProps {
  items: NotchBarItem[];
  /** Controlled active id. */
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Color of the floating bubble. */
  color?: string;
  /** Color of the icon inside the bubble. */
  iconColor?: string;
  /** Spring stiffness of the notch slide. */
  stiffness?: number;
  className?: string;
}

const H = 64; // bar height
const PAD = 12; // side padding inside the bar
const R = 20; // bar corner radius
const BUBBLE = 50;
const DEPTH = 30; // how deep the notch dips

/** Bar outline with a smooth notch centred on cx. */
function outline(cx: number, w: number) {
  // Shoulders shrink near the ends so the notch never runs into the rounded corners.
  const hw = Math.max(18, Math.min(44, cx - R, w - R - cx));
  const k = hw / 44;
  const r = (v: number) => Math.round(v * 10) / 10;
  return [
    `M${R} 0`,
    `L${r(cx - hw)} 0`,
    `C${r(cx - hw + 16 * k)} 0 ${r(cx - 26 * k)} ${DEPTH} ${r(cx)} ${DEPTH}`,
    `C${r(cx + 26 * k)} ${DEPTH} ${r(cx + hw - 16 * k)} 0 ${r(cx + hw)} 0`,
    `L${w - R} 0`,
    `Q${w} 0 ${w} ${R}`,
    `L${w} ${H - R}`,
    `Q${w} ${H} ${w - R} ${H}`,
    `L${R} ${H}`,
    `Q0 ${H} 0 ${H - R}`,
    `L0 ${R}`,
    `Q0 0 ${R} 0Z`,
  ].join(" ");
}

/**
 * A bottom tab bar with a notch cut into its top edge. Picking a tab slides the notch over to it
 * on a spring, and the tab's icon rises out of the bar into a bubble that sits in the notch.
 */
export function NotchBar({
  items,
  value,
  defaultValue,
  onChange,
  color = "#c6ff3d",
  iconColor = "#0b0d0a",
  stiffness = 320,
  className,
}: NotchBarProps) {
  const [inner, setInner] = useState(defaultValue ?? items[0]?.id);
  const active = value ?? inner;
  const index = Math.max(0, items.findIndex((i) => i.id === active));
  const reduce = useReducedMotion();
  const bar = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const laidOutAt = useRef(0); // bar width the notch was last placed for
  const [w, setW] = useState(0);
  const cx = useMotionValue(0);
  const bubbleX = useTransform(cx, (c) => c - BUBBLE / 2);
  const n = items.length;

  useEffect(() => {
    const el = bar.current!;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Redraw the outline straight from the motion value: no React render per frame.
  useEffect(() => {
    if (!w) return;
    const draw = (c: number) => path.current?.setAttribute("d", outline(c, w));
    draw(cx.get());
    return cx.on("change", draw);
  }, [w, cx]);

  useEffect(() => {
    if (!w) return;
    const target = PAD + ((w - PAD * 2) / n) * (index + 0.5);
    // First layout and resizes jump; picking a tab slides.
    if (laidOutAt.current !== w || reduce) {
      laidOutAt.current = w;
      cx.jump(target);
      return;
    }
    const a = animate(cx, target, { type: "spring", stiffness, damping: 28 });
    return () => a.stop();
  }, [index, w, n, cx, reduce, stiffness]);

  const pick = (i: number) => {
    setInner(items[i].id);
    onChange?.(items[i].id);
  };

  const current = items[index];

  return (
    <nav aria-label="Tabs" className={cn("relative w-full pt-7", className)}>
      <div ref={bar} className="relative" style={{ height: H }}>
        <svg aria-hidden className="absolute inset-0 size-full overflow-visible drop-shadow-xl" width={w || undefined} height={H}>
          <path ref={path} fill="var(--card)" stroke="var(--border)" strokeWidth={1} />
        </svg>

        {/* The bubble rides the notch. */}
        {w > 0 && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute left-0 grid place-items-center rounded-full shadow-lg [&_svg]:size-[22px]"
            style={{ x: bubbleX, top: -BUBBLE / 2 + 2, width: BUBBLE, height: BUBBLE, background: color, color: iconColor }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={current?.id}
                className="grid place-items-center"
                initial={{ y: 16, opacity: 0, scale: 0.6 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: -10, opacity: 0, scale: 0.6 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 30 }}
              >
                {current?.icon}
              </motion.span>
            </AnimatePresence>
          </motion.div>
        )}

        <ul className="relative grid h-full" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, paddingInline: PAD }}>
          {items.map((item, i) => {
            const on = i === index;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={on ? "page" : undefined}
                  aria-label={item.label}
                  onClick={() => pick(i)}
                  className="group relative grid size-full place-items-center rounded-2xl text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <motion.span
                    className="grid place-items-center transition-colors group-hover:text-foreground [&_svg]:size-[22px]"
                    initial={false}
                    animate={{ y: on ? -18 : 0, opacity: on ? 0 : 1, scale: on ? 0.6 : 1 }}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 32 }}
                  >
                    {item.icon}
                  </motion.span>
                  <motion.span
                    aria-hidden
                    className="absolute bottom-2 text-[11px] font-semibold text-foreground"
                    initial={false}
                    animate={{ opacity: on ? 1 : 0, y: on ? 0 : 4 }}
                    transition={{ duration: reduce ? 0 : 0.2, delay: on && !reduce ? 0.12 : 0 }}
                  >
                    {item.label}
                  </motion.span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
