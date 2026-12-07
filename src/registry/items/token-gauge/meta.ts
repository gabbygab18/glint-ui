import type { Meta } from "../../types";

export default {
  name: "Token Gauge",
  category: "components",
  description: "A context-window meter for AI chats. A ring split by what fills the context (system, tools, files, chat) springs to each new value, turns amber then red as it fills, and a legend picks out each slice on hover.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "limit", type: "number", min: 32000, max: 256000, step: 8000, default: 128000, description: "Context window size in tokens." },
    { name: "warnAt", type: "number", min: 0.5, max: 0.95, step: 0.05, default: 0.8, description: "Fraction where it turns amber." },
    { name: "size", type: "number", min: 100, max: 220, step: 10, default: 160, description: "Ring diameter in pixels." },
    { name: "segments", type: "node", description: "Array of { label, tokens, color? }." },
  ],
  usage: `<TokenGauge
  limit={128000}
  segments={[
    { label: "System prompt", tokens: 6200 },
    { label: "Files", tokens: 28600 },
    { label: "Conversation", tokens: 41800 },
  ]}
/>`,
} satisfies Meta;
