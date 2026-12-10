"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface OriginModalProps {
  open: boolean;
  onClose: () => void;
  /**
   * Viewport point the dialog grows out of and shrinks back into, usually the center of the
   * button that opened it: `const r = e.currentTarget.getBoundingClientRect()`.
   */
  origin?: { x: number; y: number } | null;
  title: string;
  description?: string;
  children?: ReactNode;
  /** Buttons along the bottom. */
  footer?: ReactNode;
  className?: string;
}

type Point = { x: number; y: number } | null | undefined;

// Resolved when the animation runs (not during render), so reading the window size is safe.
const grow = {
  hidden: (o: Point) =>
    o
      ? {
          opacity: 0,
          scale: 0.12,
          x: o.x - window.innerWidth / 2,
          y: o.y - window.innerHeight / 2,
        }
      : { opacity: 0, scale: 0.92, x: 0, y: 8 },
  shown: { opacity: 1, scale: 1, x: 0, y: 0 },
};

/**
 * A dialog that grows out of whatever opened it and shrinks back into it on close, so it's
 * clear where it came from. Uses the browser's own modal layer: focus stays inside, the page
 * behind is inert, Escape or a click outside closes it, and focus returns to the opener.
 */
export function OriginModal({
  open,
  onClose,
  origin,
  title,
  description,
  children,
  footer,
  className,
}: OriginModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const id = useId();

  useEffect(() => {
    const d = dialog.current;
    if (open && d && !d.open) {
      opener.current = document.activeElement as HTMLElement | null;
      d.showModal();
    }
  }, [open]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-t`}
      aria-describedby={description ? `${id}-d` : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // The browser can still force-close (e.g. Escape pressed twice); keep state in step.
      onClose={() => open && onClose()}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-card-foreground backdrop:bg-transparent"
    >
      <MotionConfig reducedMotion="user">
        <AnimatePresence
          custom={origin}
          onExitComplete={() => {
            dialog.current?.close();
            opener.current?.focus();
          }}
        >
          {open && (
            <motion.div
              key="scrim"
              className="absolute inset-0 bg-black/45 backdrop-blur-[3px]"
              onClick={onClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            />
          )}
          {open && (
            <div
              key="wrap"
              className="pointer-events-none absolute inset-0 grid place-items-center p-4"
            >
              <motion.section
                key="panel"
                custom={origin}
                variants={grow}
                initial="hidden"
                animate="shown"
                exit="hidden"
                transition={{ type: "spring", bounce: 0.16, duration: 0.5 }}
                className={cn(
                  "pointer-events-auto w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl",
                  className,
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <h2 id={`${id}-t`} className="font-display text-xl font-bold">
                    {title}
                  </h2>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="-mr-2 -mt-1 grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      aria-hidden
                    >
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </div>
                {description && (
                  <p
                    id={`${id}-d`}
                    className="mt-1.5 text-sm text-muted-foreground"
                  >
                    {description}
                  </p>
                )}
                {children && <div className="mt-4 text-sm">{children}</div>}
                {footer && (
                  <div className="mt-6 flex justify-end gap-2">{footer}</div>
                )}
              </motion.section>
            </div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </dialog>
  );
}
