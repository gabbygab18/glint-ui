"use client";

import { useState } from "react";
import { LaunchCountdown } from "./launch-countdown";

export default function Demo(p: Record<string, unknown>) {
  // Three days, four hours from when the demo opens.
  const [target] = useState(() => Date.now() + (3 * 24 + 4) * 3_600_000 + 17 * 60_000);
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Glint UI 2.0</p>
        <p className="mt-1 font-display text-2xl font-semibold text-foreground">Launching in</p>
      </div>
      <LaunchCountdown {...p} target={target} />
    </div>
  );
}
