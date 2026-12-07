"use client";

import { useState } from "react";
import { EmojiTray } from "./emoji-tray";

export default function Demo(p: Record<string, unknown>) {
  const [text, setText] = useState("Shipped the new picker ");
  return (
    <div className="w-[min(22rem,92vw)] space-y-3">
      <div className="min-h-11 rounded-2xl border border-border bg-card px-4 py-2.5 text-sm text-card-foreground">{text}</div>
      <EmojiTray onPick={(e) => setText((t) => t + e)} {...p} />
    </div>
  );
}
