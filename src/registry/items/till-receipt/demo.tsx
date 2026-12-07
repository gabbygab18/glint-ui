"use client";

import { TillReceipt } from "./till-receipt";

const items = [
  { name: "Flat white", price: 4.5, qty: 2 },
  { name: "Lime tart", price: 5.25 },
  { name: "Sourdough toast", price: 6 },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex h-[30rem] items-start pt-6">
      <TillReceipt items={items} autoPrint {...p} />
    </div>
  );
}
