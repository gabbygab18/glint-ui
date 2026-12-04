"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface LightboxPhoto {
  src: string;
  alt: string;
}

export interface PhotoLightboxProps {
  photos: LightboxPhoto[];
  /** Grid columns from the sm breakpoint up. */
  columns?: number;
  /** Show the alt text as a caption in the viewer. */
  captions?: boolean;
  className?: string;
}

const slide = {
  enter: (dir: number) => ({ x: dir * 80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir * -80, opacity: 0 }),
};

/**
 * A photo grid whose thumbnails grow into a full-screen viewer. Inside, use the arrows,
 * the arrow keys or a swipe to move between photos; Esc, the close button or the backdrop closes it.
 */
export function PhotoLightbox({ photos, columns = 3, captions = true, className }: PhotoLightboxProps) {
  const id = useId();
  const [index, setIndex] = useState<number | null>(null);
  // The photo the viewer opened on. Only that one keeps its shared layout with the grid,
  // so moving between photos slides instead of flying in from each thumbnail.
  const [opened, setOpened] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const n = photos.length;

  const open = (i: number) => {
    setOpened(i);
    setIndex(i);
  };
  const close = () => {
    if (index !== null) thumbs.current[index]?.focus();
    setIndex(null);
  };
  const go = (step: number) => {
    setDir(step);
    setOpened(null);
    setIndex((i) => (i === null ? i : (i + step + n) % n));
  };

  const isOpen = index !== null;
  useEffect(() => {
    if (!isOpen) return;
    closeBtn.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const onKey = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "Tab") {
      // Keep focus inside the viewer.
      const items = [...e.currentTarget.querySelectorAll<HTMLElement>("button")];
      const at = items.indexOf(document.activeElement as HTMLElement);
      const next = items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length];
      next?.focus();
    } else if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else return;
    e.preventDefault();
  };

  const photo = index !== null ? photos[index] : null;

  return (
    <MotionConfig reducedMotion="user">
      <ul className={cn("grid grid-cols-2 gap-2 sm:grid-cols-[repeat(var(--cols),minmax(0,1fr))]", className)} style={{ "--cols": columns } as React.CSSProperties}>
        {photos.map((p, i) => (
          <li key={p.src}>
            <button
              ref={(el) => {
                thumbs.current[i] = el;
              }}
              type="button"
              onClick={() => open(i)}
              aria-label={`Open ${p.alt}`}
              className="group block aspect-square w-full overflow-hidden rounded-xl bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              { }
              <motion.img
                layoutId={`${id}-${i}`}
                src={p.src}
                alt=""
                loading="lazy"
                draggable={false}
                className="size-full object-cover transition-[filter] duration-300 group-hover:brightness-110"
                style={{ borderRadius: 12 }}
              />
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {photo && index !== null && (
          <motion.div
            key="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`${photo.alt}, photo ${index + 1} of ${n}`}
            onKeyDown={onKey}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-4 sm:p-10"
          >
            <motion.div
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
              onClick={close}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            />

            <div className="pointer-events-none relative flex min-h-0 w-full flex-1 items-center justify-center">
              <AnimatePresence initial={false} custom={dir} mode="popLayout">
                { }
                <motion.img
                  key={index}
                  layoutId={index === opened ? `${id}-${index}` : undefined}
                  src={photo.src}
                  alt={photo.alt}
                  draggable={false}
                  custom={dir}
                  variants={slide}
                  initial={index === opened ? false : "enter"}
                  animate="center"
                  exit={index === opened ? { opacity: 0 } : "exit"}
                  transition={{ type: "spring", bounce: 0.15, duration: 0.45 }}
                  drag={n > 1 ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.5}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -70 || info.velocity.x < -400) go(1);
                    else if (info.offset.x > 70 || info.velocity.x > 400) go(-1);
                  }}
                  className="pointer-events-auto max-h-full max-w-full cursor-grab touch-pan-y select-none object-contain shadow-2xl active:cursor-grabbing"
                  style={{ borderRadius: 12 }}
                />
              </AnimatePresence>
            </div>

            <motion.div
              className="relative mt-4 flex items-center gap-3 text-sm text-white"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
            >
              {n > 1 && <NavButton label="Previous photo" onClick={() => go(-1)} flip />}
              <p className="min-w-24 text-center" aria-live="polite">
                {captions && <span className="font-medium">{photo.alt} · </span>}
                <span className="tabular-nums text-white/70">
                  {index + 1} / {n}
                </span>
              </p>
              {n > 1 && <NavButton label="Next photo" onClick={() => go(1)} />}
            </motion.div>

            <motion.button
              ref={closeBtn}
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

function NavButton({ label, onClick, flip }: { label: string; onClick: () => void; flip?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <svg viewBox="0 0 24 24" className={cn("size-5", flip && "rotate-180")} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M9 6l6 6-6 6" />
      </svg>
    </button>
  );
}
