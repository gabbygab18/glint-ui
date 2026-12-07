"use client";

import { useState } from "react";
import { PayCard } from "./pay-card";

export default function Demo(p: Record<string, unknown>) {
  const [paid, setPaid] = useState<string | null>(null);
  return (
    <div className="w-[min(24rem,92vw)] rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-xl">
      {paid ? (
        <div className="py-10 text-center">
          <p className="font-display text-xl font-bold">Payment sent</p>
          <p className="mt-1 text-sm text-muted-foreground">Card ending {paid}. (Demo only: nothing was charged.)</p>
          <button type="button" onClick={() => setPaid(null)} className="mt-4 text-sm underline underline-offset-2">
            Start again
          </button>
        </div>
      ) : (
        <PayCard submitLabel="Pay $24.00" onSubmit={(v) => new Promise<void>((r) => setTimeout(() => (setPaid(v.number.slice(-4)), r()), 900))} {...p} />
      )}
      {!paid && <p className="mt-3 text-center text-[11px] text-muted-foreground">Try 4242 4242 4242 4242 with any future date.</p>}
    </div>
  );
}
