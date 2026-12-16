import type { Meta } from "../../types";

export default {
  name: "Layer Drawer",
  category: "components",
  description: "A drawer where every submenu lands as a new layer on top of the last. Covered layers stay in view, pushed back, dimmed and fanned out at the edge, so you see how deep you are and can tap one to jump back. Escape steps back a layer.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "items", type: "node", description: "Tree of { label, href?, hint?, children? }." },
    { name: "title", type: "string", default: "Menu", description: "Heading of the first layer." },
    { name: "triggerLabel", type: "string", default: "Menu", description: "Label of the button that opens the drawer." },
    { name: "side", type: "select", options: ["right", "left"], default: "right", description: "Edge the drawer slides in from." },
    { name: "width", type: "number", min: 240, max: 420, step: 4, default: 320, description: "Layer width in px." },
    { name: "peek", type: "number", min: 6, max: 32, step: 1, default: 16, description: "How far each covered layer peeks out, in px." },
    { name: "position", type: "select", options: ["fixed", "absolute"], default: "fixed", control: false, description: "`absolute` renders inside the nearest positioned parent." },
    { name: "defaultOpen", type: "boolean", default: false, control: false, description: "Start open." },
    { name: "onOpenChange", type: "node", description: "(open: boolean) => void" },
  ],
  usage: `<LayerDrawer
  title="Shop"
  items={[
    {
      label: "Women",
      children: [
        { label: "Shoes", children: [{ label: "Sneakers", href: "/w/sneakers" }] },
        { label: "Jackets", href: "/w/jackets" },
      ],
    },
    { label: "Sale", href: "/sale" },
  ]}
/>`,
} satisfies Meta;
