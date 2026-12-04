import type { Meta } from "../../types";

export default {
  name: "Scroll TOC",
  category: "components",
  description: "A table of contents that follows the reader. The current section gets a sliding marker, a progress line fills as you read, and clicking an entry scrolls smoothly to it. Works with the window or any scrolling box.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "title", type: "string", default: "On this page", description: "Heading above the list." },
    { name: "progress", type: "boolean", default: true, description: "Show the reading-progress line." },
    { name: "offset", type: "number", min: 0, max: 240, step: 8, default: 96, description: "How far below the top a section becomes current, in pixels." },
    { name: "items", type: "node", description: "Array of { id, label, depth? }; id matches a section on the page." },
    { name: "root", type: "node", description: "Ref to the scrolling element. The window when empty." },
  ],
  usage: `<ScrollToc items={[{ id: "install", label: "Install" }, { id: "usage", label: "Usage" }]} />`,
} satisfies Meta;
