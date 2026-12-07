"use client";

import { AnimatePresence, MotionConfig, motion, useAnimate } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface InlineEditProps {
  defaultValue: string;
  /** Save the new text. Return a promise to show a spinner; throw to keep editing. */
  onSave?: (value: string) => void | Promise<void>;
  /** Return an error message to block saving, or null when the text is fine. */
  validate?: (value: string) => string | null;
  /** Name of the field, for screen readers ("Edit name"). */
  label: string;
  placeholder?: string;
  /** Classes for the text itself; the input copies them so nothing jumps. */
  textClassName?: string;
  className?: string;
}

/**
 * Text you can click to edit in place. The input takes the exact size and font of the text,
 * Enter or clicking away saves (with a short highlight and tick), Esc cancels, and invalid
 * input shakes with the reason underneath.
 */
export function InlineEdit({ defaultValue, onSave, validate, label, placeholder = "Empty", textClassName, className }: InlineEditProps) {
  const [value, setValue] = useState(defaultValue);
  const [draft, setDraft] = useState(defaultValue);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);
  const [field, shake] = useAnimate<HTMLInputElement>();
  const button = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  // True while an edit is open and not yet saved or cancelled, so a blur that fires as the
  // input unmounts (after Enter or Esc) can't save a second time.
  const live = useRef(false);
  const errId = useId();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Hand focus back to the text after editing ends from the keyboard.
  useEffect(() => {
    if (!editing && refocus.current) {
      refocus.current = false;
      button.current?.focus();
    }
  }, [editing]);

  const open = () => {
    live.current = true;
    setDraft(value);
    setError(null);
    setEditing(true);
  };

  const cancel = (fromKey: boolean) => {
    live.current = false;
    refocus.current = fromKey;
    setError(null);
    setEditing(false);
  };

  const commit = async (fromKey: boolean) => {
    if (!live.current) return;
    const next = draft.trim();
    if (next === value) return cancel(fromKey);
    const problem = validate?.(next) ?? null;
    if (problem) {
      setError(problem);
      if (field.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) shake(field.current, { x: [0, -6, 6, -4, 4, 0] }, { duration: 0.35 });
      return;
    }
    live.current = false;
    setStatus("saving");
    try {
      await onSave?.(next);
    } catch {
      live.current = true;
      setStatus("idle");
      setError("Couldn't save. Try again.");
      return;
    }
    setValue(next);
    refocus.current = fromKey;
    setEditing(false);
    setStatus("saved");
    timer.current = window.setTimeout(() => setStatus("idle"), 1400);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("relative inline-block max-w-full", className)}>
        {editing ? (
          <>
            <input
              ref={field}
              autoFocus
              value={draft}
              disabled={status === "saving"}
              aria-label={label}
              aria-invalid={!!error}
              aria-describedby={error ? errId : undefined}
              placeholder={placeholder}
              onChange={(e) => {
                setDraft(e.target.value);
                setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") commit(true);
                else if (e.key === "Escape") cancel(true);
              }}
              onBlur={() => !error && commit(false)}
              onFocus={(e) => e.currentTarget.select()}
              size={Math.max(4, draft.length + 1)}
              className={cn(
                "-mx-1.5 -my-0.5 min-w-0 rounded-lg bg-transparent px-1.5 py-0.5 outline-none ring-2 transition-shadow",
                error ? "ring-destructive" : "ring-primary",
                textClassName,
              )}
            />
            <AnimatePresence>
              {error && (
                <motion.p
                  id={errId}
                  role="alert"
                  className="absolute left-0 top-full mt-1.5 whitespace-nowrap text-xs text-destructive"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
            {status === "saving" && <span className="absolute -right-6 top-1/2 size-3.5 -translate-y-1/2 animate-spin rounded-full border-2 border-muted-foreground border-r-transparent" aria-label="Saving" />}
          </>
        ) : (
          <button
            ref={button}
            type="button"
            onClick={open}
            aria-label={`${label}: ${value || placeholder}, click to edit`}
            className={cn(
              "group relative -mx-1.5 -my-0.5 inline-block max-w-[calc(100%+0.75rem)] truncate rounded-lg px-1.5 py-0.5 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              !value && "text-muted-foreground",
              textClassName,
            )}
          >
            {status === "saved" && <motion.span className="absolute inset-0 rounded-lg bg-primary/25" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1.2 }} aria-hidden />}
            <span className="relative">{value || placeholder}</span>
            <svg
              viewBox="0 0 24 24"
              className="relative ml-1.5 inline size-[0.7em] align-baseline text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />
            </svg>
          </button>
        )}
        <AnimatePresence>
          {status === "saved" && (
            <motion.svg
              viewBox="0 0 24 24"
              className="absolute -right-6 top-1/2 size-4 -translate-y-1/2 text-primary"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              aria-hidden
            >
              <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3 }} />
            </motion.svg>
          )}
        </AnimatePresence>
        <span className="sr-only" aria-live="polite">
          {status === "saved" ? `${label} saved` : ""}
        </span>
      </div>
    </MotionConfig>
  );
}
