import type { Meta } from "../../types";

export default {
  name: "Mull Status",
  category: "micro-interactions",
  description: "A \"the AI is working\" indicator: a soft blob keeps morphing beside status words that swap in place, with a highlight sweeping across the text. Screen readers hear one steady label.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "interval", type: "number", min: 0.8, max: 5, step: 0.1, default: 2, description: "Seconds each word stays." },
    { name: "shimmer", type: "boolean", default: true, description: "Sweep a highlight across the text." },
    { name: "label", type: "string", default: "Working", description: "What screen readers announce." },
    { name: "words", type: "list", default: ["Thinking", "Reading the docs", "Connecting dots", "Weighing options", "Drafting a reply"], description: "Status words to cycle through." },
  ],
  usage: `<MullStatus words={["Thinking", "Searching", "Writing"]} />`,
} satisfies Meta;
