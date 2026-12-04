import type { Meta } from "../../types";

export default {
  name: "Poll Card",
  category: "widgets",
  description: "A one-tap poll: after voting, each bar grows to its share (your vote included), the percentages count up, the leader is highlighted and your pick gets a check. Results are announced to screen readers.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "question", type: "node", description: "The question." },
    { name: "options", type: "node", description: "Array of { label, votes } (votes before this visitor's)." },
    { name: "onVote", type: "node", description: "(index) => void, save the vote." },
  ],
  usage: `<PollCard
  question="Which effect should we build next?"
  options={[{ label: "Liquid glass", votes: 128 }, { label: "Particle text", votes: 61 }]}
  onVote={(i) => saveVote(i)}
/>`,
} satisfies Meta;
