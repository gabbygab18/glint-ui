"use client";

import { MotionConfig, motion, useAnimate } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface PasscodePadProps {
  /** Number of digits. */
  length?: number;
  /** Check the code. Return true (or a promise of true) when it is right. */
  onComplete?: (code: string) => boolean | Promise<boolean>;
  /** Heading above the dots. */
  title?: string;
  /** Listen to the physical keyboard (digits and Backspace) while mounted. */
  keyboard?: boolean;
  className?: string;
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

/**
 * A lock-screen keypad: each digit pops a dot full, a wrong code shakes the row and clears it,
 * the right one turns the dots green. Works with taps or the keyboard.
 */
export function PasscodePad({ length = 4, onComplete, title = "Enter passcode", keyboard = true, className }: PasscodePadProps) {
  const [code, setCode] = useState("");
  const [state, setState] = useState<"typing" | "checking" | "wrong" | "right">("typing");
  const [dots, shake] = useAnimate<HTMLDivElement>();
  const check = useRef(onComplete);
  useEffect(() => {
    check.current = onComplete;
  }, [onComplete]);

  const press = async (key: string) => {
    if (state === "checking" || state === "right") return;
    if (key === "del") {
      setState("typing");
      setCode((c) => c.slice(0, -1));
      return;
    }
    const next = (state === "wrong" ? "" : code) + key;
    if (next.length > length) return;
    setState("typing");
    setCode(next);
    if (next.length < length) return;

    setState("checking");
    const ok = await Promise.resolve(check.current?.(next) ?? true);
    if (ok) {
      setState("right");
      return;
    }
    setState("wrong");
    if (dots.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      await shake(dots.current, { x: [0, -14, 12, -8, 5, 0] }, { duration: 0.42 });
    setCode("");
  };

  // Digits and Backspace from the physical keyboard.
  const pressRef = useRef(press);
  useEffect(() => {
    pressRef.current = press;
  });
  useEffect(() => {
    if (!keyboard) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^\d$/.test(e.key)) pressRef.current(e.key);
      else if (e.key === "Backspace") pressRef.current("del");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keyboard]);

  const tone = state === "right" ? "bg-emerald-500 border-emerald-500" : state === "wrong" ? "bg-destructive border-destructive" : "bg-foreground border-foreground";

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("flex w-64 flex-col items-center", className)}>
        <p className="text-sm font-medium text-foreground">{title}</p>
        <div ref={dots} className="mt-4 flex gap-3" role="status" aria-live="polite" aria-label={`${code.length} of ${length} digits entered`}>
          {Array.from({ length }, (_, i) => {
            const filled = i < code.length || state === "right";
            return (
              <motion.span
                key={i}
                className={cn("size-3.5 rounded-full border-2 transition-colors duration-200", filled ? tone : "border-muted-foreground/50 bg-transparent")}
                animate={filled ? { scale: [1, 1.35, 1] } : { scale: 1 }}
                transition={{ duration: 0.25, delay: state === "right" ? i * 0.05 : 0 }}
              />
            );
          })}
        </div>
        <p className="mt-2 h-4 text-xs text-muted-foreground" aria-live="polite">
          {state === "wrong" ? "Wrong code, try again" : state === "right" ? "Unlocked" : state === "checking" ? "Checking…" : ""}
        </p>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {KEYS.map((k) =>
            k === "" ? (
              <span key="blank" />
            ) : (
              <motion.button
                key={k}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => press(k)}
                aria-label={k === "del" ? "Delete last digit" : k}
                className="grid size-16 place-items-center rounded-full bg-muted text-xl font-medium text-foreground transition-colors hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {k === "del" ? (
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7Z" />
                    <path d="m12 9 6 6m0-6-6 6" />
                  </svg>
                ) : (
                  k
                )}
              </motion.button>
            ),
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
