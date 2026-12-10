"use client";

import { useState } from "react";
import { DialField } from "./dial-field";

export default function Demo(p: Record<string, unknown>) {
  const [out, setOut] = useState("");
  return (
    <div className="h-[22rem] w-[min(20rem,88vw)] pt-6">
      <DialField defaultCountry="PH" {...p} onChange={(v) => setOut(v)} />
      <p className="mt-3 text-xs text-muted-foreground">
        {out ? (
          <>
            Saved as <span className="font-mono text-foreground">{out}</span>
          </>
        ) : (
          "Type a number, or paste one like +44 7911 123456."
        )}
      </p>
    </div>
  );
}
