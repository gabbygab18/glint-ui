"use client";

import { MullStatus } from "./mull-status";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(26rem,90vw)] space-y-3 rounded-3xl border border-border bg-card p-5 shadow-xl">
      <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-primary px-4 py-2 text-sm text-primary-foreground">
        Which of my components get the most installs?
      </div>
      <div className="rounded-2xl rounded-bl-md bg-muted px-4 py-3">
        <MullStatus {...p} />
      </div>
    </div>
  );
}
