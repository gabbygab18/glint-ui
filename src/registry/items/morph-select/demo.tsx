"use client";

import { MorphSelect } from "./morph-select";

const cities = ["Amsterdam", "Buenos Aires", "Cebu", "Kyoto", "Lisbon", "Manila", "Nairobi", "Oslo", "Seoul", "Toronto"];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="h-[22rem] w-[min(18rem,86vw)] pt-6">
      <MorphSelect options={cities} label="Office" defaultValue="Lisbon" {...p} />
      <p className="mt-4 text-xs text-muted-foreground">The button grows into the menu and folds back when you pick.</p>
    </div>
  );
}
