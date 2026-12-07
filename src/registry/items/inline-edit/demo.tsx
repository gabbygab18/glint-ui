"use client";

import { InlineEdit } from "./inline-edit";

const wait = () => new Promise<void>((r) => setTimeout(r, 600));

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(24rem,90vw)] rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-xl">
      <div className="mb-5 size-14 rounded-full bg-[linear-gradient(135deg,#d9ff6b,#38bdf8)]" />
      <div className="space-y-3">
        <div>
          <InlineEdit
            label="Name"
            defaultValue="Rio Santos"
            textClassName="font-display text-2xl font-bold"
            validate={(v) => (v.length < 2 ? "Name needs at least 2 characters" : null)}
            onSave={wait}
            {...p}
          />
        </div>
        <div>
          <InlineEdit {...p} label="Title" placeholder="Add a title" defaultValue="Product designer" textClassName="text-sm text-muted-foreground" onSave={wait} />
        </div>
        <div>
          <InlineEdit {...p} label="Location" defaultValue="" placeholder="Add a location" textClassName="text-sm" onSave={wait} />
        </div>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">Click any line to edit. Enter saves, Esc cancels.</p>
    </div>
  );
}
