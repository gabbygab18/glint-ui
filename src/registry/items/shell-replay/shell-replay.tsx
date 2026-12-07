"use client";

import { AnimatePresence, MotionConfig, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type ShellLine = { type: "cmd"; text: string } | { type: "out"; text: string; tone?: "muted" | "success" | "error" };

export interface ShellReplayProps {
  lines: ShellLine[];
  title?: string;
  prompt?: string;
  /** Typing speed for commands, in characters per second. */
  speed?: number;
  /** Start over a moment after finishing. */
  loop?: boolean;
  onDone?: () => void;
  className?: string;
}

const TONES = { muted: "text-white/45", success: "text-[#b5f25a]", error: "text-[#ff7a7a]" } as const;

/**
 * A terminal window that plays a session once it scrolls into view: commands type out with a
 * caret, output lines print after them. Copy grabs just the commands; Replay starts over.
 */
export function ShellReplay({ lines, title = "Terminal", prompt = "$", speed = 32, loop = false, onDone, className }: ShellReplayProps) {
  const box = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.4 });
  const [pos, setPos] = useState({ line: 0, chars: 0 });
  const [copied, setCopied] = useState(false);
  const finished = pos.line >= lines.length;

  // One timer per step: type a character, or move to the next line.
  useEffect(() => {
    if (!seen) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t: number;
    if (still && !finished) t = window.setTimeout(() => setPos({ line: lines.length, chars: 0 }), 0);
    else if (finished) {
      t = window.setTimeout(() => {
        onDone?.();
        if (loop) setPos({ line: 0, chars: 0 });
      }, loop ? 2400 : 0);
    } else {
      const cur = lines[pos.line];
      const typing = cur.type === "cmd" && pos.chars < cur.text.length;
      const wait = typing ? (1000 / speed) * (0.6 + Math.random() * 0.8) : cur.type === "cmd" ? 420 : 140;
      t = window.setTimeout(() => setPos(typing ? { line: pos.line, chars: pos.chars + 1 } : { line: pos.line + 1, chars: 0 }), wait);
    }
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, pos, lines, speed, loop]);

  // Keep the newest line in view.
  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight;
  }, [pos]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(lines.flatMap((l) => (l.type === "cmd" ? [l.text] : [])).join("\n"));
    } catch {
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const caret = <span className="ml-px inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] animate-pulse bg-[#b5f25a] motion-reduce:animate-none" aria-hidden />;

  return (
    <MotionConfig reducedMotion="user">
      <div ref={box} className={cn("w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f0b] text-white shadow-2xl", className)}>
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden>
            <span className="size-3 rounded-full bg-[#ff5f57]" />
            <span className="size-3 rounded-full bg-[#febc2e]" />
            <span className="size-3 rounded-full bg-[#28c840]" />
          </span>
          <p className="mx-auto text-xs text-white/50">{title}</p>
          <button type="button" onClick={copy} className="rounded-md px-2 py-0.5 text-xs text-white/60 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50">
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={() => setPos({ line: 0, chars: 0 })}
            className="rounded-md px-2 py-0.5 text-xs text-white/60 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            Replay
          </button>
        </div>

        <div ref={body} className="h-64 overflow-y-auto px-4 py-3 font-mono text-[13px] leading-6" aria-live="off">
          {lines.slice(0, Math.min(pos.line + 1, lines.length)).map((l, i) => {
            const current = i === pos.line;
            if (l.type === "cmd")
              return (
                <p key={i} className="whitespace-pre-wrap break-all">
                  <span className="mr-2 select-none text-[#b5f25a]">{prompt}</span>
                  {current ? l.text.slice(0, pos.chars) : l.text}
                  {current && caret}
                </p>
              );
            if (current) return null;
            return (
              <motion.p key={i} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }} className={cn("whitespace-pre-wrap", l.tone ? TONES[l.tone] : "text-white/80")}>
                {l.text}
              </motion.p>
            );
          })}
          <AnimatePresence>
            {finished && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <span className="mr-2 text-[#b5f25a]">{prompt}</span>
                {caret}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        {/* The full session for screen readers, without the typing. */}
        <pre className="sr-only">{lines.map((l) => (l.type === "cmd" ? `${prompt} ${l.text}` : l.text)).join("\n")}</pre>
      </div>
    </MotionConfig>
  );
}
