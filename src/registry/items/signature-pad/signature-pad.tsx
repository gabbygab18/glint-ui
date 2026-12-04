"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Point = { x: number; y: number; w: number };

export interface SignaturePadProps {
  /** Ink color. */
  color?: string;
  /** Thinnest line, drawn at full speed. */
  minWidth?: number;
  /** Thickest line, drawn when moving slowly. */
  maxWidth?: number;
  /** Canvas height in px. Width follows the container. */
  height?: number;
  /** Called with a PNG data URL when Save is pressed. */
  onSave?: (dataUrl: string) => void;
  /** Called whenever the pad goes from empty to signed or back. */
  onChange?: (empty: boolean) => void;
  className?: string;
}

/**
 * A signature field with real-feeling ink: the line thins as you move faster and thickens on
 * slow, deliberate strokes. Undo removes the last stroke, Clear starts over, Save hands back a PNG.
 */
export function SignaturePad({
  color = "#141a0f",
  minWidth = 1.2,
  maxWidth = 3.6,
  height = 180,
  onSave,
  onChange,
  className,
}: SignaturePadProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Point[][]>([]);
  const [count, setCount] = useState(0);
  const changed = useRef(onChange);
  useEffect(() => {
    changed.current = onChange;
  }, [onChange]);

  // Draw one stroke as short segments whose width eases between points.
  const drawStroke = useCallback(
    (ctx: CanvasRenderingContext2D, s: Point[]) => {
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (s.length === 1) {
        ctx.beginPath();
        ctx.arc(s[0].x, s[0].y, s[0].w / 2, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      for (let i = 1; i < s.length; i++) {
        const a = s[i - 1];
        const b = s[i];
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        ctx.lineWidth = (a.w + b.w) / 2;
        ctx.beginPath();
        ctx.moveTo(i === 1 ? a.x : (s[i - 2].x + a.x) / 2, i === 1 ? a.y : (s[i - 2].y + a.y) / 2);
        ctx.quadraticCurveTo(a.x, a.y, mid.x, mid.y);
        ctx.stroke();
      }
    },
    [color],
  );

  const redraw = useCallback(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = c.clientWidth * dpr;
    c.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    strokes.current.forEach((s) => drawStroke(ctx, s));
  }, [drawStroke, height]);

  useEffect(() => {
    redraw();
    const c = canvas.current;
    if (!c) return;
    const ro = new ResizeObserver(redraw);
    ro.observe(c);
    return () => ro.disconnect();
  }, [redraw]);

  const commit = (n: number) => {
    setCount(n);
    changed.current?.(n === 0);
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = e.currentTarget;
    c.setPointerCapture(e.pointerId);
    const ctx = c.getContext("2d")!;
    const b = c.getBoundingClientRect();
    const stroke: Point[] = [];
    let lastT = performance.now();
    let w = (minWidth + maxWidth) / 2;

    const add = (ev: PointerEvent | React.PointerEvent) => {
      const x = ev.clientX - b.left;
      const y = ev.clientY - b.top;
      const now = performance.now();
      const prev = stroke[stroke.length - 1];
      if (prev) {
        const speed = Math.hypot(x - prev.x, y - prev.y) / Math.max(1, now - lastT); // px per ms
        const target = Math.max(minWidth, maxWidth - speed * 1.6);
        w += (target - w) * 0.35; // ease so width never jumps
      }
      lastT = now;
      stroke.push({ x, y, w });
      // Draw just the newest piece; the full redraw happens on resize and undo.
      drawStroke(ctx, stroke.slice(-3));
    };
    const up = () => {
      strokes.current.push(stroke);
      commit(strokes.current.length);
      c.removeEventListener("pointermove", add);
      c.removeEventListener("pointerup", up);
      c.removeEventListener("pointercancel", up);
    };
    add(e);
    c.addEventListener("pointermove", add);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
  };

  const undo = () => {
    strokes.current.pop();
    redraw();
    commit(strokes.current.length);
  };
  const clear = () => {
    strokes.current = [];
    redraw();
    commit(0);
  };

  const btn =
    "rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40";

  return (
    <div className={cn("w-full max-w-md", className)}>
      <div className="relative overflow-hidden rounded-2xl border border-border bg-white">
        <canvas
          ref={canvas}
          aria-label="Signature pad. Draw your signature with a mouse, finger or pen."
          role="img"
          onPointerDown={onDown}
          className="block w-full cursor-crosshair touch-none"
          style={{ height }}
        />
        {/* Signing line and hint, drawn under the ink. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-6 bottom-9 border-b border-dashed border-neutral-300" />
        <span aria-hidden className="pointer-events-none absolute bottom-3 left-6 text-[11px] text-neutral-400">
          {count ? "Signed" : "Sign above the line"}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button type="button" onClick={undo} disabled={!count} className={cn(btn, "text-muted-foreground hover:text-foreground")}>
          Undo
        </button>
        <button type="button" onClick={clear} disabled={!count} className={cn(btn, "text-muted-foreground hover:text-foreground")}>
          Clear
        </button>
        <button
          type="button"
          disabled={!count}
          onClick={() => canvas.current && onSave?.(canvas.current.toDataURL("image/png"))}
          className={cn(btn, "bg-primary px-4 text-primary-foreground hover:opacity-90")}
        >
          Save
        </button>
      </div>
    </div>
  );
}
