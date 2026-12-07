"use client";

import { AskSteps } from "./ask-steps";

const questions = [
  { id: "role", title: "What do you mostly build?", options: ["Marketing sites", "Web apps", "Design systems"], other: true },
  { id: "stack", title: "Which tools are in your stack?", options: ["Next.js", "Vite", "Tailwind", "Motion"], multi: true },
  { id: "size", title: "How big is your team?", options: ["Just me", "2–10", "11–50", "50+"] },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(26rem,92vw)]">
      <AskSteps questions={questions} {...p} />
    </div>
  );
}
