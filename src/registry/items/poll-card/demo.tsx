"use client";

import { useState } from "react";
import { PollCard } from "./poll-card";

export default function Demo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-col items-center gap-3">
      <PollCard
        key={run}
        question="Which effect should we build next?"
        options={[
          { label: "Liquid glass cursor", votes: 128 },
          { label: "3D card carousel", votes: 94 },
          { label: "Particle text", votes: 61 },
          { label: "Something else", votes: 22 },
        ]}
      />
      <button type="button" onClick={() => setRun((r) => r + 1)} className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
        Vote again
      </button>
    </div>
  );
}
