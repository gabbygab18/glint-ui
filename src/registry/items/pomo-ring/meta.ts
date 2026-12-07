import type { Meta } from "../../types";

export default {
  name: "Pomo Ring",
  category: "widgets",
  description: "A focus timer. The ring drains as the minutes run, focus and break hand over with a soft chime, and a dot fills for each finished session. Start, pause, skip and reset; it keeps time even in a background tab.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "focus", type: "number", min: 1, max: 60, step: 1, default: 25, description: "Focus length in minutes." },
    { name: "rest", type: "number", min: 1, max: 30, step: 1, default: 5, description: "Break length in minutes." },
    { name: "sessions", type: "number", min: 1, max: 8, step: 1, default: 4, description: "Focus sessions per round." },
    { name: "autoContinue", type: "boolean", default: true, description: "Start the next phase by itself." },
    { name: "sound", type: "boolean", default: true, description: "Chime when a phase ends." },
    { name: "size", type: "number", min: 140, max: 320, step: 10, default: 220, description: "Ring diameter in pixels." },
    { name: "onPhaseEnd", type: "node", description: '(phase: "focus" | "rest") => void.' },
  ],
  usage: `<PomoRing focus={25} rest={5} onPhaseEnd={(p) => p === "focus" && logSession()} />`,
} satisfies Meta;
