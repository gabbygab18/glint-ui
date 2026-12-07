"use client";

import { useRef } from "react";
import { OrbitSteps } from "./orbit-steps";

const steps = [
  { title: "Pick a component", body: "Browse the gallery and open anything that catches your eye." },
  { title: "Tune the props", body: "Drag the sliders in the playground until it feels right." },
  { title: "Copy or install", body: "Paste the source, or pull it in with one shadcn command." },
  { title: "Make it yours", body: "It's your code now. Rename it, restyle it, ship it." },
  { title: "Share what you built", body: "Tag us. We love seeing where the pieces end up." },
];

export default function Demo(p: Record<string, unknown>) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} className="relative h-[24rem] w-[min(36rem,92vw)] overflow-y-auto rounded-3xl border border-border bg-card">
      <OrbitSteps steps={steps} container={box} height="24rem" {...p} />
      <p className="grid h-40 place-items-center text-sm text-muted-foreground">That&apos;s the whole flow.</p>
    </div>
  );
}
