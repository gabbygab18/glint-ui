"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ReadMoreProps {
  children: ReactNode;
  /** Lines shown while collapsed. */
  lines?: number;
  moreLabel?: string;
  lessLabel?: string;
  className?: string;
}

const LEADING = 1.625;

/**
 * Long text clipped to a few lines with a soft fade. "Read more" eases the block open to its
 * full height while the fade melts away; "Show less" folds it back and scrolls you to the top
 * of the block if it went off screen. The button only appears when the text is long enough.
 */
export function ReadMore({ children, lines = 3, moreLabel = "Read more", lessLabel = "Show less", className }: ReadMoreProps) {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<{ full: number; short: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    const el = body.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 16 * LEADING;
      setSize({ full: el.scrollHeight, short: Math.round(lh * lines) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [lines]);

  const clips = !size || size.full > size.short + 2;
  const shut = clips && !open;

  const toggle = () => {
    setOpen((o) => !o);
    if (open) {
      const top = box.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) box.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div ref={box} className={cn("w-full", className)}>
        <motion.div
          id={`${id}-body`}
          className="overflow-hidden"
          // Before measuring, clip with CSS so the server render already looks right.
          // The fade is a mask, so it works on any background.
          style={{
            maskImage: "linear-gradient(to top, transparent, #000 var(--fade))",
            ...(size ? null : { maxHeight: `${lines * LEADING}em`, "--fade": "2.6em" }),
          }}
          initial={false}
          animate={{ "--fade": shut ? "2.6em" : "0em", ...(size && { height: shut ? size.short : size.full }) }}
          transition={{ type: "spring", bounce: 0, duration: 0.5 }}
        >
          <div ref={body} className="leading-relaxed">
            {children}
          </div>
        </motion.div>
        {clips && (
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls={`${id}-body`}
            className="mt-2 inline-flex items-center gap-1 rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="relative inline-grid overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={open ? "less" : "more"} initial={{ y: open ? 12 : -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: open ? -12 : 12, opacity: 0 }} transition={{ duration: 0.2 }}>
                  {open ? lessLabel : moreLabel}
                </motion.span>
              </AnimatePresence>
            </span>
            <motion.svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden animate={{ rotate: open ? 180 : 0 }}>
              <path d="M8 10l4 4 4-4" />
            </motion.svg>
          </button>
        )}
      </div>
    </MotionConfig>
  );
}
