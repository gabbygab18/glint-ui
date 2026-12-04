"use client";

import { useState } from "react";
import { PasscodePad } from "./passcode-pad";

export default function Demo(p: Record<string, unknown>) {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl border border-border bg-card px-8 py-7 shadow-xl">
      <PasscodePad key={run} {...p} onComplete={async (code) => (await new Promise((r) => setTimeout(r, 350)), code === "2468")} />
      <p className="text-xs text-muted-foreground">
        The code is <span className="font-mono text-foreground">2468</span> ·{" "}
        <button type="button" onClick={() => setRun((r) => r + 1)} className="underline underline-offset-2 hover:text-foreground">
          reset
        </button>
      </p>
    </div>
  );
}
