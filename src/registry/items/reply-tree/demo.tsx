"use client";

import { ReplyTree, type ReplyNode } from "./reply-tree";

const thread: ReplyNode[] = [
  {
    id: "1",
    author: "Mara",
    time: "2h",
    text: "Shipped the new onboarding today. Drop-off on step two fell by almost half.",
    votes: 24,
    replies: [
      {
        id: "1a",
        author: "Theo",
        time: "1h",
        text: "Huge. Was it the shorter form or the progress bar?",
        votes: 9,
        replies: [
          { id: "1a1", author: "Mara", time: "58m", text: "Mostly the form. We cut it from seven fields to three.", votes: 12 },
          { id: "1a2", author: "Ines", time: "41m", text: "Same thing happened for us last spring. Fewer fields wins every time.", votes: 4 },
        ],
      },
      { id: "1b", author: "Kofi", time: "36m", text: "Can you share the before and after screens?", votes: 3 },
    ],
  },
  { id: "2", author: "Rin", time: "20m", text: "Anyone tried the new dark palette on low-end screens yet?", votes: 5 },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="max-h-[30rem] w-[min(32rem,92vw)] overflow-y-auto rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-xl">
      <ReplyTree comments={thread} {...p} />
    </div>
  );
}
