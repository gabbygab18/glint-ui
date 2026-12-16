import type { Meta } from "../../types";

export default {
  name: "Hop Bar",
  category: "components",
  description: "A tab bar whose highlight is a ball that hops to the tab you pick: it stretches on take-off, arcs higher the further it goes, squashes on landing, and its shadow shrinks and grows along the bar.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "items", type: "node", description: "Array of { id, label, icon }." },
    { name: "hop", type: "number", min: 8, max: 60, step: 1, default: 26, description: "Jump height in px; further hops go higher, up to twice this." },
    { name: "duration", type: "number", min: 0.2, max: 1.2, step: 0.05, default: 0.5, description: "Seconds one hop takes." },
    { name: "color", type: "color", default: "#c6ff3d", description: "Ball color." },
    { name: "showLabels", type: "boolean", default: true, description: "Show each tab's label under its icon." },
    { name: "value", type: "string", control: false, description: "Controlled active id." },
    { name: "defaultValue", type: "string", control: false, description: "Initially active id." },
    { name: "onChange", type: "node", description: "(id: string) => void" },
  ],
  usage: `<HopBar
  items={[
    { id: "home", label: "Home", icon: <HomeIcon /> },
    { id: "search", label: "Search", icon: <SearchIcon /> },
    { id: "saved", label: "Saved", icon: <HeartIcon /> },
    { id: "me", label: "Me", icon: <UserIcon /> },
  ]}
/>`,
} satisfies Meta;
