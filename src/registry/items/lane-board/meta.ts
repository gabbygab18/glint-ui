import type { Meta } from "../../types";

export default {
  name: "Lane Board",
  category: "components",
  description: "A small kanban board. Drag a card and it lifts and tilts while the other cards spring out of the way; drop it and it settles into the gap. Keyboard: arrow keys move a focused card between lanes and up or down.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "lanes", type: "node", description: "Array of { id, title }." },
    { name: "cards", type: "node", description: "Array of { id, title, lane, tag? }." },
    { name: "onMove", type: "node", description: "(cardId, laneId, index) => void after each move." },
  ],
  usage: `<LaneBoard
  lanes={[{ id: "todo", title: "To do" }, { id: "done", title: "Done" }]}
  cards={[{ id: "1", title: "Write docs", lane: "todo" }]}
  onMove={(id, lane, index) => save(id, lane, index)}
/>`,
} satisfies Meta;
