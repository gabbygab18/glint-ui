"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ScratchRevealProps {
  /** What is hidden under the foil. */
  children: ReactNode;
  /** Text printed on the foil. */
  label?: string;
  /** Brush radius in px. */
  brush?: number;
  /** Share of the foil (0 to 1) that must be scratched before the rest falls away. */
  threshold?: number;
  /** Two foil colors for the metallic gradient. */
  foil?: [string, string];
  /** Called once when the content is fully revealed. */
  onReveal?: () => void;
  className?: string;
}

/**
 * A scratch-off card: drag across the foil to rub it away, and once enough is gone the rest
 * fades off. Canvas 2D. A "Reveal" button does the same for keyboard and screen reader users.
 */
export function ScratchReveal({
  children,
  label = "Scratch here",
  brush = 22,
  threshold = 0.5,
  foil = ["#c9cdbf", "#8e9384"],
  onReveal,
  className,
}: ScratchRevealProps) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const done = useRef(false);
  const reveal = useRef(onReveal);
  useEffect(() => {
    reveal.current = onReveal;
  }, [onReveal]);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    setRevealed(true);
    reveal.current?.();
  };

  useEffect(() => {
    const c = canvas.current;
    const el = box.current;
    const ctx = c?.getContext("2d", { willReadFrequently: true });
    if (!c || !el || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = el.clientWidth;
    const h = el.clientHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    ctx.scale(dpr, dpr);

    // Paint the foil: a metallic gradient, faint diagonal sheen lines and the label.
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, foil[0]);
    g.addColorStop(0.5, foil[1]);
    g.addColorStop(1, foil[0]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 1;
    for (let x = -h; x < w; x += 7) {
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.lineTo(x + h, 0);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(20,26,15,0.7)";
    ctx.font = `600 ${Math.max(13, Math.min(20, w / 14))}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, w / 2, h / 2);
    ctx.globalCompositeOperation = "destination-out";
  }, [label, foil]);

  // Share of the foil already scratched, sampled on a coarse grid of pixels.
  const cleared = () => {
    const c = canvas.current!;
    const data = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let clear = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * 64) {
      total++;
      if (data[i] === 0) clear++;
    }
    return clear / total;
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (done.current) return;
    const c = e.currentTarget;
    c.setPointerCapture(e.pointerId);
    const ctx = c.getContext("2d")!;
    const b = c.getBoundingClientRect();
    let last: [number, number] | null = null;
    let strokes = 0;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = brush * 2;
    // The brush erases (destination-out), so it must be fully opaque to clear the foil completely,
    // not inherit the translucent colors used to paint the foil's sheen and label.
    ctx.strokeStyle = ctx.fillStyle = "#000";

    const scratch = (ev: PointerEvent | React.PointerEvent) => {
      const x = ev.clientX - b.left;
      const y = ev.clientY - b.top;
      ctx.beginPath();
      if (last) {
        ctx.moveTo(last[0], last[1]);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.arc(x, y, brush, 0, Math.PI * 2);
        ctx.fill();
      }
      last = [x, y];
      // Checking every few moves keeps getImageData off the hot path.
      if (++strokes % 8 === 0 && cleared() >= threshold) finish();
    };
    const up = () => {
      if (cleared() >= threshold) finish();
      c.removeEventListener("pointermove", scratch);
      c.removeEventListener("pointerup", up);
      c.removeEventListener("pointercancel", up);
    };
    scratch(e);
    c.addEventListener("pointermove", scratch);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
  };

  return (
    <div ref={box} className={cn("relative isolate h-44 w-80 select-none overflow-hidden rounded-2xl border border-border bg-card", className)}>
      <div className="grid size-full place-items-center" aria-hidden={!revealed}>
        {children}
      </div>
      <canvas
        ref={canvas}
        aria-hidden
        onPointerDown={onDown}
        className={cn(
          "absolute inset-0 size-full cursor-crosshair touch-none transition-opacity duration-500 motion-reduce:transition-none",
          revealed && "pointer-events-none opacity-0",
        )}
      />
      {!revealed && (
        <button
          type="button"
          onClick={finish}
          className="absolute bottom-2 right-2 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur transition-opacity hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Reveal
        </button>
      )}
    </div>
  );
}
