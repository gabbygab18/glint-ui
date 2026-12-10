import type { Meta } from "../../types";

export default {
  name: "Drill Stack",
  category: "components",
  description: "Push-and-pop navigation inside a panel, like a phone's settings. A row slides its page in from the right over the current one, Back slides it away, and the header title and back label drift along. Escape or Alt+Left goes back.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "height", type: "number", min: 260, max: 520, step: 10, default: 380, description: "Panel height in pixels." },
    { name: "root", type: "node", description: "The first page: { title, items?: [{ label, hint?, icon?, page?, onSelect? }], content? }." },
  ],
  usage: `<DrillStack
  root={{
    title: "Settings",
    items: [
      { label: "Wi-Fi", hint: "Home", page: { title: "Wi-Fi", content: <WifiSettings /> } },
      { label: "Display", page: { title: "Display", items: [{ label: "Text size", page: textSizePage }] } },
    ],
  }}
/>`,
} satisfies Meta;
