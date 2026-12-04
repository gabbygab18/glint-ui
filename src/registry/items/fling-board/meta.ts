import type { Meta } from "../../types";

export default {
  name: "Fling Board",
  category: "components",
  description: "A board of control cards you grab by the header and throw: they glide, bounce off the walls and settle, and with gravity on they drop to the floor. The controls inside keep working.",
  isNew: true,
  props: [
    { name: "bounce", type: "number", min: 0, max: 0.95, step: 0.05, default: 0.55, description: "Speed kept after hitting a wall." },
    { name: "friction", type: "number", min: 0.02, max: 0.6, step: 0.02, default: 0.12, description: "How quickly a thrown card slows down." },
    { name: "gravity", type: "node", description: "Cards fall and stack on the floor; turning it off makes them float up." },
    { name: "items", type: "node", description: "Array of { id, title, content }. The title header is the drag handle." },
  ],
  usage: `<FlingBoard
  gravity={gravity}
  items={[
    { id: "switch", title: "Switch", content: <Switch checked={gravity} onCheckedChange={setGravity} /> },
    { id: "range", title: "Range", content: <Slider /> },
  ]}
/>`,
} satisfies Meta;
