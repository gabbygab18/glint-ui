"use client";

import { InstallTabs } from "./install-tabs";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(28rem,92vw)] space-y-4">
      <InstallTabs pkg="motion lucide-react" {...p} />
      <InstallTabs
        commands={{
          npm: "npx shadcn@latest add @glint-ui/drill-stack",
          pnpm: "pnpm dlx shadcn@latest add @glint-ui/drill-stack",
          yarn: "yarn dlx shadcn@latest add @glint-ui/drill-stack",
          bun: "bunx --bun shadcn@latest add @glint-ui/drill-stack",
        }}
        defaultManager="pnpm"
      />
    </div>
  );
}
