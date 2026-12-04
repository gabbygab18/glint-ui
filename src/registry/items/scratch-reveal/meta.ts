import type { Meta } from "../../types";

export default {
  name: "Scratch Reveal",
  category: "micro-interactions",
  description: "A scratch-off card: drag across the metallic foil to rub it away, and once enough is gone the rest fades off to show what is underneath. Includes a Reveal button for keyboard users.",
  isNew: true,
  props: [
    { name: "label", type: "string", default: "Scratch here", description: "Text printed on the foil." },
    { name: "brush", type: "number", min: 8, max: 48, step: 2, default: 22, description: "Brush radius in px." },
    { name: "threshold", type: "number", min: 0.2, max: 0.9, step: 0.05, default: 0.5, description: "Share scratched before the rest falls away." },
    { name: "children", type: "node", description: "The hidden content." },
    { name: "onReveal", type: "node", description: "() => void, called once when revealed." },
  ],
  usage: `<ScratchReveal onReveal={() => track("coupon")}>
  <p>20% off: GLINT-20</p>
</ScratchReveal>`,
} satisfies Meta;
