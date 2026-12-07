"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface AvailCardProps {
  name: string;
  role?: string;
  /** Photo URL. Initials are shown when empty. */
  avatar?: string;
  /** IANA time zone for the live clock, e.g. "Asia/Manila". */
  timeZone?: string;
  /** Short place name shown with the clock. */
  place?: string;
  available?: boolean;
  email: string;
  /** Where the main button goes (a booking page, say). */
  href?: string;
  cta?: string;
  className?: string;
}

const initials = (n: string) =>
  n
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/**
 * A "hire me" card: a pulsing availability dot, your local time ticking live, and an email
 * button that copies the address and confirms with a check.
 */
export function AvailCard({
  name,
  role,
  avatar,
  timeZone = "UTC",
  place,
  available = true,
  email,
  href,
  cta = "Book a call",
  className,
}: AvailCardProps) {
  // The clock is browser-only (server and visitor clocks differ), so it starts empty.
  const [now, setNow] = useState<Date | null>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const first = window.setTimeout(() => setNow(new Date()), 0);
    const tick = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(tick);
      window.clearTimeout(timer.current);
    };
  }, []);

  const time = now ? new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(now) : "--:--";
  const offset = now
    ? (new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "shortOffset" }).formatToParts(now).find((p) => p.type === "timeZoneName")?.value ?? "")
    : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full max-w-sm rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-xl", className)}>
        <div className="flex items-center gap-3">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="" className="size-12 rounded-full object-cover" />
          ) : (
            <span className="grid size-12 place-items-center rounded-full bg-[linear-gradient(135deg,#d9ff6b,#38bdf8)] text-sm font-bold text-black/80" aria-hidden>
              {initials(name)}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-semibold">{name}</p>
            {role && <p className="truncate text-sm text-muted-foreground">{role}</p>}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span className="inline-flex items-center gap-2">
            <span className="relative flex size-2.5" aria-hidden>
              {available && <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-70 motion-reduce:animate-none" />}
              <span className={cn("relative size-2.5 rounded-full", available ? "bg-emerald-400" : "bg-amber-400")} />
            </span>
            {available ? "Available for work" : "Booked for now"}
          </span>
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            <time className="tabular-nums" suppressHydrationWarning>
              {time}
            </time>
            {place && <span>in {place}</span>}
            {offset && <span className="text-xs">({offset})</span>}
          </span>
        </div>

        <div className="mt-5 flex gap-2">
          {href && (
            <a
              href={href}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {cta}
            </a>
          )}
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? "Email copied" : `Copy email ${email}`}
            className={cn(
              "relative inline-flex h-10 items-center justify-center overflow-hidden rounded-full border border-border px-4 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              !href && "flex-1",
            )}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={copied ? "y" : "n"}
                className="inline-flex items-center gap-2"
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -14, opacity: 0 }}
                transition={{ type: "spring", bounce: 0.3, duration: 0.35 }}
              >
                {copied ? (
                  <>
                    <svg viewBox="0 0 24 24" className="size-4 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3 }} />
                    </svg>
                    Copied
                  </>
                ) : (
                  "Copy email"
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
        <span className="sr-only" aria-live="polite">
          {copied ? "Email copied to clipboard" : ""}
        </span>
      </div>
    </MotionConfig>
  );
}
