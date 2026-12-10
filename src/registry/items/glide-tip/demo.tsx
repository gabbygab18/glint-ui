"use client";

import { Bold, Code, Italic, Link, List, Quote, Strikethrough, Underline } from "lucide-react";
import { useState } from "react";
import { GlideTip } from "./glide-tip";

const tools = [
  { label: "Bold", icon: <Bold />, shortcut: "⌘B" },
  { label: "Italic", icon: <Italic />, shortcut: "⌘I" },
  { label: "Underline", icon: <Underline />, shortcut: "⌘U" },
  { label: "Strikethrough", icon: <Strikethrough />, shortcut: "⌘⇧X" },
  { label: "Link", icon: <Link />, shortcut: "⌘K" },
  { label: "Code", icon: <Code />, shortcut: "⌘E" },
  { label: "Quote", icon: <Quote /> },
  { label: "Bulleted list", icon: <List />, shortcut: "⌘⇧8" },
];

export default function Demo(p: Record<string, unknown>) {
  const [on, setOn] = useState<string[]>(["Bold"]);
  const items = tools.map((t) => ({
    ...t,
    pressed: on.includes(t.label),
    onClick: () => setOn((s) => (s.includes(t.label) ? s.filter((x) => x !== t.label) : [...s, t.label])),
  }));
  return (
    <div className="flex flex-col items-center gap-3 pt-12">
      <GlideTip items={items} {...p} />
      <p className="text-xs text-muted-foreground">Hover across the buttons, or Tab in and use the arrow keys.</p>
    </div>
  );
}
