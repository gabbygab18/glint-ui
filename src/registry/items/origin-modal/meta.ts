import type { Meta } from "../../types";

export default {
  name: "Origin Modal",
  category: "components",
  description: "A dialog that grows out of whatever opened it and shrinks back into it on close, so it's always clear where it came from. Built on the browser's modal layer: focus stays inside, Escape or a click outside closes it, and focus returns to the opener.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "open", type: "node", description: "Whether the dialog is open." },
    { name: "onClose", type: "node", description: "Called on Escape, outside click or the close button." },
    { name: "origin", type: "node", description: "{ x, y } viewport point to grow from, e.g. the center of the clicked button." },
    { name: "title", type: "node", description: "Dialog title." },
    { name: "description", type: "node", description: "Short line under the title." },
    { name: "footer", type: "node", description: "Buttons along the bottom." },
  ],
  usage: `const [open, setOpen] = useState(false);
const [origin, setOrigin] = useState(null);

<button onClick={(e) => {
  const r = e.currentTarget.getBoundingClientRect();
  setOrigin({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  setOpen(true);
}}>Share</button>

<OriginModal open={open} origin={origin} onClose={() => setOpen(false)} title="Share">…</OriginModal>`,
} satisfies Meta;
