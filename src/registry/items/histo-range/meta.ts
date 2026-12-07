import type { Meta } from "../../types";

export default {
  name: "Histo Range",
  category: "primitives",
  description: "A two-handle range slider on top of a histogram of your data. Bars inside the range light up and the label counts the results it keeps. Click the track to move the nearest handle; full keyboard support.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "label", type: "string", default: "Price", description: "Label before the values." },
    { name: "bins", type: "number", min: 8, max: 64, step: 1, default: 32, description: "Number of histogram bars." },
    { name: "step", type: "number", min: 1, max: 50, step: 1, default: 5, description: "Value step." },
    { name: "data", type: "node", description: "Array of numbers the histogram is built from." },
    { name: "defaultValue", type: "node", description: "[low, high] to start with." },
    { name: "onChange", type: "node", description: "(range, count) => void." },
    { name: "format", type: "node", description: "(n) => string for labels." },
  ],
  usage: `<HistoRange data={prices} step={5} label="Price" format={(n) => \`$\${n}\`} onChange={([lo, hi]) => filter(lo, hi)} />`,
} satisfies Meta;
