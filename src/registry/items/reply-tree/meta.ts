import type { Meta } from "../../types";

export default {
  name: "Reply Tree",
  category: "components",
  description: "A threaded discussion. Click the line beside replies to fold the whole branch into a \"3 more replies\" pill, vote with a count that rolls, and reply in place: the box opens under the comment and your reply slides into the thread with a brief glow.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "you", type: "string", default: "You", description: "Name shown on replies written here." },
    { name: "maxDepth", type: "number", min: 0, max: 6, step: 1, default: 3, description: "Deepest level that still shows Reply." },
    { name: "comments", type: "node", description: "Array of { id, author, time, text, votes?, replies? }." },
    { name: "onReply", type: "node", description: "(parentId, text) => void." },
  ],
  usage: `<ReplyTree
  comments={[{ id: "1", author: "Mara", time: "2h", text: "Shipped it!", votes: 24, replies: [{ id: "2", author: "Theo", time: "1h", text: "Huge." }] }]}
  onReply={(parentId, text) => saveReply(parentId, text)}
/>`,
} satisfies Meta;
