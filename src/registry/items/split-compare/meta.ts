import type { Meta } from "../../types";

export default {
  name: "Split Compare",
  category: "components",
  description: "A before/after comparison: drag anywhere to slide the divider, or focus the handle and use the arrow keys, Home and End. Works with images, video or any content.",
  isNew: true,
  props: [
    { name: "initial", type: "number", min: 0, max: 100, step: 1, default: 50, description: "Starting divider position, in %." },
    { name: "beforeLabel", type: "string", default: "Before", description: "Left label." },
    { name: "afterLabel", type: "string", default: "After", description: "Right label." },
    { name: "before", type: "node", description: "Content on the left." },
    { name: "after", type: "node", description: "Content on the right." },
  ],
  usage: `<SplitCompare
  before={<img src="/raw.jpg" alt="Raw" />}
  after={<img src="/edited.jpg" alt="Edited" />}
/>`,
} satisfies Meta;
