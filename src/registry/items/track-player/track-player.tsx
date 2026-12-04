"use client";

import { MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TrackPlayerProps {
  title?: string;
  artist?: string;
  /** Audio file to play. Without one, the player runs a silent timer so the UI still works. */
  src?: string;
  /** Length in seconds when there is no src (with a src, the file's own length wins). */
  duration?: number;
  /** Number of waveform bars. */
  bars?: number;
  /** Artwork inside the spinning disc. A gradient is used when empty. */
  cover?: ReactNode;
  className?: string;
}

// Two quads per icon so the shapes can morph point-for-point.
const PAUSE = ["M6 5L10 5L10 19L6 19Z", "M14 5L18 5L18 19L14 19Z"];
const PLAY = ["M7 4L13 7.5L13 16.5L7 20Z", "M13 7.5L20 12L20 12L13 16.5Z"];

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
// Fixed bar heights (no Math.random) so server and client render the same waveform.
// Whole percents: the browser keeps fewer float digits in style strings than the server sends.
const height = (i: number) => Math.round(22 + 78 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.37 + 1)));

/**
 * A compact music player: a disc that spins while playing, a play/pause button that morphs,
 * and a waveform you click or drag to seek. The waveform is a slider for keyboard users.
 */
export function TrackPlayer({ title = "Untitled", artist = "", src, duration = 180, bars = 48, cover, className }: TrackPlayerProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const wave = useRef<HTMLDivElement>(null);
  const timeRef = useRef(0);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(duration);
  const [playing, setPlaying] = useState(false);
  const total = src ? length : duration;

  const seek = (t: number, moveAudio = true) => {
    const next = Math.max(0, Math.min(total, t));
    timeRef.current = next;
    setTime(next);
    if (moveAudio && audio.current) audio.current.currentTime = next;
  };

  // One clock for both modes: read the audio element, or advance a silent timer.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (audio.current && src) seek(audio.current.currentTime, false);
      else {
        const next = timeRef.current + (now - last) / 1000;
        if (next >= total) {
          seek(total);
          setPlaying(false);
          return;
        }
        seek(next);
      }
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, src, total]);

  const toggle = () => {
    if (playing) {
      audio.current?.pause();
      setPlaying(false);
      return;
    }
    if (timeRef.current >= total) seek(0);
    if (src && audio.current) audio.current.play().then(() => setPlaying(true), () => setPlaying(false));
    else setPlaying(true);
  };

  const fromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const r = wave.current!.getBoundingClientRect();
    seek(((e.clientX - r.left) / r.width) * total);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (step) seek(timeRef.current + step);
    else if (e.key === "Home") seek(0);
    else if (e.key === "End") seek(total);
    else return;
    e.preventDefault();
  };

  const progress = total ? time / total : 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full max-w-sm rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-xl", className)}>
        {src && (
          <audio
            ref={audio}
            src={src}
            preload="metadata"
            onLoadedMetadata={(e) => setLength(e.currentTarget.duration || duration)}
            onEnded={() => setPlaying(false)}
          />
        )}
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "relative size-14 shrink-0 overflow-hidden rounded-full bg-[conic-gradient(from_0deg,#d9ff6b,#38bdf8,#a78bfa,#d9ff6b)] animate-[spin_6s_linear_infinite] motion-reduce:animate-none",
              !playing && "[animation-play-state:paused]",
            )}
            aria-hidden
          >
            {cover}
            <span className="absolute inset-0 m-auto size-3.5 rounded-full bg-card ring-2 ring-black/10" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{title}</p>
            {artist && <p className="truncate text-sm text-muted-foreground">{artist}</p>}
          </div>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause" : "Play"}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
              {[0, 1].map((i) => (
                <motion.path
                  key={i}
                  initial={false}
                  animate={{ d: playing ? PAUSE[i] : PLAY[i] }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                />
              ))}
            </svg>
          </button>
        </div>

        <div
          ref={wave}
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(total)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${fmt(time)} of ${fmt(total)}`}
          onKeyDown={onKey}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            fromPointer(e);
          }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && fromPointer(e)}
          className="mt-4 flex h-12 cursor-pointer touch-none items-center gap-[2px] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {Array.from({ length: bars }, (_, i) => {
            const on = (i + 0.5) / bars <= progress;
            return (
              <span
                key={i}
                className={cn("flex-1 rounded-full transition-colors duration-150", on ? "bg-primary" : "bg-foreground/15")}
                style={{ height: `${height(i)}%` }}
              />
            );
          })}
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-muted-foreground">
          <span>{fmt(time)}</span>
          <span>-{fmt(Math.max(0, total - time))}</span>
        </div>
      </div>
    </MotionConfig>
  );
}
