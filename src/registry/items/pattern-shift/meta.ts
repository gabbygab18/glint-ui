import type { Meta } from "../../types";

export default {
  name: "Pattern Shift",
  category: "backgrounds",
  description: "A background grid that can be dots, flowing lines or a triangle mesh, and morphs between them when the mode changes. The points lean away from the cursor. Canvas 2D.",
  isNew: true,
  props: [
    { name: "color", type: "color", default: "#d9ff6b", description: "Pattern color." },
    { name: "gap", type: "number", min: 14, max: 64, step: 2, default: 28, description: "Grid spacing in px." },
    { name: "interactive", type: "boolean", default: true, description: "Push the pattern away from the cursor." },
    { name: "drift", type: "boolean", default: true, description: "Gentle ambient wave." },
    { name: "mode", type: "node", description: '"dots" | "lines" | "mesh". Changing it morphs.' },
  ],
  usage: `<div className="relative h-96">
  <PatternShift mode={mode} />
</div>`,
} satisfies Meta;
