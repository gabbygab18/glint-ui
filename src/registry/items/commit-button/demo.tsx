"use client";

import { useState } from "react";
import { CommitButton } from "./commit-button";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Switch({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? "bg-primary" : "bg-foreground/20"}`}
    >
      <span className={`size-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${on ? "translate-x-4" : "translate-x-0"}`} />
    </button>
  );
}

export default function Demo(p: Record<string, unknown>) {
  const [fail, setFail] = useState(false);
  return (
    <div className="flex flex-col items-center gap-6">
      <CommitButton {...p} />
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-5">
        <p className="text-xs text-muted-foreground">With a real request</p>
        <CommitButton
          label="Publish post"
          busyLabel="Publishing"
          doneLabel="Published"
          onAction={async () => {
            await wait(1400);
            if (fail) throw new Error("Network error");
          }}
        />
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Switch on={fail} onChange={setFail} label="Make it fail" />
          Make it fail
        </div>
      </div>
    </div>
  );
}
