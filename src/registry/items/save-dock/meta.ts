import type { Meta } from "../../types";

export default {
  name: "Save Dock",
  category: "components",
  description: "A floating \"unsaved changes\" bar. It rises when the form is dirty, shakes with a red flash when someone tries to leave, shows a spinner while saving and draws a tick when it's done.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "message", type: "string", default: "You have unsaved changes", description: "Text on the bar." },
    { name: "position", type: "select", options: ["absolute", "fixed"], default: "absolute", description: "Viewport bottom, or inside a positioned parent." },
    { name: "dirty", type: "node", description: "Whether there are unsaved changes." },
    { name: "onSave", type: "node", description: "() => void | Promise<void>; a promise shows a spinner." },
    { name: "onReset", type: "node", description: "() => void to throw the changes away." },
    { name: "attention", type: "node", description: "Bump this number to shake the bar." },
  ],
  usage: `<SaveDock dirty={isDirty} onSave={save} onReset={reset} attention={leaveAttempts} />`,
} satisfies Meta;
