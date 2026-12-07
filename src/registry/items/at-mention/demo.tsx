"use client";

import { useState } from "react";
import { AtMention } from "./at-mention";

const people = [
  { id: "1", name: "Mara Cruz", handle: "mara" },
  { id: "2", name: "Jo Park", handle: "jopark" },
  { id: "3", name: "Lena Ito", handle: "lena" },
  { id: "4", name: "Sam Reyes", handle: "samr" },
  { id: "5", name: "Kai Mendoza", handle: "kai" },
];

export default function Demo(p: Record<string, unknown>) {
  const [ids, setIds] = useState<string[]>(["1"]);
  return (
    <div className="w-[min(28rem,92vw)] rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-xl">
      <p className="mb-3 text-sm font-semibold">New comment</p>
      <AtMention people={people} defaultValue="Thanks @Mara Cruz! Can we ship this today? " onChange={(_, m) => setIds(m)} {...p} />
      <p className="mt-3 text-xs text-muted-foreground">
        Notifying: {ids.length ? people.filter((x) => ids.includes(x.id)).map((x) => x.name).join(", ") : "no one"}
      </p>
    </div>
  );
}
