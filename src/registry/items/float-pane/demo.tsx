"use client";

import { useRef } from "react";
import { FloatPane } from "./float-pane";

export default function Demo(p: Record<string, unknown>) {
  const desk = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={desk}
      className="relative h-[24rem] w-[min(40rem,94vw)] overflow-hidden rounded-3xl border border-border bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklab,var(--primary)_22%,transparent),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(56,189,248,0.18),transparent_50%)] bg-muted/40"
    >
      <p className="absolute bottom-4 right-5 text-xs text-muted-foreground">Drag the title bar · resize from the corner · double-click to maximize</p>
      <FloatPane bounds={desk} title="Notes.md" defaultX={40} defaultY={36} defaultWidth={300} defaultHeight={210} {...p}>
        <p className="font-semibold">Launch checklist</p>
        <ul className="mt-2 space-y-1.5 text-muted-foreground">
          <li>✓ Thumbnails for every component</li>
          <li>✓ Dark and light mode pass</li>
          <li>○ Write the changelog</li>
          <li>○ Post the demo video</li>
        </ul>
      </FloatPane>
    </div>
  );
}
