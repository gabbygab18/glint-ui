"use client";

import { StarRate } from "./star-rate";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(24rem,90vw)] rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-xl">
      <p className="font-semibold">How was your order?</p>
      <p className="mt-1 text-sm text-muted-foreground">Lime tart, flat white ×2</p>
      <div className="mt-4">
        <StarRate defaultValue={3.5} {...p} />
      </div>
    </div>
  );
}
