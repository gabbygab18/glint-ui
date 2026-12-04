"use client";

import { useState } from "react";
import { TintPicker } from "./tint-picker";

export default function Demo(p: Record<string, unknown>) {
  const [color, setColor] = useState("#b5e61d");
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <TintPicker {...p} value={color} onChange={setColor} />
      <div className="flex flex-col items-center gap-3">
        <div className="grid size-32 place-items-center rounded-3xl font-display text-lg font-bold shadow-2xl" style={{ background: color, color: "#141a0f" }}>
          Aa
        </div>
        <span className="font-mono text-sm uppercase text-muted-foreground">{color}</span>
      </div>
    </div>
  );
}
