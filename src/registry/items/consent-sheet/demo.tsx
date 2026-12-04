"use client";

import { useState } from "react";
import { ConsentSheet, type ConsentChoice } from "./consent-sheet";

export default function Demo(p: Record<string, unknown>) {
  const [run, setRun] = useState(0);
  const [last, setLast] = useState<ConsentChoice>();

  return (
    <div className="relative h-[26rem] w-[min(40rem,92vw)] overflow-hidden rounded-3xl border border-border bg-background">
      <div className="p-6">
        <p className="text-sm font-semibold text-foreground">Your website</p>
        <div className="mt-3 space-y-2">
          <div className="h-3 w-3/4 rounded-full bg-muted" />
          <div className="h-3 w-2/3 rounded-full bg-muted" />
          <div className="h-3 w-1/2 rounded-full bg-muted" />
        </div>
        {last && (
          <p className="mt-6 font-mono text-xs text-muted-foreground">
            Saved:{" "}
            {Object.entries(last)
              .map(([k, v]) => `${k} ${v ? "on" : "off"}`)
              .join(" · ")}
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            setLast(undefined);
            setRun((r) => r + 1);
          }}
          className="mt-4 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
        >
          Show it again
        </button>
      </div>
      <ConsentSheet key={run} {...p} position="absolute" onDecide={setLast} />
    </div>
  );
}
