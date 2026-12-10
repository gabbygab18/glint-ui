import type { Meta } from "../../types";

export default {
  name: "Read More",
  category: "micro-interactions",
  description: "Long text clipped to a few lines with a soft fade. Read more eases the block open to its full height while the fade melts away; Show less folds it back and scrolls you to its top if it went off screen. The button only shows when the text is long enough.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "lines", type: "number", min: 1, max: 8, step: 1, default: 3, description: "Lines shown while collapsed." },
    { name: "moreLabel", type: "string", default: "Read more", description: "Button label to expand." },
    { name: "lessLabel", type: "string", default: "Show less", description: "Button label to collapse." },
    { name: "children", type: "node", description: "The text." },
  ],
  usage: `<ReadMore lines={3}>
  <p>A long description that would take over the page…</p>
</ReadMore>`,
} satisfies Meta;
