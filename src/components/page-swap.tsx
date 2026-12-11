"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Soft swap between routes: the new page fades in. Keyed by the path so it remounts (and replays
 * the fade) on every navigation; `section` keys by the first path segment only, for the outer
 * wrapper, so moving between pages inside /components doesn't remount the sidebar.
 *
 * Plain CSS opacity on purpose, not a View Transition: starting one snapshots the page and
 * recalculates style for the whole document, which made every switch stall on slower machines.
 * Opacity only (no transform), so fixed children like Glint keep their place while it plays.
 */
export function PageSwap({
  children,
  by = "page",
  className,
}: {
  children: ReactNode;
  by?: "page" | "section";
  className?: string;
}) {
  const pathname = usePathname();
  const key = by === "section" ? pathname.split("/")[1] || "home" : pathname;
  return (
    <div key={key} className={`page-fade ${className ?? ""}`}>
      {children}
    </div>
  );
}
