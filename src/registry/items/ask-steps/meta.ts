import type { Meta } from "../../types";

export default {
  name: "Ask Steps",
  category: "components",
  description: "A short question flow, one question at a time. Pick one or several options, write your own under \"Other\", or skip; questions slide in the direction you move and the bar fills. Number keys pick options.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "skippable", type: "boolean", default: true, description: "Show a Skip button." },
    { name: "questions", type: "node", description: "Array of { id, title, options, multi?, other? }." },
    { name: "onDone", type: "node", description: "(answers) => void, e.g. { role: [\"Web apps\"] }." },
  ],
  usage: `<AskSteps
  questions={[
    { id: "role", title: "What do you build?", options: ["Sites", "Apps"], other: true },
    { id: "stack", title: "Your stack?", options: ["Next.js", "Vite"], multi: true },
  ]}
  onDone={(answers) => save(answers)}
/>`,
} satisfies Meta;
