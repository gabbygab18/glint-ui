import type { Meta } from "../../types";

export default {
  name: "Consent Sheet",
  category: "components",
  description: "A privacy consent sheet that springs up from the bottom with Accept, Reject and Customize. Customize unfolds per-category switches; required ones stay on. Can remember the choice per browser.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "title", type: "string", default: "We value your privacy", description: "Heading." },
    { name: "message", type: "string", default: "We use cookies to run this site and, with your permission, to understand how it is used.", description: "Body text." },
    { name: "storageKey", type: "node", description: "Remember the choice in localStorage under this key." },
    { name: "categories", type: "node", description: "Array of { id, label, description, required? }." },
    { name: "onDecide", type: "node", description: "(choice) => void, e.g. { necessary: true, analytics: false }." },
  ],
  usage: `<ConsentSheet storageKey="consent" onDecide={(c) => c.analytics && loadAnalytics()} />`,
} satisfies Meta;
