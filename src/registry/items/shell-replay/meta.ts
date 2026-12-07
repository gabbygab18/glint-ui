import type { Meta } from "../../types";

export default {
  name: "Shell Replay",
  category: "components",
  description: "A terminal window that plays a session when it scrolls into view: commands type out with a blinking caret and their output prints after them. Copy grabs just the commands, Replay starts over.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "title", type: "string", default: "glint-app — zsh", description: "Window title." },
    { name: "prompt", type: "string", default: "$", description: "Prompt before each command." },
    { name: "speed", type: "number", min: 8, max: 120, step: 4, default: 32, description: "Typing speed, characters per second." },
    { name: "loop", type: "boolean", default: false, description: "Start over after finishing." },
    { name: "lines", type: "node", description: 'Array of { type: "cmd", text } | { type: "out", text, tone? }.' },
    { name: "onDone", type: "node", description: "() => void when the session finishes." },
  ],
  usage: `<ShellReplay
  lines={[
    { type: "cmd", text: "npm i motion" },
    { type: "out", text: "added 1 package", tone: "success" },
  ]}
/>`,
} satisfies Meta;
