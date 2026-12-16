"use client";

import { UnfurlPill } from "./unfurl-pill";

const items = [
  { label: "Overview", href: "#overview" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#docs" },
  { label: "Blog", href: "#blog" },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="grid w-full place-items-center gap-10 px-4">
      <UnfurlPill items={items} logo={<span className="size-5 rounded-full bg-gradient-to-br from-lime-300 to-emerald-500" />} {...p} />
      <p className="text-sm text-muted-foreground">{p.openOn === "hover" ? "Hover the pill" : "Tap the pill"}</p>
    </div>
  );
}
