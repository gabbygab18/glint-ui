"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type PatternMode = "dots" | "lines" | "mesh";

export interface PatternShiftProps {
  /** Which pattern to show. Changing it morphs from the current one. */
  mode?: PatternMode;
  /** Pattern color. */
  color?: string;
  /** Grid spacing in px. */
  gap?: number;
  /** Push the pattern away from the cursor. */
  interactive?: boolean;
  /** Gentle ambient drift. */
  drift?: boolean;
  className?: string;
}

const MODES: PatternMode[] = ["dots", "lines", "mesh"];

/**
 * A background grid that can be dots, flowing lines or a triangle mesh, and morphs between them
 * when `mode` changes. The points lean away from the cursor. Canvas 2D; fills its parent,
 * pauses offscreen, and draws one still frame under reduced motion.
 */
export function PatternShift({
  mode = "dots",
  color = "#d9ff6b",
  gap = 28,
  interactive = true,
  drift = true,
  className,
}: PatternShiftProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const target = useRef(mode);
  // The draw loop reads the latest mode from this ref.
  useEffect(() => {
    target.current = mode;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const weights = { dots: 0, lines: 0, mesh: 0 } as Record<PatternMode, number>;
    weights[target.current] = 1;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      // Ease each mode's weight toward 1 for the chosen mode, 0 for the others.
      for (const m of MODES) weights[m] += ((m === target.current ? 1 : 0) - weights[m]) * (reduce ? 1 : 0.08);

      const cols = Math.ceil(w / gap) + 2;
      const rows = Math.ceil(h / gap) + 2;
      const reach = gap * 4;
      const px = new Float32Array(cols * rows);
      const py = new Float32Array(cols * rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let x = (c - 0.5) * gap;
          let y = (r - 0.5) * gap;
          if (drift) y += Math.sin(t * 0.8 + c * 0.35 + r * 0.2) * gap * 0.12;
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < reach && d > 0.01) {
            const push = (1 - d / reach) ** 2 * gap * 0.9;
            x += (dx / d) * push;
            y += (dy / d) * push;
          }
          px[r * cols + c] = x;
          py[r * cols + c] = y;
        }
      }

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1;

      if (weights.mesh > 0.01) {
        ctx.globalAlpha = weights.mesh * 0.35;
        ctx.beginPath();
        for (let r = 0; r < rows - 1; r++) {
          for (let c = 0; c < cols - 1; c++) {
            const i = r * cols + c;
            ctx.moveTo(px[i], py[i]);
            ctx.lineTo(px[i + 1], py[i + 1]);
            ctx.moveTo(px[i], py[i]);
            ctx.lineTo(px[i + cols], py[i + cols]);
            ctx.moveTo(px[i + 1], py[i + 1]);
            ctx.lineTo(px[i + cols], py[i + cols]);
          }
        }
        ctx.stroke();
      }
      if (weights.lines > 0.01) {
        ctx.globalAlpha = weights.lines * 0.55;
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
          ctx.moveTo(px[r * cols], py[r * cols]);
          for (let c = 1; c < cols; c++) ctx.lineTo(px[r * cols + c], py[r * cols + c]);
        }
        ctx.stroke();
      }
      if (weights.dots > 0.01) {
        ctx.globalAlpha = weights.dots * 0.7;
        ctx.beginPath();
        for (let i = 0; i < px.length; i++) {
          ctx.moveTo(px[i] + 1.4, py[i]);
          ctx.arc(px[i], py[i], 1.4, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) draw(0);
    });
    ro.observe(canvas);
    resize();
    // Reduced motion has no loop: a mode change asks for one still redraw.
    const redraw = () => draw(0);
    canvas.addEventListener("pattern-redraw", redraw);

    const host = canvas.parentElement ?? canvas;
    const onMove = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      mouse.x = e.clientX - b.left;
      mouse.y = e.clientY - b.top;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
    };
    if (interactive) {
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
    }

    let raf = 0;
    let visible = true;
    const start = performance.now();
    const loop = (now: number) => {
      draw((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      if (reduce) return;
      if (e.isIntersecting && !visible) raf = requestAnimationFrame(loop);
      if (!e.isIntersecting) cancelAnimationFrame(raf);
      visible = e.isIntersecting;
    });
    io.observe(canvas);
    if (reduce) draw(0);
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pattern-redraw", redraw);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [color, gap, interactive, drift]);

  // With reduced motion the loop isn't running, so redraw once when the mode changes.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) canvasRef.current?.dispatchEvent(new Event("pattern-redraw"));
  }, [mode]);

  return <canvas ref={canvasRef} aria-hidden className={cn("absolute inset-0 size-full", className)} />;
}
