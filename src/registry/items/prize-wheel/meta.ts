import type { Meta } from "../../types";

export default {
  name: "Prize Wheel",
  category: "widgets",
  description: "A spin-to-win wheel that turns several rotations and eases out so the winning slice stops under the pointer, landing a little off center like a real wheel. The result is announced.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "size", type: "number", min: 180, max: 420, step: 10, default: 300, description: "Diameter in px." },
    { name: "duration", type: "number", min: 1, max: 8, step: 0.2, default: 4.2, description: "Spin length in seconds." },
    { name: "slices", type: "node", description: "Array of { label, color }." },
    { name: "pick", type: "node", description: "(slices) => index. Choose the winner yourself (e.g. from your server)." },
    { name: "onResult", type: "node", description: "(slice, index) => void when it stops." },
  ],
  usage: `<PrizeWheel
  slices={[{ label: "10% off", color: "#b5e61d" }, { label: "Free shipping", color: "#141a0f" }]}
  onResult={(slice) => claim(slice.label)}
/>`,
} satisfies Meta;
