"use client";

import { ConstellationLoader } from "./constellation-loader";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-8">
      <ConstellationLoader {...p} />
      <div className="flex items-center gap-3 rounded-full border border-border bg-card py-2 pl-2 pr-4 text-sm text-muted-foreground shadow-lg">
        <ConstellationLoader size={28} points={7} />
        Syncing your workspace…
      </div>
    </div>
  );
}
