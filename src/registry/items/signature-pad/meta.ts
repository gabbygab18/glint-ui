import type { Meta } from "../../types";

export default {
  name: "Signature Pad",
  category: "components",
  description: "A signature field with real-feeling ink that thins on fast strokes and thickens on slow ones. Undo the last stroke, clear, or save it as a PNG. Works with mouse, touch and pen.",
  isNew: true,
  props: [
    { name: "color", type: "color", default: "#141a0f", description: "Ink color." },
    { name: "minWidth", type: "number", min: 0.5, max: 4, step: 0.1, default: 1.2, description: "Thinnest line, at full speed." },
    { name: "maxWidth", type: "number", min: 1, max: 8, step: 0.2, default: 3.6, description: "Thickest line, when moving slowly." },
    { name: "height", type: "number", min: 100, max: 320, step: 10, default: 180, description: "Pad height in px." },
    { name: "onSave", type: "node", description: "(dataUrl) => void, a PNG of the signature." },
  ],
  usage: `<SignaturePad onSave={(png) => upload(png)} />`,
} satisfies Meta;
