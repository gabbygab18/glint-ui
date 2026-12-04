"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface ConstellationLoaderProps {
  /** Size in px. */
  size?: number;
  /** Number of points. */
  points?: number;
  /** Point and line color. */
  color?: string;
  /** Speed multiplier. */
  speed?: number;
  /** Screen reader text. */
  label?: string;
  className?: string;
}

// Deterministic pseudo-random so each point gets a stable orbit.
const rand = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * A loading mark made of drifting points that link up whenever they come close, so the
 * mesh keeps rewiring itself. Canvas 2D; pauses offscreen, still frame under reduced motion.
 */
export function ConstellationLoader({
  size = 96,
  points = 12,
  color = "#d9ff6b",
  speed = 1,
  label = "Loading",
  className,
}: ConstellationLoaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const r = size / 2;
    const link = size * 0.42;
    // Each point orbits its own center on a small ellipse at its own speed.
    const orbits = Array.from({ length: points }, (_, i) => ({
      cx: r + (rand(i, 1) - 0.5) * size * 0.55,
      cy: r + (rand(i, 2) - 0.5) * size * 0.55,
      rx: size * (0.08 + rand(i, 3) * 0.14),
      ry: size * (0.08 + rand(i, 4) * 0.14),
      w: (0.6 + rand(i, 5)) * (rand(i, 6) > 0.5 ? 1 : -1),
      p: rand(i, 7) * Math.PI * 2,
    }));

    const draw = (t: number) => {
      ctx.clearRect(0, 0, size, size);
      const pos = orbits.map((o) => [o.cx + Math.cos(t * o.w + o.p) * o.rx, o.cy + Math.sin(t * o.w * 1.3 + o.p) * o.ry]);
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(0.6, size / 110);
      for (let i = 0; i < pos.length; i++) {
        for (let j = i + 1; j < pos.length; j++) {
          const d = Math.hypot(pos[i][0] - pos[j][0], pos[i][1] - pos[j][1]);
          if (d > link) continue;
          ctx.globalAlpha = (1 - d / link) * 0.8;
          ctx.beginPath();
          ctx.moveTo(pos[i][0], pos[i][1]);
          ctx.lineTo(pos[j][0], pos[j][1]);
          ctx.stroke();
        }
      }
      ctx.fillStyle = color;
      pos.forEach(([x, y], i) => {
        // Points breathe a little out of step with each other.
        ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 2 + i);
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1.2, size / 48) * (0.8 + 0.3 * Math.sin(t * 3 + i * 1.7)), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(1.2);
      return;
    }

    let raf = 0;
    let visible = true;
    const start = performance.now();
    const loop = (now: number) => {
      draw(((now - start) / 1000) * speed);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !visible) raf = requestAnimationFrame(loop);
      if (!e.isIntersecting) cancelAnimationFrame(raf);
      visible = e.isIntersecting;
    });
    io.observe(canvas);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [size, points, color, speed]);

  return (
    <span role="status" className={cn("inline-block", className)} style={{ width: size, height: size }}>
      <canvas ref={canvasRef} aria-hidden style={{ width: size, height: size }} />
      <span className="sr-only">{label}</span>
    </span>
  );
}
