import type { Meta } from "../../types";

export default {
  name: "Trend Scrub",
  category: "components",
  description: "A stat card with a line chart you can scrub. Hover or drag along it and a dot rides the line while the big number and the change roll to that day; new data redraws the line in place. Arrow keys step through the points.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "height", type: "number", min: 80, max: 260, step: 10, default: 140, description: "Chart height in pixels." },
    { name: "decimals", type: "number", min: 0, max: 2, step: 1, default: 0, description: "Digits after the decimal point." },
    { name: "color", type: "color", default: "#a3e635", description: "Line and fill color." },
    { name: "data", type: "node", description: "Array of { label, value }." },
    { name: "prefix", type: "node", description: 'Put before numbers, e.g. "$".' },
    { name: "suffix", type: "node", description: 'Put after numbers, e.g. "%".' },
    { name: "title", type: "node", description: "Caption above the number." },
  ],
  usage: `<TrendScrub title="Revenue" prefix="$" data={[{ label: "Nov 1", value: 1820 }, { label: "Nov 2", value: 1904 }]} />`,
} satisfies Meta;
