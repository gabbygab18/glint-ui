import type { Meta } from "../../types";

export default {
  name: "Slant Menu",
  category: "components",
  description: "A full-screen menu that cuts in on a diagonal: a thin accent band leads the wipe from one corner, the panel follows, and the links step down like a staircase, each sliding in along the same slant and leaning over on hover.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "items", type: "node", description: "Array of { label, href }." },
    { name: "socials", type: "node", description: "Small links along the bottom of the panel." },
    { name: "logo", type: "node", description: "Brand shown at the top left." },
    { name: "from", type: "select", options: ["top-right", "top-left"], default: "top-right", description: "Corner the diagonal wipe starts from." },
    { name: "accentColor", type: "color", default: "#c6ff3d", description: "Color of the band that leads the wipe and the hover arrows." },
    { name: "step", type: "number", min: 0, max: 80, step: 2, default: 28, description: "How far each link steps in from the one above, in px." },
    { name: "position", type: "select", options: ["fixed", "absolute"], default: "fixed", control: false, description: "`absolute` renders inside the nearest positioned parent." },
    { name: "defaultOpen", type: "boolean", default: false, control: false, description: "Start open." },
    { name: "onOpenChange", type: "node", description: "(open: boolean) => void" },
  ],
  usage: `<SlantMenu
  logo={<span>north/</span>}
  items={[
    { label: "Work", href: "/work" },
    { label: "Studio", href: "/studio" },
    { label: "Contact", href: "/contact" },
  ]}
/>`,
} satisfies Meta;
