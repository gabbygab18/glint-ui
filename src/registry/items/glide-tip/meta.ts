import type { Meta } from "../../types";

export default {
  name: "Glide Tip",
  category: "micro-interactions",
  description: "A toolbar with one shared tooltip that glides from button to button instead of blinking out and back. The first tip waits a moment; after that, moving along the row slides it over and swaps the text in the direction you moved. Works with focus and arrow keys.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "delay", type: "number", min: 0, max: 1200, step: 50, default: 450, description: "Wait before the first tip, in ms." },
    { name: "placement", type: "select", options: ["top", "bottom"], default: "top", description: "Tip above or below the bar." },
    { name: "items", type: "node", description: "Array of { label, icon, shortcut?, onClick?, pressed? }." },
  ],
  usage: `<GlideTip
  items={[
    { label: "Bold", icon: <Bold />, shortcut: "⌘B", pressed: bold, onClick: toggleBold },
    { label: "Italic", icon: <Italic />, shortcut: "⌘I" },
    { label: "Link", icon: <Link />, shortcut: "⌘K" },
  ]}
/>`,
} satisfies Meta;
