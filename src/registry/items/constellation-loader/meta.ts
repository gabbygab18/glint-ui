import type { Meta } from "../../types";

export default {
  name: "Constellation Loader",
  category: "micro-interactions",
  description: "A loading mark of drifting points that link up whenever they come close, so the mesh keeps rewiring itself. Canvas 2D, pauses offscreen, still frame under reduced motion.",
  isNew: true,
  props: [
    { name: "size", type: "number", min: 24, max: 240, step: 4, default: 96, description: "Size in px." },
    { name: "points", type: "number", min: 4, max: 30, step: 1, default: 12, description: "Number of points." },
    { name: "color", type: "color", default: "#d9ff6b", description: "Point and line color." },
    { name: "speed", type: "number", min: 0.2, max: 3, step: 0.1, default: 1, description: "Speed multiplier." },
    { name: "label", type: "string", default: "Loading", description: "Screen reader text." },
  ],
  usage: `<ConstellationLoader size={64} />`,
} satisfies Meta;
