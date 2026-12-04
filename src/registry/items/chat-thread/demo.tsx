"use client";

import { useState } from "react";
import { ChatThread, type ChatMessage } from "./chat-thread";

const MESSAGES: ChatMessage[] = [
  { from: "them", text: "Hey! Did the new release go out?" },
  { from: "me", text: "Just shipped it 🚀" },
  { from: "them", text: "Nice. The skeleton loaders feel so much smoother now." },
  { from: "me", text: "Right? And thumbnails are a quarter of the size." },
  { from: "them", text: "Okay, I'm installing the passcode pad for our app tonight." },
];

export default function Demo(p: Record<string, unknown>) {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-col items-center gap-3">
      <ChatThread key={run} {...p} messages={MESSAGES} />
      <button type="button" onClick={() => setRun((r) => r + 1)} className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
        Replay
      </button>
    </div>
  );
}
