"use client";

import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useState, type RefObject } from "react";
import { cn } from "@/lib/utils";

export interface TocItem {
  /** id of the heading or section element on the page. */
  id: string;
  label: string;
  /** Indent level, 0 for top-level. */
  depth?: number;
}

export interface ScrollTocProps {
  items: TocItem[];
  /** Scrolling element that holds the sections. The window when empty. */
  root?: RefObject<HTMLElement | null>;
  /** A section counts as current once its top passes this far below the top, in pixels. */
  offset?: number;
  /** Show the reading-progress line. */
  progress?: boolean;
  title?: string;
  className?: string;
}

/**
 * A table of contents that follows the reader: the current section gets a sliding marker,
 * a progress line fills as you read, and clicking an entry scrolls smoothly to it.
 */
export function ScrollToc({ items, root, offset = 96, progress = true, title = "On this page", className }: ScrollTocProps) {
  const group = useId();
  const [active, setActive] = useState(items[0]?.id ?? "");
  const [read, setRead] = useState(0);

  useEffect(() => {
    const el = root?.current;
    const target: HTMLElement | Window = el ?? window;
    let raf = 0;
    const update = () => {
      raf = 0;
      const top = el ? el.getBoundingClientRect().top : 0;
      const scrolled = el ? el.scrollTop : window.scrollY;
      const max = el ? el.scrollHeight - el.clientHeight : document.documentElement.scrollHeight - window.innerHeight;
      let current = items[0]?.id ?? "";
      for (const item of items) {
        const node = document.getElementById(item.id);
        if (node && node.getBoundingClientRect().top - top <= offset) current = item.id;
      }
      // At the very bottom the last section is current even if it is short.
      if (max > 0 && scrolled >= max - 2) current = items.at(-1)?.id ?? current;
      setActive(current);
      setRead(max > 0 ? Math.min(1, scrolled / max) : 0);
    };
    const schedule = () => (raf ||= requestAnimationFrame(update));
    schedule();
    target.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      target.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items, root, offset]);

  const jump = (id: string) => {
    const node = document.getElementById(id);
    if (!node) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = root?.current;
    if (el) el.scrollTo({ top: el.scrollTop + node.getBoundingClientRect().top - el.getBoundingClientRect().top - offset / 4, behavior: smooth ? "smooth" : "auto" });
    else window.scrollTo({ top: window.scrollY + node.getBoundingClientRect().top - offset / 4, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <nav aria-label={title} className={cn("text-sm", className)}>
        {title && <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>}
        <div className="relative pl-4">
          <span className="absolute inset-y-0 left-0 w-0.5 rounded-full bg-foreground/10" aria-hidden />
          {progress && (
            <span
              className="absolute inset-y-0 left-0 w-0.5 origin-top rounded-full bg-primary/40"
              style={{ transform: `scaleY(${read})` }}
              aria-hidden
            />
          )}
          <LayoutGroup id={group}>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const on = item.id === active;
                return (
                  <li key={item.id} className="relative">
                    {on && (
                      <motion.span
                        layoutId="toc-marker"
                        className="absolute -left-4 top-1 bottom-1 w-0.5 rounded-full bg-primary"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                        aria-hidden
                      />
                    )}
                    <a
                      href={`#${item.id}`}
                      aria-current={on ? "location" : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        jump(item.id);
                      }}
                      className={cn(
                        "block rounded-md py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        on ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
                      )}
                      style={{ paddingLeft: (item.depth ?? 0) * 12 }}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </LayoutGroup>
        </div>
      </nav>
    </MotionConfig>
  );
}
