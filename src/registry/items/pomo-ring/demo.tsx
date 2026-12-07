"use client";

import { PomoRing } from "./pomo-ring";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="rounded-3xl border border-border bg-card px-10 py-8 shadow-xl">
      <PomoRing {...p} />
    </div>
  );
}
