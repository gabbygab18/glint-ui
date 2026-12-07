"use client";

import { useState } from "react";
import { SaveDock } from "./save-dock";

const START = { name: "Glint UI", email: "hello@glint.dev", digest: true };

export default function Demo(p: Record<string, unknown>) {
  const [saved, setSaved] = useState(START);
  const [form, setForm] = useState({ ...START, name: "Glint UI Studio" });
  const [nudge, setNudge] = useState(0);
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  return (
    <div className="relative h-[24rem] w-[min(28rem,92vw)] overflow-hidden rounded-3xl border border-border bg-card p-5 text-card-foreground">
      <div className="flex items-center justify-between">
        <p className="font-semibold">Workspace settings</p>
        <button
          type="button"
          onClick={() => dirty && setNudge((n) => n + 1)}
          className="text-sm text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
        >
          ← Leave page
        </button>
      </div>
      <label className="mt-5 block text-xs font-medium text-muted-foreground">
        Name
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
        />
      </label>
      <label className="mt-3 block text-xs font-medium text-muted-foreground">
        Email
        <input
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
        />
      </label>
      <label className="mt-4 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.digest} onChange={(e) => setForm({ ...form, digest: e.target.checked })} className="size-4 accent-[var(--primary)]" />
        Weekly digest email
      </label>
      <SaveDock
        dirty={dirty}
        attention={nudge}
        position="absolute"
        onReset={() => setForm(saved)}
        onSave={() => new Promise<void>((r) => setTimeout(() => (setSaved(form), r()), 900))}
        {...p}
      />
    </div>
  );
}
