import type { Meta } from "../../types";

export default {
  name: "Orbit Steps",
  category: "animations",
  description: "Numbered steps ride around a large arc as you scroll. The panel stays pinned while the arc turns, the step at the front lights up, and its title and text swap in beside it.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "radius", type: "number", min: 160, max: 360, step: 10, default: 240, description: "Radius of the arc in pixels." },
    { name: "spacing", type: "number", min: 14, max: 40, step: 1, default: 26, description: "Degrees between steps." },
    { name: "height", type: "string", default: "24rem", description: "Pinned panel height (match the scrolling box)." },
    { name: "steps", type: "node", description: "Array of { title, body? }." },
    { name: "container", type: "node", description: "Ref to the scrolling element; the window when empty." },
  ],
  usage: `<OrbitSteps steps={[{ title: "Pick", body: "Browse the gallery." }, { title: "Ship", body: "Make it yours." }]} />`,
} satisfies Meta;
