import type { Meta } from "../../types";

export default {
  name: "Folio Drawer",
  category: "components",
  description: "An editorial drawer set like a book's contents page: big serif links rise out of their own baselines, a hairline rule draws down the edge, and hovering a link dims the rest, slants it into italic and prints its note in the caption below.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "items", type: "node", description: "Array of { label, href, note? }." },
    { name: "title", type: "string", default: "Contents", description: "Small heading at the top of the drawer." },
    { name: "triggerLabel", type: "string", default: "Index", description: "Label of the button that opens the drawer." },
    { name: "footer", type: "node", description: "Shown under the caption, e.g. an address." },
    { name: "side", type: "select", options: ["left", "right"], default: "left", description: "Edge the drawer slides in from." },
    { name: "width", type: "number", min: 320, max: 720, step: 10, default: 520, description: "Drawer width in px." },
    { name: "numbered", type: "boolean", default: true, description: "Show i, ii, iii… next to each link." },
    { name: "position", type: "select", options: ["fixed", "absolute"], default: "fixed", control: false, description: "`absolute` renders inside the nearest positioned parent." },
    { name: "defaultOpen", type: "boolean", default: false, control: false, description: "Start open." },
    { name: "onOpenChange", type: "node", description: "(open: boolean) => void" },
  ],
  usage: `<FolioDrawer
  items={[
    { label: "Projects", href: "/projects", note: "Selected work, 2019 to now." },
    { label: "Studio", href: "/studio", note: "Who we are and how we work." },
    { label: "Journal", href: "/journal", note: "Notes from the desk." },
    { label: "Contact", href: "/contact", note: "Say hello." },
  ]}
/>`,
} satisfies Meta;
