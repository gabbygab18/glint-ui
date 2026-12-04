"use client";

import { SplitCompare } from "./split-compare";

// Two versions of the same card: the wireframe and the finished design.
function Wireframe() {
  return (
    <div className="grid size-full place-items-center bg-neutral-200 p-8">
      <div className="w-full max-w-sm rounded-xl border-2 border-dashed border-neutral-400 bg-neutral-100 p-5">
        <div className="h-24 rounded-lg bg-neutral-300" />
        <div className="mt-4 h-4 w-2/3 rounded bg-neutral-300" />
        <div className="mt-2 h-3 w-full rounded bg-neutral-300" />
        <div className="mt-2 h-3 w-4/5 rounded bg-neutral-300" />
        <div className="mt-5 h-9 w-32 rounded-full border-2 border-neutral-400" />
      </div>
    </div>
  );
}

function Final() {
  return (
    <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_70%_20%,#3f5a12,#0b0f08_70%)] p-8">
      <div className="w-full max-w-sm rounded-xl border border-white/10 bg-[#141a0f] p-5 text-white shadow-2xl">
        <div className="h-24 rounded-lg bg-[linear-gradient(135deg,#d9ff6b,#38bdf8)]" />
        <p className="mt-4 font-display text-lg font-bold">Ship interfaces that move</p>
        <p className="mt-1 text-sm text-white/65">369 components you copy, paste and own.</p>
        <span className="mt-5 inline-flex h-9 items-center rounded-full bg-[#d9ff6b] px-4 text-sm font-semibold text-[#141a0f]">Get started</span>
      </div>
    </div>
  );
}

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(36rem,90vw)]">
      <SplitCompare {...p} before={<Wireframe />} after={<Final />} beforeLabel="Wireframe" afterLabel="Final" />
      <p className="mt-3 text-center text-xs text-muted-foreground">Drag across the image, or focus the handle and use the arrow keys.</p>
    </div>
  );
}
