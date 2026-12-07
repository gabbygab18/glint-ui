import type { Meta } from "../../types";

export default {
  name: "Star Rate",
  category: "micro-interactions",
  description: "A star rating with half stars. Hover previews the score and its word, a click sets it with a pop and a small burst, and clicking the same score clears it. Arrow keys, Home/End and number keys work.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "max", type: "number", min: 3, max: 10, step: 1, default: 5, description: "Number of stars." },
    { name: "half", type: "boolean", default: true, description: "Allow half stars." },
    { name: "size", type: "number", min: 16, max: 48, step: 2, default: 28, description: "Star size in pixels." },
    { name: "readOnly", type: "boolean", default: false, description: "Show the rating without letting it change." },
    { name: "labels", type: "list", default: ["Awful", "Meh", "Okay", "Good", "Loved it"], description: "A word for each whole star." },
    { name: "defaultValue", type: "node", description: "Starting rating." },
    { name: "onChange", type: "node", description: "(value) => void." },
  ],
  usage: `<StarRate defaultValue={4} onChange={(v) => saveRating(v)} />`,
} satisfies Meta;
