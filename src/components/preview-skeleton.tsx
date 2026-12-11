"use client";

import { useEffect, useState } from "react";

/**
 * Placeholder for a component preview while it loads: a faint card outline with
 * shimmering blocks (same sweep as the thumbnails), centered on the dark stage.
 */
export function PreviewSkeleton() {
  return (
    <div role="status" aria-label="Loading preview" className="w-[min(20rem,80%)] rounded-3xl border border-white/10 bg-white/[0.02] p-5">
      <div className="thumb-skeleton aspect-[16/10] rounded-2xl" />
      <div className="thumb-skeleton mt-5 h-3.5 w-2/5 rounded-full" />
      <div className="thumb-skeleton mt-3 h-2.5 w-4/5 rounded-full" />
      <div className="thumb-skeleton mt-2 h-2.5 w-3/5 rounded-full" />
    </div>
  );
}

// Set after the first preview hydrates. Later previews come from client-side navigation, which
// renders them in the browser from the start, so they have no half-built server frame to hide.
let hydrated = false;

/**
 * Covers the stage with the skeleton until the demo is live in the browser. The server already
 * renders a demo's static parts, but canvases, WebGL and motion only start after hydration, so
 * without this the stage shows a half-built frame first. Fades out a few frames after mount.
 */
export function PreviewCover() {
  const [state, setState] = useState<"cover" | "fading" | "gone">(() => (hydrated ? "gone" : "cover"));

  useEffect(() => {
    hydrated = true;
    if (state === "gone") return;
    // Two frames lets the demo's own effects paint before the cover lifts.
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setState("fading"));
    });
    const t = window.setTimeout(() => setState("gone"), 350);
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
      window.clearTimeout(t);
    };
    // Runs once on mount; the state check only skips the cover when it was never shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === "gone") return null;
  return (
    <div
      aria-hidden={state === "fading"}
      className={`absolute inset-0 z-10 grid place-items-center bg-[oklch(0.13_0.004_110)] transition-opacity duration-300 motion-reduce:transition-none ${
        state === "fading" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <PreviewSkeleton />
    </div>
  );
}
