import type { Meta } from "../../types";

export default {
  name: "Crumb Fold",
  category: "primitives",
  description: "Breadcrumbs that fold their middle into \"…\" when the trail is long. Click the dots and the hidden crumbs slide out one by one; a soft highlight glides from crumb to crumb as you hover.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "visible", type: "number", min: 2, max: 6, step: 1, default: 3, description: "Crumbs kept when folded: the first plus the last few." },
    { name: "items", type: "node", description: "Array of { label, href? }; the last is the current page." },
  ],
  usage: `<CrumbFold items={[{ label: "Home", href: "/" }, { label: "Projects", href: "/projects" }, { label: "Glint" }]} />`,
} satisfies Meta;
