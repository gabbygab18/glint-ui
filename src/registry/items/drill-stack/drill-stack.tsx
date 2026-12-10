"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DrillPage {
  title: string;
  /** Rows that open deeper pages (or run an action). */
  items?: { label: string; hint?: string; icon?: ReactNode; page?: DrillPage; onSelect?: () => void }[];
  /** Free content shown under the rows. */
  content?: ReactNode;
}

export interface DrillStackProps {
  root: DrillPage;
  /** Panel height in pixels. */
  height?: number;
  className?: string;
}

const slide = {
  // A pushed page comes in from the right over the old one; a popped page slides back out.
  enter: (d: number) => ({ x: d > 0 ? "100%" : "-28%", opacity: d > 0 ? 1 : 0.5, zIndex: d > 0 ? 2 : 0 }),
  center: { x: "0%", opacity: 1 },
  exit: (d: number) => ({ x: d > 0 ? "-28%" : "100%", opacity: d > 0 ? 0.5 : 1, zIndex: d > 0 ? 0 : 2 }),
};

// Header labels drift the same way as the pages.
const drift = {
  enter: (d: number) => ({ opacity: 0, x: d * 32 }),
  center: { opacity: 1, x: 0 },
  exit: (d: number) => ({ opacity: 0, x: d * -32 }),
};

/**
 * Push-and-pop navigation inside a panel, like a phone's settings: a row slides its page in
 * from the right over the current one, Back slides it away again, and the header title and
 * back label trade places as you go. Escape or Alt+Left goes back.
 */
export function DrillStack({ root, height = 380, className }: DrillStackProps) {
  const [stack, setStack] = useState<DrillPage[]>([root]);
  const [dir, setDir] = useState(1);
  const id = useId();
  const moved = useRef(false);
  const page = stack[stack.length - 1];
  const prev = stack[stack.length - 2];

  const push = (p: DrillPage) => {
    moved.current = true;
    setDir(1);
    setStack((s) => [...s, p]);
  };
  const pop = () => {
    if (stack.length < 2) return;
    moved.current = true;
    setDir(-1);
    setStack((s) => s.slice(0, -1));
  };

  // Move focus to the new page's title so keyboard and screen reader users land on it.
  useEffect(() => {
    if (moved.current) document.getElementById(`${id}-h${stack.length}`)?.focus({ preventScroll: true });
  }, [id, stack.length]);

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", bounce: 0, duration: 0.42 }}>
      <div
        className={cn("flex w-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-xl", className)}
        style={{ height }}
        onKeyDown={(e) => {
          if (e.key === "Escape" || (e.altKey && e.key === "ArrowLeft")) {
            if (stack.length > 1) e.preventDefault();
            pop();
          }
        }}
      >
        <div className="relative grid h-12 shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-border px-2">
          <AnimatePresence initial={false} mode="popLayout" custom={dir}>
            {prev && (
              <motion.button
                key={prev.title + stack.length}
                type="button"
                onClick={pop}
                className="flex max-w-full items-center gap-0.5 justify-self-start truncate rounded-lg px-1.5 py-1 text-sm font-medium text-primary hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                custom={dir}
                variants={drift}
                initial="enter"
                animate="center"
                exit="exit"
              >
                <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M15 18l-6-6 6-6" />
                </svg>
                <span className="truncate">{prev.title}</span>
              </motion.button>
            )}
          </AnimatePresence>
          <AnimatePresence initial={false} mode="popLayout" custom={dir}>
            <motion.h3
              key={page.title + stack.length}
              id={`${id}-h${stack.length}`}
              tabIndex={-1}
              className="col-start-2 truncate px-2 text-sm font-semibold focus:outline-none"
              custom={dir}
              variants={drift}
              initial="enter"
              animate="center"
              exit="exit"
            >
              {page.title}
            </motion.h3>
          </AnimatePresence>
        </div>

        <div className="relative min-h-0 flex-1 overflow-hidden">
          <AnimatePresence initial={false} custom={dir}>
            <motion.div
              key={stack.length + page.title}
              custom={dir}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              className="absolute inset-0 overflow-y-auto bg-card p-3 shadow-[-12px_0_24px_-12px_rgb(0_0_0/0.35)]"
            >
              {page.items && (
                <ul className="overflow-hidden rounded-2xl bg-muted/50">
                  {page.items.map((it, i) => (
                    <li key={it.label} className={cn(i > 0 && "border-t border-border/70")}>
                      <button
                        type="button"
                        onClick={() => (it.page ? push(it.page) : it.onSelect?.())}
                        className="flex w-full items-center gap-3 px-3.5 py-3 text-left text-sm transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                      >
                        {it.icon && <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary">{it.icon}</span>}
                        <span className="min-w-0 flex-1 truncate font-medium">{it.label}</span>
                        {it.hint && <span className="truncate text-muted-foreground">{it.hint}</span>}
                        {it.page && (
                          <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <path d="M9 18l6-6-6-6" />
                          </svg>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {page.content && <div className={cn(page.items && "mt-3")}>{page.content}</div>}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
