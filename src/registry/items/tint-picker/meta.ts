import type { Meta } from "../../types";

export default {
  name: "Tint Picker",
  category: "components",
  description: "A full color picker: drag in the saturation and brightness square, slide through hues, type a hex code or tap a swatch. The square and hue slider work with the arrow keys too.",
  isNew: true,
  props: [
    { name: "value", type: "node", description: "Controlled hex color, pair with onChange." },
    { name: "defaultValue", type: "node", description: "Starting hex color when uncontrolled." },
    { name: "swatches", type: "node", description: "Quick-pick hex colors." },
    { name: "onChange", type: "node", description: "(hex) => void." },
  ],
  usage: `<TintPicker value={brand} onChange={setBrand} />`,
} satisfies Meta;
