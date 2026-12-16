import type { Meta } from "../../types";

export default {
  name: "Notch Bar",
  category: "components",
  description: "A bottom tab bar with a notch cut into its top edge. Picking a tab slides the notch over on a spring, and that tab's icon rises out of the bar into a bubble riding the notch while its label settles underneath.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "items", type: "node", description: "Array of { id, label, icon }." },
    { name: "color", type: "color", default: "#c6ff3d", description: "Color of the floating bubble." },
    { name: "iconColor", type: "color", default: "#0b0d0a", description: "Color of the icon inside the bubble." },
    { name: "stiffness", type: "number", min: 80, max: 700, step: 10, default: 320, description: "Spring stiffness of the notch slide." },
    { name: "value", type: "string", control: false, description: "Controlled active id." },
    { name: "defaultValue", type: "string", control: false, description: "Initially active id." },
    { name: "onChange", type: "node", description: "(id: string) => void" },
  ],
  usage: `<NotchBar
  items={[
    { id: "home", label: "Home", icon: <HomeIcon /> },
    { id: "shop", label: "Shop", icon: <BagIcon /> },
    { id: "alerts", label: "Alerts", icon: <BellIcon /> },
    { id: "me", label: "Me", icon: <UserIcon /> },
  ]}
/>`,
} satisfies Meta;
