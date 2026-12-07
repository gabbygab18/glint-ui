"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface AskQuestion {
  id: string;
  title: string;
  options: string[];
  /** Allow picking more than one. */
  multi?: boolean;
  /** Add an "Other" choice with a text field. */
  other?: boolean;
}

/** Picked options per question id; skipped questions are missing. */
export type AskAnswers = Record<string, string[]>;

export interface AskStepsProps {
  questions: AskQuestion[];
  onDone?: (answers: AskAnswers) => void;
  /** Let people skip a question. */
  skippable?: boolean;
  className?: string;
}

const OTHER = "__other__";

/**
 * A short question flow, one question at a time: pick one or several options, write your own
 * under "Other", or skip. Questions slide in the direction you move; number keys pick options.
 */
export function AskSteps({ questions, onDone, skippable = true, className }: AskStepsProps) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [picks, setPicks] = useState<Record<string, string[]>>({});
  const [others, setOthers] = useState<Record<string, string>>({});
  const done = step >= questions.length;
  const q = questions[Math.min(step, questions.length - 1)];
  const picked = picks[q.id] ?? [];
  const otherText = others[q.id] ?? "";
  const options = q.other ? [...q.options, OTHER] : q.options;

  // `cleared`: a question being skipped right now (its picks are still in state this render).
  const answers = (cleared?: string): AskAnswers =>
    Object.fromEntries(
      questions
        .filter((x) => x.id !== cleared)
        .map((x) => [x.id, (picks[x.id] ?? []).map((p) => (p === OTHER ? (others[x.id] ?? "").trim() : p)).filter(Boolean)] as const)
        .filter(([, v]) => v.length),
    );

  const toggle = (opt: string) =>
    setPicks((s) => {
      const cur = s[q.id] ?? [];
      const next = q.multi ? (cur.includes(opt) ? cur.filter((x) => x !== opt) : [...cur, opt]) : [opt];
      return { ...s, [q.id]: next };
    });

  const move = (by: number, cleared?: string) => {
    setDir(by);
    const next = step + by;
    setStep(next);
    if (next >= questions.length) onDone?.(answers(cleared));
  };

  const ready = picked.length > 0 && !(picked.includes(OTHER) && !otherText.trim());

  const onKey = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    const n = Number(e.key);
    if (n >= 1 && n <= options.length) {
      toggle(options[n - 1]);
      e.preventDefault();
    } else if (e.key === "Enter" && ready && (e.target as HTMLElement).tagName !== "BUTTON") move(1);
  };

  const slide = {
    enter: (d: number) => ({ x: d * 40, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d * -40, opacity: 0 }),
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-xl", className)} onKeyDown={onKey}>
        <div className="mb-4 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/10">
            <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${(Math.min(step, questions.length) / questions.length) * 100}%` }} transition={{ type: "spring", bounce: 0, duration: 0.5 }} />
          </div>
          <span className="text-xs tabular-nums text-muted-foreground">
            {Math.min(step + 1, questions.length)}/{questions.length}
          </span>
        </div>

        <AnimatePresence mode="wait" custom={dir} initial={false}>
          {done ? (
            <motion.div key="done" custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
              <p className="font-semibold">Thanks! Here&apos;s what you told us</p>
              <dl className="mt-3 space-y-2 text-sm">
                {questions.map((x) => (
                  <div key={x.id}>
                    <dt className="text-muted-foreground">{x.title}</dt>
                    <dd className="font-medium">{answers()[x.id]?.join(", ") || <span className="text-muted-foreground">Skipped</span>}</dd>
                  </div>
                ))}
              </dl>
              <button
                type="button"
                onClick={() => {
                  setPicks({});
                  setOthers({});
                  setDir(-1);
                  setStep(0);
                }}
                className="mt-4 h-9 rounded-full border border-border px-4 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Start over
              </button>
            </motion.div>
          ) : (
            <motion.div key={q.id} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
              <p id={`ask-${q.id}`} className="font-semibold">
                {q.title}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{q.multi ? "Pick all that apply" : "Pick one"}</p>
              <div role={q.multi ? "group" : "radiogroup"} aria-labelledby={`ask-${q.id}`} className="mt-3 space-y-1.5">
                {options.map((opt, i) => {
                  const on = picked.includes(opt);
                  return (
                    <div key={opt}>
                      <button
                        type="button"
                        role={q.multi ? "checkbox" : "radio"}
                        aria-checked={on}
                        onClick={() => toggle(opt)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          on ? "border-primary bg-primary/10" : "border-border hover:bg-muted",
                        )}
                      >
                        <span className="grid size-5 shrink-0 place-items-center rounded-md border border-border text-[10px] text-muted-foreground" aria-hidden>
                          {on ? (
                            <svg viewBox="0 0 24 24" className="size-3.5 text-primary" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
                              <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25 }} />
                            </svg>
                          ) : (
                            i + 1
                          )}
                        </span>
                        {opt === OTHER ? "Other" : opt}
                      </button>
                      <AnimatePresence initial={false}>
                        {opt === OTHER && on && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                            <input
                              autoFocus
                              value={otherText}
                              onChange={(e) => setOthers((s) => ({ ...s, [q.id]: e.target.value }))}
                              onKeyDown={(e) => e.key === "Enter" && ready && move(1)}
                              placeholder="Tell us…"
                              aria-label="Other answer"
                              className="mt-1.5 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 flex items-center gap-2">
                {step > 0 && (
                  <button type="button" onClick={() => move(-1)} className="h-9 rounded-full border border-border px-4 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    Back
                  </button>
                )}
                {skippable && (
                  <button
                    type="button"
                    onClick={() => {
                      setPicks((s) => ({ ...s, [q.id]: [] }));
                      move(1, q.id);
                    }}
                    className="ml-auto h-9 rounded-full px-3 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Skip
                  </button>
                )}
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => move(1)}
                  className={cn(
                    "h-9 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40",
                    !skippable && "ml-auto",
                  )}
                >
                  {step === questions.length - 1 ? "Finish" : "Next"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
