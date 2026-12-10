import type { Meta } from "../../types";

export default {
  name: "Grid List",
  category: "components",
  description: "The same items as a grid or a list. Switching views reshuffles every thumbnail and title to its new spot in one smooth move instead of a jump, so your eye never loses its place.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "defaultView", type: "select", options: ["grid", "list"], default: "grid", description: "View on first render." },
    { name: "tileWidth", type: "number", min: 90, max: 200, step: 10, default: 120, description: "Smallest grid tile width in pixels." },
    { name: "items", type: "node", description: "Array of { id, title, subtitle?, meta?, image?, background?, mark? }." },
    { name: "onViewChange", type: "node", description: '(view: "grid" | "list") => void.' },
  ],
  usage: `<GridList
  items={[
    { id: "1", title: "Moss Study", subtitle: "Ana Cruz", meta: "2.4 MB", image: "/moss.jpg" },
    { id: "2", title: "Night Ferry", subtitle: "Leo Park", meta: "5.1 MB", image: "/ferry.jpg" },
  ]}
/>`,
} satisfies Meta;
