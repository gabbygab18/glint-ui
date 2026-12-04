"use client";

import { PrizeWheel } from "./prize-wheel";

export default function Demo(p: Record<string, unknown>) {
  return <PrizeWheel {...p} />;
}
