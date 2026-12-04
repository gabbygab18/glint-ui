import type { Meta } from "../../types";

export default {
  name: "Photo Lightbox",
  category: "components",
  description: "A photo grid whose thumbnail grows straight into a full-screen viewer. Move between photos with the arrows, the arrow keys or a swipe; Esc, the close button or the backdrop closes it.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "columns", type: "number", min: 2, max: 5, step: 1, default: 3, description: "Grid columns from the sm breakpoint up." },
    { name: "captions", type: "boolean", default: true, description: "Show each photo's alt text in the viewer." },
    { name: "photos", type: "node", description: "Array of { src, alt }." },
  ],
  usage: `<PhotoLightbox photos={[{ src: "/a.jpg", alt: "Dunes" }, { src: "/b.jpg", alt: "Harbor" }]} />`,
} satisfies Meta;
