import type { Meta } from "../../types";

export default {
  name: "Float Pane",
  category: "components",
  description: "A little desktop window. Drag it by the title bar, resize it from the corner, double-click or press green to fill its area, or minimize it into a pill and bring it back. Arrow keys on the title bar nudge it.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "title", type: "string", default: "Notes.md", description: "Window title." },
    { name: "minWidth", type: "number", min: 120, max: 400, step: 10, default: 200, description: "Smallest width when resizing." },
    { name: "minHeight", type: "number", min: 80, max: 300, step: 10, default: 120, description: "Smallest height when resizing." },
    { name: "bounds", type: "node", description: "Ref to the positioned element the window stays inside." },
    { name: "children", type: "node", description: "Window content." },
    { name: "defaultX", type: "node", description: "Starting position and size: defaultX, defaultY, defaultWidth, defaultHeight." },
  ],
  usage: `const desk = useRef(null);

<div ref={desk} className="relative h-96">
  <FloatPane bounds={desk} title="Notes.md">…</FloatPane>
</div>`,
} satisfies Meta;
