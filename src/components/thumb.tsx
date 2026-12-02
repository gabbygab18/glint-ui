"use client";

import { useState, type ReactNode } from "react";

/**
 * A component thumbnail with a shimmering skeleton while it loads, then a soft fade in.
 * The browser picks the 480px copy (thumbs/sm) or the 960px original from `sizes`.
 */
export function Thumb({
  slug,
  sizes,
  priority = false,
  fallback,
  className = "",
}: {
  slug: string;
  /** How wide the image shows, e.g. "(min-width: 1280px) 360px, 100vw". */
  sizes: string;
  /** Above-the-fold images: load right away, at high priority. */
  priority?: boolean;
  /** Shown if the image fails to load. */
  fallback?: ReactNode;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [broken, setBroken] = useState(false);

  if (broken && fallback) return <>{fallback}</>;

  return (
    <span className="relative block size-full overflow-hidden bg-[#0e110c]">
      {!loaded && <span aria-hidden className="thumb-skeleton absolute inset-0" />}
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static thumbnails with our own srcset */}
      <img
        src={`/thumbs/${slug}.webp`}
        srcSet={`/thumbs/sm/${slug}.webp 480w, /thumbs/${slug}.webp 960w`}
        sizes={sizes}
        alt=""
        width={960}
        height={600}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setBroken(true)}
        // A cached image can finish before React attaches onLoad: catch that case too.
        ref={(img) => {
          if (img?.complete) {
            if (img.naturalWidth) setLoaded(true);
            else setBroken(true);
          }
        }}
        className={`size-full object-cover transition-[opacity,filter,scale] duration-500 ease-out motion-reduce:transition-none ${
          loaded ? "opacity-100 blur-0" : "opacity-0 blur-sm"
        } ${className}`}
      />
    </span>
  );
}
