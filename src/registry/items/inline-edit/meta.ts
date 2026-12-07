import type { Meta } from "../../types";

export default {
  name: "Inline Edit",
  category: "primitives",
  description: "Text you click to edit in place. The input takes the text's exact font so nothing jumps; Enter or clicking away saves with a quick highlight and tick, Esc cancels, and invalid input shakes with the reason underneath.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "label", type: "string", default: "Name", description: "Field name for screen readers." },
    { name: "placeholder", type: "string", default: "Empty", description: "Shown when there's no text." },
    { name: "defaultValue", type: "node", description: "Starting text." },
    { name: "onSave", type: "node", description: "(value) => void | Promise; throw to keep editing." },
    { name: "validate", type: "node", description: "(value) => error message | null." },
    { name: "textClassName", type: "node", description: "Classes for the text; the input copies them." },
  ],
  usage: `<InlineEdit label="Name" defaultValue="Rio Santos" textClassName="text-2xl font-bold" onSave={(v) => api.rename(v)} />`,
} satisfies Meta;
