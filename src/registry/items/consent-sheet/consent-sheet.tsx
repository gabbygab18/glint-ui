"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";

export interface ConsentCategory {
  id: string;
  label: string;
  description: string;
  /** Always on and can't be turned off (e.g. strictly necessary cookies). */
  required?: boolean;
}

export type ConsentChoice = Record<string, boolean>;

export interface ConsentSheetProps {
  categories?: ConsentCategory[];
  title?: string;
  message?: string;
  /** Called with every category's on/off state when the visitor decides. */
  onDecide?: (choice: ConsentChoice) => void;
  /** Remember the choice in localStorage under this key and don't show again. Off when empty. */
  storageKey?: string;
  /** "fixed" pins it to the viewport bottom; "absolute" keeps it inside a positioned parent. */
  position?: "fixed" | "absolute";
  className?: string;
}

const DEFAULT_CATEGORIES: ConsentCategory[] = [
  { id: "necessary", label: "Necessary", description: "Sign-in, security and saving these settings.", required: true },
  { id: "analytics", label: "Analytics", description: "Anonymous stats that show which pages people use." },
  { id: "marketing", label: "Marketing", description: "Personalised ads and offers on other sites." },
];

/**
 * A privacy consent sheet that slides up from the bottom: accept, reject, or open the
 * category toggles. Required categories stay on. The choice can be remembered per browser.
 */
export function ConsentSheet({
  categories = DEFAULT_CATEGORIES,
  title = "We value your privacy",
  message = "We use cookies to run this site and, with your permission, to understand how it is used.",
  onDecide,
  storageKey = "",
  position = "fixed",
  className,
}: ConsentSheetProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [choice, setChoice] = useState<ConsentChoice>(() => Object.fromEntries(categories.map((c) => [c.id, !!c.required])));

  // Slide in shortly after the page loads, unless a choice is already stored.
  // Showing it from the browser only also keeps server and client HTML the same.
  useEffect(() => {
    let seen = false;
    try {
      seen = !!storageKey && !!localStorage.getItem(storageKey);
    } catch {}
    if (seen) return;
    const t = window.setTimeout(() => setOpen(true), 400);
    return () => window.clearTimeout(t);
  }, [storageKey]);

  const decide = (next: ConsentChoice) => {
    setOpen(false);
    try {
      if (storageKey) localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
    onDecide?.(next);
  };
  const all = (on: boolean) => Object.fromEntries(categories.map((c) => [c.id, c.required ? true : on]));

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-labelledby={`${id}-title`}
            aria-describedby={`${id}-msg`}
            className={cn("inset-x-0 bottom-0 z-50 p-3 sm:p-4", position === "fixed" ? "fixed" : "absolute", className)}
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            exit={{ y: "110%", transition: { duration: 0.25, ease: "easeIn" } }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.55 }}
          >
            <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-2xl">
              <p id={`${id}-title`} className="font-display text-base font-semibold">
                {title}
              </p>
              <p id={`${id}-msg`} className="mt-1 text-sm text-muted-foreground">
                {message}
              </p>

              <AnimatePresence initial={false}>
                {custom && (
                  <motion.ul
                    className="overflow-hidden"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {categories.map((c) => {
                      const on = choice[c.id];
                      return (
                        <li key={c.id} className="mt-3 flex items-start justify-between gap-4 rounded-xl bg-muted/60 p-3 first:mt-4">
                          <div>
                            <p className="text-sm font-medium">
                              {c.label}
                              {c.required && <span className="ml-2 text-[11px] font-normal text-muted-foreground">Always on</span>}
                            </p>
                            <p className="text-xs text-muted-foreground">{c.description}</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={on}
                            aria-label={c.label}
                            disabled={c.required}
                            onClick={() => setChoice((s) => ({ ...s, [c.id]: !s[c.id] }))}
                            className={cn(
                              "relative mt-0.5 h-6 w-10 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                              on ? "bg-primary" : "bg-foreground/15",
                            )}
                          >
                            <motion.span
                              className="absolute top-0.5 size-5 rounded-full bg-white shadow"
                              initial={false}
                              animate={{ left: on ? 18 : 2 }}
                              transition={{ type: "spring", bounce: 0.35, duration: 0.3 }}
                            />
                          </button>
                        </li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>

              <div className="mt-4 flex flex-wrap justify-end gap-2">
                {custom ? (
                  <button
                    type="button"
                    onClick={() => decide(choice)}
                    className="h-9 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Save choices
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setCustom(true)}
                      className="mr-auto h-9 rounded-full px-3 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Customize
                    </button>
                    <button
                      type="button"
                      onClick={() => decide(all(false))}
                      className="h-9 rounded-full border border-border px-4 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => decide(all(true))}
                      className="h-9 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Accept all
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
