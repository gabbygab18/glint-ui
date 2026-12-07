import type { Meta } from "../../types";

export default {
  name: "Rank Shift",
  category: "components",
  description: "A live leaderboard. When scores change, rows slide to their new places, scores count up, bars stretch, and a small ▲/▼ badge shows how many places each row moved. Call out your own row.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "title", type: "string", default: "Leaderboard", description: "Heading." },
    { name: "limit", type: "number", min: 3, max: 10, step: 1, default: 8, description: "Most rows shown." },
    { name: "rows", type: "node", description: "Array of { id, name, score }; order doesn't matter." },
    { name: "highlightId", type: "node", description: "Row to call out, e.g. the current user." },
  ],
  usage: `<RankShift rows={players} highlightId={me.id} />`,
} satisfies Meta;
