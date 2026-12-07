import type { Meta } from "../../types";

export default {
  name: "Till Receipt",
  category: "components",
  description: "An order card with a little till. Press Print and the receipt feeds out of the slot one line at a time: items, tax, total and a barcode, with a torn paper edge. Tear it off and it drops away.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "title", type: "string", default: "Glint Café", description: "Shop name at the top." },
    { name: "order", type: "string", default: "Order #0427", description: "Order label under the title." },
    { name: "currency", type: "string", default: "$", description: "Currency symbol." },
    { name: "taxRate", type: "number", min: 0, max: 0.3, step: 0.01, default: 0.08, description: "Tax as a fraction." },
    { name: "lineDelay", type: "number", min: 0.05, max: 0.6, step: 0.01, default: 0.22, description: "Seconds between printed lines." },
    { name: "autoPrint", type: "boolean", default: true, description: "Start printing shortly after it mounts." },
    { name: "items", type: "node", description: "Array of { name, price, qty? }." },
    { name: "onTear", type: "node", description: "() => void after the receipt is torn off." },
  ],
  usage: `<TillReceipt items={[{ name: "Flat white", price: 4.5, qty: 2 }, { name: "Lime tart", price: 5.25 }]} />`,
} satisfies Meta;
