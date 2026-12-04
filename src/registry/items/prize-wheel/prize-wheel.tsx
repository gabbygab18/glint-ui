"use client";

import { MotionConfig, animate, motion, useMotionValue } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface WheelSlice {
  label: string;
  color: string;
}

export interface PrizeWheelProps {
  slices?: WheelSlice[];
  /** Diameter in px. */
  size?: number;
  /** Spin length in seconds. */
  duration?: number;
  /** Choose the winning slice index. Defaults to random. */
  pick?: (slices: WheelSlice[]) => number;
  /** Called with the winning slice when the wheel stops. */
  onResult?: (slice: WheelSlice, index: number) => void;
  className?: string;
}

const DEFAULT_SLICES: WheelSlice[] = [
  { label: "10% off", color: "#b5e61d" },
  { label: "Free ship", color: "#1f2a12" },
  { label: "Sticker", color: "#d9ff6b" },
  { label: "Try again", color: "#2f3d1a" },
  { label: "20% off", color: "#9fd12a" },
  { label: "Mug", color: "#141a0f" },
];

// Readable text on light and dark slices.
const ink = (hex: string) => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#141a0f" : "#f4f6ef";
};

/**
 * A spin-to-win wheel. Each spin turns a few full rotations and eases out so the chosen slice
 * stops under the pointer, landing a little off center like a real wheel. The result is announced.
 */
export function PrizeWheel({ slices = DEFAULT_SLICES, size = 300, duration = 4.2, pick, onResult, className }: PrizeWheelProps) {
  const rotation = useMotionValue(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string>();
  const n = slices.length;
  const seg = 360 / n;
  const r = size / 2;

  const spin = async () => {
    if (spinning) return;
    setSpinning(true);
    setResult(undefined);
    const index = pick ? pick(slices) : Math.floor(Math.random() * n);
    const center = index * seg + seg / 2;
    const jitter = (Math.random() - 0.5) * seg * 0.6;
    const now = rotation.get();
    // Land the slice's center (plus jitter) at the top, after at least five full turns.
    const target = now - (now % 360) + 360 * 5 + (360 - center) + jitter;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    await animate(rotation, target, { duration: reduce ? 0 : duration, ease: [0.12, 0.8, 0.22, 1] });
    setSpinning(false);
    setResult(slices[index].label);
    onResult?.(slices[index], index);
  };

  const wedge = (i: number) => {
    const a0 = ((i * seg - 90) * Math.PI) / 180;
    const a1 = (((i + 1) * seg - 90) * Math.PI) / 180;
    const large = seg > 180 ? 1 : 0;
    return `M${r},${r} L${r + r * Math.cos(a0)},${r + r * Math.sin(a0)} A${r},${r} 0 ${large} 1 ${r + r * Math.cos(a1)},${r + r * Math.sin(a1)} Z`;
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("flex flex-col items-center gap-5", className)}>
        <div className="relative" style={{ width: size, height: size }}>
          {/* Pointer at the top. */}
          <svg viewBox="0 0 24 24" aria-hidden className="absolute -top-3 left-1/2 z-10 size-7 -translate-x-1/2 drop-shadow-md">
            <path d="M12 22 4 6h16Z" className="fill-foreground" />
          </svg>
          <motion.svg viewBox={`0 0 ${size} ${size}`} className="size-full rounded-full shadow-2xl" style={{ rotate: rotation }} aria-hidden>
            {slices.map((s, i) => {
              const mid = i * seg + seg / 2;
              return (
                <g key={i}>
                  <path d={wedge(i)} fill={s.color} stroke="rgba(255,255,255,0.25)" strokeWidth={1} />
                  <text
                    x={r}
                    y={r - r * 0.62}
                    transform={`rotate(${mid} ${r} ${r})`}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={ink(s.color)}
                    style={{ font: `600 ${Math.max(10, size / 24)}px ui-sans-serif, system-ui, sans-serif` }}
                  >
                    {s.label}
                  </text>
                </g>
              );
            })}
            <circle cx={r} cy={r} r={r - 2} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={4} />
          </motion.svg>
          <button
            type="button"
            onClick={spin}
            disabled={spinning}
            className="absolute left-1/2 top-1/2 grid size-[26%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-white/80 bg-foreground text-sm font-bold uppercase tracking-wide text-background shadow-xl transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring disabled:hover:scale-100"
          >
            {spinning ? "…" : "Spin"}
          </button>
        </div>
        <p className="h-6 text-sm font-medium text-foreground" aria-live="polite">
          {result ? (
            <>
              You got <span className="text-highlight">{result}</span>
            </>
          ) : spinning ? (
            <span className="text-muted-foreground">Spinning…</span>
          ) : (
            ""
          )}
        </p>
      </div>
    </MotionConfig>
  );
}
