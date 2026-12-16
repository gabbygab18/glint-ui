import type { Meta } from "../../types";

export default {
  name: "Shove Nav",
  category: "components",
  description: "A menu that opens by shoving the page down: the bar stays put, the page slides down by exactly the menu's height with rounded top corners, and the link groups underneath fall into place one column after another. Tap the page or press Escape to pull it back.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "groups", type: "node", description: "Array of { title, links: { label, href, hint? }[] }." },
    { name: "children", type: "node", description: "The page that gets pushed down." },
    { name: "logo", type: "node", description: "Brand shown at the left of the bar." },
    { name: "triggerLabel", type: "string", default: "Menu", description: "Label of the menu button." },
    { name: "radius", type: "number", min: 0, max: 40, step: 1, default: 20, description: "Corner radius of the pushed page in px." },
    { name: "defaultOpen", type: "boolean", default: false, control: false, description: "Start open." },
    { name: "onOpenChange", type: "node", description: "(open: boolean) => void" },
  ],
  usage: `<ShoveNav
  className="h-dvh"
  logo={<span>ledger</span>}
  groups={[
    { title: "Product", links: [{ label: "Invoices", href: "/invoices" }, { label: "Payroll", href: "/payroll" }] },
    { title: "Company", links: [{ label: "About", href: "/about" }, { label: "Careers", href: "/careers" }] },
  ]}
>
  <main className="p-6">Your page</main>
</ShoveNav>`,
} satisfies Meta;
