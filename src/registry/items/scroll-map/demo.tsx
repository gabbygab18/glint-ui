"use client";

import { useRef } from "react";
import { ScrollMap } from "./scroll-map";

const sections = [
  { id: "map-intro", label: "Intro", paras: 2 },
  { id: "map-install", label: "Install", paras: 4 },
  { id: "map-theme", label: "Theming", paras: 6 },
  { id: "map-motion", label: "Motion", paras: 3 },
  { id: "map-a11y", label: "Accessibility", paras: 5 },
  { id: "map-faq", label: "FAQ", paras: 3 },
];

const text = "Every component is plain React you copy into your project. Colors come from your theme tokens, motion respects the reduced-motion setting, and every control works from the keyboard.";

export default function Demo(p: Record<string, unknown>) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="flex h-[22rem] w-[min(40rem,94vw)] gap-4 rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-xl">
      <div ref={box} id="map-doc" className="min-w-0 flex-1 overflow-y-auto pr-2">
        <div>
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="pb-6">
              <h3 className="font-display text-lg font-bold">{s.label}</h3>
              {Array.from({ length: s.paras }, (_, i) => (
                <p key={i} className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {text}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
      <ScrollMap container={box} sections={sections} height={318} className="hidden sm:flex" {...p} />
    </div>
  );
}
