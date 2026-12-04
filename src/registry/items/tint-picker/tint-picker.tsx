"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

type HSV = { h: number; s: number; v: number };

export interface TintPickerProps {
  /** Controlled color as hex, e.g. "#b5e61d". */
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  /** Quick picks under the controls. */
  swatches?: string[];
  className?: string;
}

const DEFAULT_SWATCHES = ["#b5e61d", "#38bdf8", "#8b5cf6", "#f43f5e", "#f59e0b", "#10b981", "#141a0f", "#f4f6ef"];

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

function hexToHsv(hex: string): HSV | null {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(hex.trim());
  if (!m) return null;
  const full = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
  const n = parseInt(full, 16);
  const [r, g, b] = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
}

function hsvToHex({ h, s, v }: HSV) {
  const f = (k: number) => {
    const x = (k + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(x, 4 - x, 1))) * 255);
  };
  return `#${[f(5), f(3), f(1)].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * A full color picker: drag in the saturation and brightness square, slide through hues, type a
 * hex code or tap a swatch. The square and hue slider also work with the arrow keys.
 */
export function TintPicker({ value, defaultValue = "#b5e61d", onChange, swatches = DEFAULT_SWATCHES, className }: TintPickerProps) {
  const [hsv, setHsv] = useState<HSV>(() => hexToHsv(value ?? defaultValue) ?? { h: 80, s: 0.8, v: 0.9 });
  const hex = hsvToHex(hsv);
  const [draft, setDraft] = useState(hex);
  const area = useRef<HTMLDivElement>(null);
  const changed = useRef(onChange);
  useEffect(() => {
    changed.current = onChange;
  }, [onChange]);

  // Follow a controlled value when it changes from outside.
  const [seen, setSeen] = useState(value);
  if (value !== undefined && value !== seen) {
    setSeen(value);
    const next = hexToHsv(value);
    if (next && hsvToHex(next) !== hex) {
      setHsv(next);
      setDraft(hsvToHex(next));
    }
  }

  const commit = (next: HSV) => {
    setHsv(next);
    const h = hsvToHex(next);
    setDraft(h);
    changed.current?.(h);
  };

  const fromArea = (e: PointerEvent<HTMLDivElement>) => {
    const b = area.current!.getBoundingClientRect();
    commit({ ...hsv, s: clamp((e.clientX - b.left) / b.width), v: clamp(1 - (e.clientY - b.top) / b.height) });
  };

  const areaKeys = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.02;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
    if (!d) return;
    e.preventDefault();
    commit({ ...hsv, s: clamp(hsv.s + d[0]), v: clamp(hsv.v + d[1]) });
  };

  return (
    <div className={cn("w-64 rounded-2xl border border-border bg-card p-3 text-card-foreground shadow-xl", className)}>
      <div
        ref={area}
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsv.s * 100)}
        aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
        onKeyDown={areaKeys}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromArea(e);
        }}
        onPointerMove={(e) => e.buttons === 1 && fromArea(e)}
        className="relative h-40 cursor-crosshair touch-none rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))` }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.35),0_2px_6px_rgba(0,0,0,0.4)]"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: hex }}
        />
      </div>

      <input
        type="range"
        min={0}
        max={359}
        value={Math.round(hsv.h)}
        onChange={(e) => commit({ ...hsv, h: Number(e.target.value) })}
        aria-label="Hue"
        className="mt-3 h-3 w-full cursor-pointer appearance-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
        style={{ background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" }}
      />

      <div className="mt-3 flex items-center gap-2">
        <span aria-hidden className="size-9 shrink-0 rounded-lg border border-border" style={{ background: hex }} />
        <label className="flex h-9 flex-1 items-center gap-1 rounded-lg border border-border bg-background px-2.5 font-mono text-sm focus-within:ring-2 focus-within:ring-ring/40">
          <span className="text-muted-foreground">#</span>
          <input
            value={draft.replace("#", "")}
            onChange={(e) => {
              const v = `#${e.target.value.replace(/[^0-9a-f]/gi, "").slice(0, 6)}`;
              setDraft(v);
              const next = hexToHsv(v);
              if (next && v.length === 7) commit(next);
            }}
            onBlur={() => setDraft(hex)}
            spellCheck={false}
            aria-label="Hex color"
            className="w-full bg-transparent uppercase text-foreground outline-none"
          />
        </label>
      </div>

      <div className="mt-3 flex flex-wrap gap-1" role="group" aria-label="Swatches">
        {swatches.map((s) => (
          <button
            key={s}
            type="button"
            aria-label={s}
            aria-pressed={s.toLowerCase() === hex}
            onClick={() => {
              const next = hexToHsv(s);
              if (next) commit(next);
            }}
            className={cn(
              "size-6 rounded-md border border-black/10 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              s.toLowerCase() === hex && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
            )}
            style={{ background: s }}
          />
        ))}
      </div>
    </div>
  );
}
