"use client";

import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface ChatMessage {
  from: "me" | "them";
  text: string;
}

export interface ChatThreadProps {
  messages: ChatMessage[];
  /** How fast the other side "types", in characters per second. */
  typingSpeed?: number;
  /** Pause before each of your own messages, in seconds. */
  replyDelay?: number;
  /** Called after the last message appears. */
  onDone?: () => void;
  className?: string;
}

function TypingDots() {
  return (
    <span className="flex gap-1 px-1 py-1.5" aria-label="Typing">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-1.5 rounded-full bg-current opacity-50"
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
        />
      ))}
    </span>
  );
}

/**
 * A conversation that plays itself: the other person's "typing…" dots show for a time that fits
 * the message length, then the bubble pops in from its corner. Starts when scrolled into view;
 * under reduced motion every message shows at once.
 */
export function ChatThread({ messages, typingSpeed = 28, replyDelay = 0.6, onDone, className }: ChatThreadProps) {
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const [started, setStarted] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  // Reduced motion: once in view, every message is simply there.
  const count = reduce && started ? messages.length : shown;
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  // Start when the thread scrolls into view.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setStarted(true), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    if (reduce) {
      done.current?.();
      return;
    }
    if (shown >= messages.length) {
      done.current?.();
      return;
    }
    const next = messages[shown];
    let t: number;
    if (next.from === "them") {
      // Dots for roughly as long as it would take to type the message (clamped).
      const typeFor = Math.min(2600, Math.max(700, (next.text.length / typingSpeed) * 1000));
      t = window.setTimeout(() => setTyping(true), 350);
      const t2 = window.setTimeout(() => {
        setTyping(false);
        setShown((n) => n + 1);
      }, 350 + typeFor);
      return () => {
        window.clearTimeout(t);
        window.clearTimeout(t2);
      };
    }
    t = window.setTimeout(() => setShown((n) => n + 1), replyDelay * 1000);
    return () => window.clearTimeout(t);
  }, [started, shown, messages, typingSpeed, replyDelay, reduce]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [count, typing]);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={box} className={cn("flex h-96 w-80 flex-col gap-2 overflow-y-auto rounded-3xl border border-border bg-card p-4", className)} role="log" aria-live="polite">
        <AnimatePresence initial={false}>
          {messages.slice(0, count).map((m, i) => {
            const mine = m.from === "me";
            return (
              <motion.div
                key={i}
                className={cn(
                  "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-snug",
                  mine ? "self-end rounded-br-md bg-primary text-primary-foreground" : "self-start rounded-bl-md bg-muted text-foreground",
                )}
                style={{ transformOrigin: mine ? "100% 100%" : "0% 100%" }}
                initial={{ opacity: 0, scale: 0.6, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: "spring", bounce: 0.35, duration: 0.45 }}
              >
                {m.text}
              </motion.div>
            );
          })}
          {typing && (
            <motion.div
              key="typing"
              className="self-start rounded-2xl rounded-bl-md bg-muted px-3 text-muted-foreground"
              style={{ transformOrigin: "0% 100%" }}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}
            >
              <TypingDots />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
