import type { Meta } from "../../types";

export default {
  name: "Line Menu",
  category: "components",
  description: "A hamburger whose three lines become the menu: opening stretches each line out into a full row, the labels fade in on top, and closing pulls them back into the icon. Arrow keys and Escape work.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "items", type: "node", description: "Array of { label, href }." },
    { name: "width", type: "number", min: 160, max: 360, step: 4, default: 240, description: "Width of the open menu in px." },
    { name: "rowHeight", type: "number", min: 32, max: 64, step: 2, default: 44, description: "Height of each row in px." },
    { name: "align", type: "select", options: ["left", "right"], default: "left", description: "Side the rows grow toward from the button." },
    { name: "stagger", type: "number", min: 0, max: 0.15, step: 0.005, default: 0.045, description: "Seconds between rows." },
    { name: "defaultOpen", type: "boolean", default: false, control: false, description: "Start open." },
    { name: "onOpenChange", type: "node", description: "(open: boolean) => void" },
  ],
  usage: `<LineMenu
  items={[
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
    { label: "Journal", href: "/journal" },
    { label: "Contact", href: "/contact" },
  ]}
/>`,
} satisfies Meta;
