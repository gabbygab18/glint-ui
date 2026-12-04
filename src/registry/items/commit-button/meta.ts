import type { Meta } from "../../types";

export default {
  name: "Commit Button",
  category: "buttons",
  description: "A save button that shows its own progress: a fill sweeps across while the work runs, the label rolls to Saved with a drawn check, then it settles back. Errors shake and offer a retry.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "label", type: "string", default: "Save changes", description: "Idle label." },
    { name: "busyLabel", type: "string", default: "Saving", description: "Label while working." },
    { name: "doneLabel", type: "string", default: "Saved", description: "Label when finished." },
    { name: "duration", type: "number", min: 0.4, max: 5, step: 0.1, default: 1.6, description: "Simulated save length when there is no onAction." },
    { name: "holdDone", type: "number", min: 0.5, max: 4, step: 0.1, default: 1.6, description: "Seconds the done state shows." },
    { name: "onAction", type: "node", description: "() => Promise. The fill tracks it and errors show a retry." },
  ],
  usage: `<CommitButton label="Save changes" onAction={() => saveProfile(form)} />`,
} satisfies Meta;
