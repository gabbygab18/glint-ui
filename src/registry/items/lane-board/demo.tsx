"use client";

import { LaneBoard } from "./lane-board";

const lanes = [
  { id: "todo", title: "To do" },
  { id: "doing", title: "Doing" },
  { id: "done", title: "Done" },
];

const cards = [
  { id: "c1", title: "Write release notes", lane: "todo", tag: "Docs" },
  { id: "c2", title: "Dark mode for charts", lane: "todo", tag: "Design" },
  { id: "c3", title: "Fix focus ring on tabs", lane: "todo" },
  { id: "c4", title: "Lane board demo", lane: "doing", tag: "Feature" },
  { id: "c5", title: "Thumbnail skeletons", lane: "doing" },
  { id: "c6", title: "Visitor counter", lane: "done", tag: "Feature" },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(40rem,94vw)]">
      <LaneBoard lanes={lanes} cards={cards} {...p} />
    </div>
  );
}
