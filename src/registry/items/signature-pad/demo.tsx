"use client";

import { useState } from "react";
import { SignaturePad } from "./signature-pad";

export default function Demo(p: Record<string, unknown>) {
  const [saved, setSaved] = useState<string>();
  return (
    <div className="w-[min(28rem,90vw)] rounded-2xl border border-border bg-card p-5 shadow-xl">
      <p className="mb-3 text-sm font-semibold text-foreground">Sign the agreement</p>
      <SignaturePad {...p} onSave={setSaved} />
      {saved && (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-border p-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
          <img src={saved} alt="Saved signature" className="h-12 rounded bg-white" />
          <span className="text-xs text-muted-foreground">Saved as PNG</span>
        </div>
      )}
    </div>
  );
}
