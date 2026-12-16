import type { Meta } from "../../types";

export default {
  name: "Curtain Drop",
  category: "components",
  description: "A menu that drops in like a row of curtains: one tall column per section falls from the top in turn and settles with a small bounce, its picture easing in as it lands. The column under the pointer widens while the rest make room, and in a narrow space the columns become rows.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "items", type: "node", description: "Array of { label, href, description?, image?, color? }." },
    { name: "logo", type: "node", description: "Brand shown at the top left." },
    { name: "colors", type: "list", default: ["#4338ca", "#0f766e", "#b45309", "#27272a"], description: "Column colors, used in turn for items without their own." },
    { name: "stagger", type: "number", min: 0, max: 0.25, step: 0.01, default: 0.07, description: "Seconds between each column dropping." },
    { name: "grow", type: "number", min: 1, max: 3, step: 0.1, default: 1.5, description: "How much wider the hovered column gets." },
    { name: "position", type: "select", options: ["fixed", "absolute"], default: "fixed", control: false, description: "`absolute` renders inside the nearest positioned parent." },
    { name: "defaultOpen", type: "boolean", default: false, control: false, description: "Start open." },
    { name: "onOpenChange", type: "node", description: "(open: boolean) => void" },
  ],
  usage: `<CurtainDrop
  logo={<span>harbor</span>}
  items={[
    { label: "Coastal", href: "/coastal", description: "Homes by the water.", image: "/img/coast.jpg" },
    { label: "Forest", href: "/forest", description: "Cabins among the trees.", image: "/img/forest.jpg" },
    { label: "City", href: "/city", description: "Lofts near everything.", image: "/img/city.jpg" },
  ]}
/>`,
} satisfies Meta;
