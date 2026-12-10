import type { Meta } from "../../types";

export default {
  name: "Morph Select",
  category: "components",
  description: "A select whose button grows into the menu. The box stretches open around the options and the chosen label glides into its row, then it all folds back into the button when you pick. Arrow keys, Home/End, type-to-jump, Enter and Escape work.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "label", type: "string", default: "Office", description: "Label above the field." },
    { name: "placeholder", type: "string", default: "Choose…", description: "Shown when nothing is picked." },
    { name: "options", type: "list", default: ["Amsterdam", "Buenos Aires", "Cebu", "Kyoto", "Lisbon", "Manila", "Nairobi", "Oslo", "Seoul", "Toronto"], description: "Choices." },
    { name: "value", type: "node", description: "Controlled value." },
    { name: "defaultValue", type: "node", description: "Starting value when uncontrolled." },
    { name: "onChange", type: "node", description: "(value: string) => void." },
  ],
  usage: `<MorphSelect label="Office" options={["Kyoto", "Lisbon", "Manila"]} defaultValue="Lisbon" onChange={setOffice} />`,
} satisfies Meta;
