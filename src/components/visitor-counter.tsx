"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { SiteStats } from "@/app/api/visit/route";
import { Tally } from "@/registry/items/tally/tally";

const KEY = "glint-visitor";

// Anonymous id: a random UUID kept in this browser. No personal data leaves the page.
function visitorId() {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return null; // Storage blocked (private mode, settings): just don't count this visit.
  }
}

/**
 * Public counter in the footer: people online, today, all-time visitors and page views.
 * Each page view is recorded once; totals come from a CDN-cached endpoint. Renders nothing
 * until numbers arrive, and nothing at all when Supabase isn't set up.
 */
export function VisitorCounter() {
  const pathname = usePathname();
  const [stats, setStats] = useState<SiteStats | null>(null);

  // Record this page view. Headless browsers (thumbnail capture, test runs) are skipped.
  useEffect(() => {
    if (navigator.webdriver) return;
    const id = visitorId();
    if (id) navigator.sendBeacon?.("/api/visit", JSON.stringify({ id }));
  }, [pathname]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/visit")
      .then((r) => (r.ok ? (r.json() as Promise<SiteStats | null>) : null))
      .then((s) => !cancelled && setStats(s))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!stats) return null;

  const items = [
    { label: "today", value: stats.today },
    { label: "visitors", value: stats.visitors },
    { label: "page views", value: stats.views },
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground" aria-label="Site visitors">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-highlight/10 px-2.5 py-1 font-medium text-highlight">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex size-2 rounded-full bg-current" />
        </span>
        <Tally to={stats.online} duration={900} /> online now
      </span>
      {items.map((i) => (
        <span key={i.label}>
          <span className="font-semibold tabular-nums text-foreground">
            <Tally to={i.value} duration={1400} separator="," />
          </span>{" "}
          {i.label}
        </span>
      ))}
    </div>
  );
}
