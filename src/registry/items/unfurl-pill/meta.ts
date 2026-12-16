import type { Meta } from "../../types";

export default {
  name: "Unfurl Pill",
  category: "components",
  description: "A small pill that only says where you are. Opening unrolls it sideways into the full row of links, which fan out from the middle; picking one rolls it back up and the new page's name rolls into place.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "items", type: "node", description: "Array of { label, href }." },
    { name: "logo", type: "node", description: "Small mark at the start of the pill." },
    { name: "openOn", type: "select", options: ["click", "hover"], default: "click", description: "Open on click, or while the pointer is over the pill." },
    { name: "value", type: "string", control: false, description: "Controlled href of the current page." },
    { name: "defaultValue", type: "string", control: false, description: "Initially current href." },
    { name: "onChange", type: "node", description: "(href: string) => void" },
  ],
  usage: `<UnfurlPill
  logo={<Logo />}
  items={[
    { label: "Overview", href: "/" },
    { label: "Pricing", href: "/pricing" },
    { label: "Docs", href: "/docs" },
    { label: "Blog", href: "/blog" },
  ]}
/>`,
} satisfies Meta;
