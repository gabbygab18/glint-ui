import type { Meta } from "../../types";

export default {
  name: "Inbox Bell",
  category: "components",
  description: "A notification bell whose unread badge pops and whose bell rings when new items arrive. It opens an inbox where you can mark items read one by one or all at once. Esc and outside clicks close it.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "defaultOpen", type: "boolean", default: true, description: "Start with the inbox open." },
    { name: "align", type: "select", options: ["right", "left"], default: "right", description: "Which edge the panel lines up with." },
    { name: "items", type: "node", description: "Array of { id, title, body?, time?, read? }." },
    { name: "onRead", type: "node", description: "(ids) => void, the ids just marked read." },
  ],
  usage: `<InboxBell items={notifications} onRead={(ids) => markRead(ids)} />`,
} satisfies Meta;
