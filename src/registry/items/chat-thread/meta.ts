import type { Meta } from "../../types";

export default {
  name: "Chat Thread",
  category: "components",
  description: "A conversation that plays itself: typing dots show for as long as the message would take to type, then each bubble pops in from its corner and the thread scrolls along. Starts when in view.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "typingSpeed", type: "number", min: 8, max: 80, step: 2, default: 28, description: "The other side's typing speed, in characters per second." },
    { name: "replyDelay", type: "number", min: 0.1, max: 2, step: 0.1, default: 0.6, description: "Pause before each of your own messages, in seconds." },
    { name: "messages", type: "node", description: 'Array of { from: "me" | "them", text }.' },
    { name: "onDone", type: "node", description: "() => void after the last message." },
  ],
  usage: `<ChatThread
  messages={[
    { from: "them", text: "Did the release go out?" },
    { from: "me", text: "Just shipped it!" },
  ]}
/>`,
} satisfies Meta;
