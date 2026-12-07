"use client";

import { AnimatePresence, MotionConfig, motion, useAnimate, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

export interface VoiceClip {
  /** Seconds recorded. */
  duration: number;
  /** The recording, when the microphone was available. */
  audio?: Blob;
}

export interface HoldTalkProps {
  onSend?: (clip: VoiceClip) => void;
  /** Use the real microphone. When it's off or refused, the level meter is simulated. */
  mic?: boolean;
  /** Shorter holds are ignored, in seconds. */
  minDuration?: number;
  /** Recording stops by itself after this many seconds. */
  maxDuration?: number;
  /** How far to slide left to cancel, in pixels. */
  cancelDistance?: number;
  className?: string;
}

const BARS = 28;
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * Push-to-talk: hold the button (or Space) to record, watch the live level, slide left to cancel,
 * let go to send. Uses the microphone when allowed; otherwise the meter is simulated.
 */
export function HoldTalk({ onSend, mic = true, minDuration = 0.5, maxDuration = 60, cancelDistance = 90, className }: HoldTalkProps) {
  const [phase, setPhase] = useState<"idle" | "hold" | "cancel">("idle");
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => new Array(BARS).fill(0));
  const [note, setNote] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const level = useMotionValue(0);
  const ring = useTransform(level, (v) => 1 + v * 0.7);
  const slide = useMotionValue(0);
  const hintFade = useTransform(slide, [-cancelDistance, 0], [0, 1]);
  const nudge = useTransform(slide, (v) => v * 0.25);
  const [root, shake] = useAnimate<HTMLDivElement>();

  const s = useRef({
    holding: false,
    t0: 0,
    raf: 0,
    lastBar: 0,
    startX: 0,
    stream: null as MediaStream | null,
    ctx: null as AudioContext | null,
    analyser: null as AnalyserNode | null,
    recorder: null as MediaRecorder | null,
    chunks: [] as Blob[],
  });

  const release = () => {
    const r = s.current;
    cancelAnimationFrame(r.raf);
    r.stream?.getTracks().forEach((t) => t.stop());
    r.ctx?.close().catch(() => {});
    Object.assign(r, { stream: null, ctx: null, analyser: null, recorder: null });
  };
  // Stop the microphone if the component goes away mid-recording.
  useEffect(() => release, []);

  // `at`: the event's timestamp, on the same clock as performance.now().
  const begin = (at: number) => {
    const r = s.current;
    if (r.holding) return;
    r.holding = true;
    r.t0 = at;
    r.chunks = [];
    setPhase("hold");
    setElapsed(0);
    setNote(null);
    setLevels(new Array(BARS).fill(0));
    slide.set(0);

    if (mic && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          if (!r.holding) return stream.getTracks().forEach((t) => t.stop());
          r.stream = stream;
          r.ctx = new AudioContext();
          r.analyser = r.ctx.createAnalyser();
          r.analyser.fftSize = 512;
          r.ctx.createMediaStreamSource(stream).connect(r.analyser);
          if (typeof MediaRecorder !== "undefined") {
            r.recorder = new MediaRecorder(stream);
            r.recorder.ondataavailable = (e) => e.data.size && r.chunks.push(e.data);
            r.recorder.start();
          }
          setLive(true);
        })
        .catch(() => setLive(false));
    }

    const buf = new Uint8Array(512);
    const tick = (now: number) => {
      const t = (now - r.t0) / 1000;
      let v: number;
      if (r.analyser) {
        r.analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (const b of buf) sum += ((b - 128) / 128) ** 2;
        v = Math.min(1, Math.sqrt(sum / buf.length) * 4);
      } else v = 0.25 + 0.4 * Math.abs(Math.sin(t * 7) * Math.sin(t * 2.3)) + Math.random() * 0.15;
      level.set(v);
      if (now - r.lastBar > 70) {
        r.lastBar = now;
        setLevels((l) => [...l.slice(1), v]);
        setElapsed(t);
      }
      if (t >= maxDuration) return end(false);
      r.raf = requestAnimationFrame(tick);
    };
    r.raf = requestAnimationFrame(tick);
  };

  const end = (cancel: boolean) => {
    const r = s.current;
    if (!r.holding) return;
    r.holding = false;
    const duration = (performance.now() - r.t0) / 1000;
    setPhase("idle");
    level.set(0);
    slide.set(0);
    const tooShort = duration < minDuration;
    if (cancel) setNote("Cancelled");
    else if (tooShort) {
      setNote("Hold a little longer");
      if (root.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) shake(root.current, { x: [0, -6, 6, -3, 0] }, { duration: 0.3 });
    }
    const send = !cancel && !tooShort;
    const rec = r.recorder;
    if (rec && rec.state !== "inactive") {
      rec.onstop = () => {
        if (send) onSend?.({ duration, audio: new Blob(r.chunks, { type: rec.mimeType }) });
        release();
      };
      rec.stop();
    } else {
      if (send) onSend?.({ duration });
      release();
    }
  };

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    s.current.startX = e.clientX;
    begin(e.timeStamp);
  };
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!s.current.holding) return;
    const dx = Math.min(0, e.clientX - s.current.startX);
    slide.set(dx);
    setPhase(dx < -cancelDistance ? "cancel" : "hold");
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      begin(e.timeStamp);
    } else if (e.key === "Escape") end(true);
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") end(false);
  };

  const holding = phase !== "idle";

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root} className={cn("flex w-full items-center gap-3 rounded-full border border-border bg-card p-1.5 pl-4 text-card-foreground shadow-lg", className)}>
        <div className="relative h-10 min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            {holding ? (
              <motion.div key="rec" className="flex h-full items-center gap-3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                <span className={cn("size-2.5 shrink-0 rounded-full", phase === "cancel" ? "bg-muted-foreground" : "animate-pulse bg-red-500")} aria-hidden />
                <span className="w-9 shrink-0 text-sm tabular-nums">{fmt(elapsed)}</span>
                {phase === "cancel" ? (
                  <span className="text-sm font-medium text-red-500">Release to cancel</span>
                ) : (
                  <>
                    <span className="flex h-6 min-w-0 flex-1 items-center gap-[2px]" aria-hidden>
                      {levels.map((v, i) => (
                        <span key={i} className="flex-1 rounded-full bg-primary" style={{ height: `${Math.max(12, Math.round(v * 100))}%` }} />
                      ))}
                    </span>
                    <motion.span className="hidden shrink-0 text-xs text-muted-foreground sm:inline" style={{ opacity: hintFade }}>
                      ‹ slide to cancel
                    </motion.span>
                  </>
                )}
              </motion.div>
            ) : (
              <motion.p key="idle" className="flex h-full items-center text-sm text-muted-foreground" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
                {note ?? "Hold to record a voice note"}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        {holding && !live && mic && <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">sim</span>}
        <button
          type="button"
          aria-label="Hold to talk"
          aria-pressed={holding}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={() => end(phase === "cancel")}
          onPointerCancel={() => end(true)}
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          onContextMenu={(e) => e.preventDefault()}
          className="relative grid size-12 shrink-0 touch-none select-none place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <motion.span className="absolute inset-0 rounded-full bg-primary/30" style={{ scale: ring }} aria-hidden />
          <motion.span
            className={cn("relative grid size-12 place-items-center rounded-full", phase === "cancel" ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground")}
            animate={{ scale: holding ? 1.12 : 1 }}
            style={{ x: nudge }}
            transition={{ type: "spring", bounce: 0.4, duration: 0.35 }}
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
            </svg>
          </motion.span>
        </button>
        <span className="sr-only" aria-live="polite">
          {holding ? "Recording" : (note ?? "")}
        </span>
      </div>
    </MotionConfig>
  );
}
