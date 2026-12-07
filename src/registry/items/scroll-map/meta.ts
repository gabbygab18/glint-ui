import type { Meta } from "../../types";

export default {
  name: "Scroll Map",
  category: "components",
  description: "A minimap for a long scrolling area. Each section is a block scaled to its real length, a window shows what's on screen, and you drag the window or click anywhere to travel. The section you're reading lights up; arrow keys and Page Up/Down work on the map.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "height", type: "number", min: 160, max: 400, step: 10, default: 318, description: "Map height in pixels." },
    { name: "container", type: "node", description: "Ref to the scrolling element." },
    { name: "sections", type: "node", description: "Array of { id, label, color? }; id matches a section inside the container." },
  ],
  usage: `const doc = useRef(null);

<div ref={doc} className="h-96 overflow-y-auto">…sections with ids…</div>
<ScrollMap container={doc} sections={[{ id: "intro", label: "Intro" }, { id: "faq", label: "FAQ" }]} />`,
} satisfies Meta;
