"use client";

import { useRef } from "react";
import { ScrollToc } from "./scroll-toc";

const sections = [
  { id: "toc-install", label: "Install", depth: 0 },
  { id: "toc-setup", label: "Set up tokens", depth: 1 },
  { id: "toc-usage", label: "Usage", depth: 0 },
  { id: "toc-motion", label: "Motion", depth: 1 },
  { id: "toc-a11y", label: "Accessibility", depth: 0 },
  { id: "toc-faq", label: "FAQ", depth: 0 },
];

const filler = [
  "Copy the component into your project and it is yours to change. No package to update, no version to pin.",
  "Every color comes from your theme tokens, so light and dark mode work without extra code.",
  "Motion respects the reduced-motion setting, and every control can be reached with the keyboard.",
];

export default function Demo(p: Record<string, unknown>) {
  const root = useRef<HTMLDivElement>(null);
  return (
    <div className="flex h-[26rem] w-[min(40rem,92vw)] gap-6 overflow-hidden rounded-3xl border border-border bg-card p-5">
      <ScrollToc items={sections} root={root} {...p} className="hidden w-40 shrink-0 sm:block" />
      <div ref={root} className="min-w-0 flex-1 overflow-y-auto pr-2">
        {sections.map((s, i) => (
          <section key={s.id} id={s.id} className="pb-8">
            <h3 className={s.depth ? "text-base font-semibold text-foreground" : "font-display text-xl font-bold text-foreground"}>{s.label}</h3>
            {filler.map((_, j) => (
              <p key={j} className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {filler[(i + j) % filler.length]}
              </p>
            ))}
          </section>
        ))}
        <div className="h-24" />
      </div>
    </div>
  );
}
