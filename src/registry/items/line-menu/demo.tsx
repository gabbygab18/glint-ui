"use client";

import { LineMenu } from "./line-menu";

const items = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Journal", href: "#journal" },
  { label: "Contact", href: "#contact" },
];

export default function Demo(p: Record<string, unknown>) {
  const right = p.align === "right";
  return (
    <div className="relative h-[24rem] w-full max-w-2xl">
      <div className={`absolute top-4 flex items-center gap-3 ${right ? "right-4 flex-row-reverse" : "left-4"}`}>
        <LineMenu items={items} {...p} />
        <span className="text-sm font-semibold tracking-tight text-foreground">studio/nine</span>
      </div>
      <p className="absolute inset-x-0 bottom-10 text-center text-sm text-muted-foreground">Tap the three lines</p>
    </div>
  );
}
