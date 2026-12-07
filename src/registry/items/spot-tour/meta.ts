import type { Meta } from "../../types";

export default {
  name: "Spot Tour",
  category: "components",
  description: "A guided product tour. The page dims and a spotlight glides from one element to the next, with a step card that places itself above or below the target. Next, Back, Skip, arrow keys and Esc all work.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "padding", type: "number", min: 0, max: 24, step: 1, default: 8, description: "Space around the spotlighted element." },
    { name: "position", type: "select", options: ["fixed", "absolute"], default: "absolute", description: "Cover the page, or stay inside a positioned parent." },
    { name: "steps", type: "node", description: "Array of { target (CSS selector), title, body? }." },
    { name: "open", type: "node", description: "Whether the tour is showing." },
    { name: "onOpenChange", type: "node", description: "(open) => void." },
    { name: "onFinish", type: "node", description: "() => void after the last step." },
  ],
  usage: `const [open, setOpen] = useState(true);

<SpotTour
  open={open}
  onOpenChange={setOpen}
  steps={[
    { target: "#search", title: "Find anything" },
    { target: "#new", title: "Start a project" },
  ]}
/>`,
} satisfies Meta;
