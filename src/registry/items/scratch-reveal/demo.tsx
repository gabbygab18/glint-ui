"use client";

import { ScratchReveal } from "./scratch-reveal";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-3">
      <ScratchReveal {...p}>
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">You won</p>
          <p className="mt-1 font-display text-4xl font-bold text-primary">20% off</p>
          <p className="mt-2 font-mono text-sm text-foreground">GLINT-20</p>
        </div>
      </ScratchReveal>
      <p className="text-xs text-muted-foreground">Drag across the card to scratch it off.</p>
    </div>
  );
}
