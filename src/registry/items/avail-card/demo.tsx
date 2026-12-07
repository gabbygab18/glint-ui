"use client";

import { AvailCard } from "./avail-card";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(24rem,90vw)]">
      <AvailCard
        name="Rio Santos"
        role="Product designer & front-end dev"
        timeZone="Asia/Manila"
        place="Manila"
        email="rio@example.com"
        href="#book"
        {...p}
      />
    </div>
  );
}
