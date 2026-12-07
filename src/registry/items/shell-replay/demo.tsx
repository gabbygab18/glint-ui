"use client";

import { ShellReplay, type ShellLine } from "./shell-replay";

const lines: ShellLine[] = [
  { type: "cmd", text: "npx shadcn@latest add https://glint-ui-seven.vercel.app/r/shell-replay.json" },
  { type: "out", text: "✔ Checking registry." },
  { type: "out", text: "✔ Installing dependencies: motion" },
  { type: "out", text: "✔ Created 1 file: components/ui/shell-replay.tsx", tone: "success" },
  { type: "cmd", text: "npm run dev" },
  { type: "out", text: "▲ Next.js ready on http://localhost:3000" },
  { type: "out", text: "✓ Compiled in 812ms", tone: "success" },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(36rem,92vw)]">
      <ShellReplay lines={lines} title="glint-app — zsh" {...p} />
    </div>
  );
}
