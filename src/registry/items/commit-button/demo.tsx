"use client";

import { useState } from "react";
import { CommitButton } from "./commit-button";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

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
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="accent-[var(--primary)]" />
          Make it fail
        </label>
      </div>
    </div>
  );
}
