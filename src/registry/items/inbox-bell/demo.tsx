"use client";

import { useState } from "react";
import { InboxBell, type InboxItem } from "./inbox-bell";

const START: InboxItem[] = [
  { id: "1", title: "Mara commented on your design", body: "Love the new hero, ship it!", time: "2m" },
  { id: "2", title: "Deploy succeeded", body: "glint-ui is live on production", time: "14m" },
  { id: "3", title: "New star on GitHub", body: "@lena starred glint-ui", time: "1h", read: true },
];

const MORE = ["Build finished in 42s", "Jo invited you to a workspace", "Your weekly report is ready"];

export default function Demo(p: Record<string, unknown>) {
  const [items, setItems] = useState(START);
  return (
    <div className="flex h-[26rem] w-[min(26rem,90vw)] flex-col items-end gap-4">
      <div className="flex w-full items-center justify-between rounded-2xl border border-border bg-card px-4 py-2 shadow-lg">
        <span className="text-sm font-semibold text-foreground">Dashboard</span>
        <InboxBell defaultOpen {...p} items={items} />
      </div>
      <button
        type="button"
        onClick={() =>
          setItems((list) => [{ id: String(Date.now()), title: MORE[list.length % MORE.length], body: "Just now", time: "now" }, ...list])
        }
        className="self-center text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
      >
        Send a new notification
      </button>
    </div>
  );
}
