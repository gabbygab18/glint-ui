"use client";

import { useCallback, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export type ToneKind = "tap" | "tick" | "on" | "off";

// Tones are synthesized with the Web Audio API: no sound files, nothing to download.
// [frequency Hz, start s, length s] per note.
const TONES: Record<ToneKind, [number, number, number][]> = {
  tap: [[1500, 0, 0.05]],
  tick: [[2600, 0, 0.018]],
  on: [
    [660, 0, 0.07],
    [990, 0.06, 0.09],
  ],
  off: [
    [880, 0, 0.07],
    [587, 0.06, 0.09],
  ],
};

// One shared mute setting for every component that uses tap-tone, remembered per browser.
// Muted by default: sound should be something people turn on.
const KEY = "tap-tone";
const listeners = new Set<() => void>();
let muted = true;
let loaded = false;
let ctx: AudioContext | null = null;

function read() {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try {
      muted = localStorage.getItem(KEY) !== "on";
    } catch {}
  }
  return muted;
}

function setMuted(next: boolean) {
  muted = next;
  try {
    localStorage.setItem(KEY, next ? "off" : "on");
  } catch {}
  listeners.forEach((l) => l());
}

function play(kind: ToneKind, volume: number) {
  if (read() || typeof window === "undefined") return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  const now = ctx.currentTime;
  for (const [freq, at, len] of TONES[kind]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + at);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.8, now + at + len);
    // Fast attack, quick exponential tail: a soft click, never a beep.
    gain.gain.setValueAtTime(0.0001, now + at);
    gain.gain.exponentialRampToValueAtTime(volume, now + at + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + at + len);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + at);
    osc.stop(now + at + len + 0.02);
  }
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

/**
 * Soft interface sounds. `play("tap")` from any click handler; nothing plays while muted.
 * Volume is 0 to 1 (defaults to a quiet 0.08).
 */
export function useTapTone(volume = 0.08) {
  const isMuted = useSyncExternalStore(subscribe, read, () => true);
  const playTone = useCallback((kind: ToneKind = "tap") => play(kind, volume), [volume]);
  return { play: playTone, muted: isMuted, setMuted };
}

export interface TapToneProps {
  /** Volume, 0 to 1. */
  volume?: number;
  className?: string;
}

/** A speaker button that turns interface sounds on and off, chirping as it turns on. */
export function TapTone({ volume = 0.08, className }: TapToneProps) {
  const { muted: isMuted } = useTapTone(volume);
  return (
    <button
      type="button"
      aria-pressed={!isMuted}
      aria-label={isMuted ? "Turn interface sounds on" : "Turn interface sounds off"}
      onClick={() => {
        setMuted(!isMuted);
        if (isMuted) play("on", volume);
      }}
      className={cn(
        "grid size-10 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        !isMuted && "text-foreground",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" />
        {isMuted ? (
          <path d="m16 9 5 6m0-6-5 6" />
        ) : (
          <>
            <path d="M15.5 9a4 4 0 0 1 0 6" />
            <path d="M18.5 6.5a8 8 0 0 1 0 11" />
          </>
        )}
      </svg>
    </button>
  );
}
