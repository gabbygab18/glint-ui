"use client";

import { SliceDonut } from "./slice-donut";

const spend = [
  { label: "Rent", value: 1450 },
  { label: "Groceries", value: 520 },
  { label: "Transport", value: 210 },
  { label: "Eating out", value: 340 },
  { label: "Subscriptions", value: 96 },
  { label: "Savings", value: 600 },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(32rem,92vw)] rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-xl">
      <p className="mb-4 text-sm font-semibold">November spending</p>
      <SliceDonut data={spend} prefix="$" totalLabel="Spent" {...p} />
    </div>
  );
}
