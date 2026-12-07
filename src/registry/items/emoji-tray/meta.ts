import type { Meta } from "../../types";

export default {
  name: "Emoji Tray",
  category: "components",
  description: "A compact emoji picker. Search by name, jump between categories with a sliding tab marker that follows your scroll, preview what you're on, and find recent picks at the top. Arrow keys move through the grid from the search box.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "columns", type: "number", min: 6, max: 10, step: 1, default: 8, description: "Emoji per row." },
    { name: "recentLimit", type: "number", min: 0, max: 16, step: 1, default: 8, description: "Recent picks to remember." },
    { name: "onPick", type: "node", description: "(emoji: string) => void." },
  ],
  usage: `<EmojiTray onPick={(e) => insertAtCaret(e)} />`,
} satisfies Meta;
