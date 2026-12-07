"use client";

import { AnimatePresence, MotionConfig, animate, motion, useDragControls, useMotionValue } from "motion/react";
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/utils";

export interface FloatPaneProps {
  /** The positioned element the window lives in and can't leave. */
  bounds: RefObject<HTMLElement | null>;
  title: string;
  children: ReactNode;
  defaultX?: number;
  defaultY?: number;
  defaultWidth?: number;
  defaultHeight?: number;
  minWidth?: number;
  minHeight?: number;
  className?: string;
}

/**
 * A little desktop window: drag it by the title bar, resize it from the corner, maximize it to
 * fill its area, or minimize it into a pill and bring it back. Arrow keys on the title bar move it.
 */
export function FloatPane({
  bounds,
  title,
  children,
  defaultX = 24,
  defaultY = 24,
  defaultWidth = 300,
  defaultHeight = 200,
  minWidth = 200,
  minHeight = 120,
  className,
}: FloatPaneProps) {
  const x = useMotionValue(defaultX);
  const y = useMotionValue(defaultY);
  const w = useMotionValue(defaultWidth);
  const h = useMotionValue(defaultHeight);
  const drag = useDragControls();
  const [mode, setMode] = useState<"normal" | "max" | "min">("normal");
  const saved = useRef({ x: defaultX, y: defaultY, w: defaultWidth, h: defaultHeight });
  const beforeMin = useRef<"normal" | "max">("normal");
  const bar = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLButtonElement>(null);
  // Keep keyboard focus with the window as it hides into the pill and comes back.
  const swap = (next: "normal" | "max" | "min", to: RefObject<HTMLElement | null>) => {
    setMode(next);
    requestAnimationFrame(() => to.current?.focus());
  };
  const spring = { type: "spring", bounce: 0.15, duration: 0.45 } as const;

  const area = () => bounds.current?.getBoundingClientRect() ?? { width: 800, height: 600 };
  const clamp = () => {
    const a = area();
    x.set(Math.min(Math.max(0, x.get()), Math.max(0, a.width - w.get())));
    y.set(Math.min(Math.max(0, y.get()), Math.max(0, a.height - h.get())));
  };

  const maximize = () => {
    if (mode === "max") {
      const s = saved.current;
      animate(x, s.x, spring);
      animate(y, s.y, spring);
      animate(w, s.w, spring);
      animate(h, s.h, spring);
      setMode("normal");
      return;
    }
    saved.current = { x: x.get(), y: y.get(), w: w.get(), h: h.get() };
    const a = area();
    animate(x, 0, spring);
    animate(y, 0, spring);
    animate(w, a.width, spring);
    animate(h, a.height, spring);
    setMode("max");
  };

  const resize = (e: PointerEvent<HTMLSpanElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const start = { px: e.clientX, py: e.clientY, w: w.get(), h: h.get() };
    const a = area();
    const move = (ev: globalThis.PointerEvent) => {
      w.set(Math.min(a.width - x.get(), Math.max(minWidth, start.w + ev.clientX - start.px)));
      h.set(Math.min(a.height - y.get(), Math.max(minHeight, start.h + ev.clientY - start.py)));
    };
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
  };

  const onKey = (e: KeyboardEvent) => {
    const d = e.shiftKey ? 40 : 10;
    const by = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
    if (!by || mode === "max") return;
    e.preventDefault();
    x.set(x.get() + by[0]);
    y.set(y.get() + by[1]);
    clamp();
  };

  const btn = "grid size-3.5 place-items-center rounded-full text-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {mode !== "min" && (
          <motion.section
            key="pane"
            aria-label={title}
            drag={mode !== "max"}
            dragControls={drag}
            dragListener={false}
            dragMomentum={false}
            onDrag={clamp}
            className={cn("absolute left-0 top-0 flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl", mode === "max" && "rounded-none", className)}
            style={{ x, y, width: w, height: h }}
            initial={{ opacity: 0, scale: 0.6, originX: 0, originY: 1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.25 } }}
            transition={spring}
          >
            <div
              ref={bar}
              tabIndex={0}
              role="toolbar"
              aria-label={`${title} title bar. Arrow keys move the window.`}
              onPointerDown={(e) => mode !== "max" && drag.start(e)}
              onDoubleClick={maximize}
              onKeyDown={onKey}
              className={cn("flex shrink-0 touch-none select-none items-center gap-2 border-b border-border bg-muted/60 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", mode !== "max" && "cursor-grab active:cursor-grabbing")}
            >
              <span className="flex gap-1.5" onPointerDown={(e) => e.stopPropagation()}>
                <button type="button" aria-label="Minimize" onClick={() => {
                    beforeMin.current = mode === "max" ? "max" : "normal";
                    swap("min", pill);
                  }} className={cn(btn, "bg-[#febc2e]")} />
                <button type="button" aria-label={mode === "max" ? "Restore" : "Maximize"} onClick={maximize} className={cn(btn, "bg-[#28c840]")} />
              </span>
              <p className="flex-1 truncate text-center text-xs font-medium text-muted-foreground">{title}</p>
              <span className="w-8" />
            </div>
            <div className="min-h-0 flex-1 overflow-auto p-4 text-sm">{children}</div>
            {mode !== "max" && (
              <span
                onPointerDown={resize}
                aria-hidden
                className="absolute bottom-0 right-0 size-5 cursor-nwse-resize touch-none bg-[linear-gradient(135deg,transparent_55%,color-mix(in_oklab,var(--foreground)_30%,transparent)_55%,color-mix(in_oklab,var(--foreground)_30%,transparent)_62%,transparent_62%,transparent_72%,color-mix(in_oklab,var(--foreground)_30%,transparent)_72%,color-mix(in_oklab,var(--foreground)_30%,transparent)_79%,transparent_79%)]"
              />
            )}
          </motion.section>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {mode === "min" && (
          <motion.button
            key="pill"
            ref={pill}
            type="button"
            onClick={() => swap(beforeMin.current, bar)}
            className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-card-foreground shadow-lg hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            initial={{ opacity: 0, y: 16, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.8 }}
            transition={spring}
          >
            <span className="size-2 rounded-full bg-primary" aria-hidden />
            {title}
          </motion.button>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
