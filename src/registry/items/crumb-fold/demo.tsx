"use client";

import { CrumbFold } from "./crumb-fold";

const trail = [
  { label: "Home", href: "#" },
  { label: "Workspace", href: "#" },
  { label: "Projects", href: "#" },
  { label: "Glint UI", href: "#" },
  { label: "Components", href: "#" },
  { label: "Crumb Fold" },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(34rem,92vw)] rounded-3xl border border-border bg-card px-5 py-6 text-card-foreground shadow-xl">
      <CrumbFold items={trail} {...p} />
    </div>
  );
}
