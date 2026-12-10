import type { Meta } from "../../types";

export default {
  name: "Slice Donut",
  category: "components",
  description: "A donut chart you can poke at. Pointing at a slice or its legend row lifts it out and puts its number in the middle; switching a row off folds that slice away while the rest re-share the ring and the total counts to its new value.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "size", type: "number", min: 140, max: 320, step: 10, default: 220, description: "Chart size in pixels." },
    { name: "thickness", type: "number", min: 10, max: 48, step: 2, default: 26, description: "Ring thickness in pixels." },
    { name: "prefix", type: "string", default: "$", description: "Put before numbers." },
    { name: "totalLabel", type: "string", default: "Spent", description: "Center caption when nothing is highlighted." },
    { name: "data", type: "node", description: "Array of { label, value, color? }." },
  ],
  usage: `<SliceDonut
  prefix="$"
  data={[
    { label: "Rent", value: 1450 },
    { label: "Groceries", value: 520 },
    { label: "Savings", value: 600, color: "#34d399" },
  ]}
/>`,
} satisfies Meta;
