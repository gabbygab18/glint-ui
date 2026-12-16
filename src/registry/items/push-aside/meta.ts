import type { Meta } from "../../types";

export default {
  name: "Push Aside",
  category: "components",
  description: "A menu that lives behind the page: opening pushes the whole page aside, shrinking and rounding it into a card, while the links slide out from under it one by one. Tap the page or press Escape to slide it back.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "items", type: "node", description: "Array of { label, href, icon? }." },
    { name: "children", type: "node", description: "The page that slides aside." },
    { name: "active", type: "string", control: false, description: "href of the current page, highlighted in the menu." },
    { name: "header", type: "node", description: "Shown at the top of the menu." },
    { name: "footer", type: "node", description: "Shown at the bottom of the menu." },
    { name: "side", type: "select", options: ["left", "right"], default: "left", description: "Side the menu sits on." },
    { name: "width", type: "number", min: 180, max: 340, step: 4, default: 240, description: "Width of the menu in px." },
    { name: "scale", type: "number", min: 0.7, max: 1, step: 0.01, default: 0.88, description: "How small the page gets while pushed aside." },
    { name: "radius", type: "number", min: 0, max: 48, step: 1, default: 24, description: "Corner radius of the pushed page in px." },
    { name: "defaultOpen", type: "boolean", default: false, control: false, description: "Start open." },
    { name: "onOpenChange", type: "node", description: "(open: boolean) => void" },
  ],
  usage: `<PushAside
  className="h-dvh"
  active="/"
  items={[
    { label: "Home", href: "/" },
    { label: "Projects", href: "/projects" },
    { label: "Settings", href: "/settings" },
  ]}
>
  <main className="p-6 pt-20">Your page</main>
</PushAside>`,
} satisfies Meta;
