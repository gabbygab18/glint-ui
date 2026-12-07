import type { Meta } from "../../types";

export default {
  name: "At Mention",
  category: "primitives",
  description: "A message box with @mentions. Type @ and a people list pops up right at the caret, filtered as you type; arrows and Enter or Tab insert a name, and mentions get a soft highlight behind the text.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "placeholder", type: "string", default: "Write a message… type @ to mention", description: "Placeholder text." },
    { name: "rows", type: "number", min: 2, max: 10, step: 1, default: 4, description: "Visible lines." },
    { name: "people", type: "node", description: "Array of { id, name, handle? }." },
    { name: "defaultValue", type: "node", description: "Starting text." },
    { name: "onChange", type: "node", description: "(value, mentionIds) => void." },
  ],
  usage: `<AtMention people={team} onChange={(text, ids) => setDraft({ text, notify: ids })} />`,
} satisfies Meta;
