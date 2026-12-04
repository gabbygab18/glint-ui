import type { Meta } from "../../types";

export default {
  name: "Cart Fly",
  category: "micro-interactions",
  description: "Add to cart with a little flight: a copy of the product photo arcs into the cart icon, the cart bumps when it lands and the count pops up by one. Rapid clicks send several at once.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "duration", type: "number", min: 0.3, max: 1.6, step: 0.05, default: 0.75, description: "Seconds the flight takes." },
    { name: "arc", type: "number", min: 0, max: 220, step: 10, default: 90, description: "How high the flight arcs, in pixels." },
    { name: "products", type: "node", description: "Array of { id, name, price, image }." },
    { name: "onAdd", type: "node", description: "(product) => void once it lands." },
  ],
  usage: `<CartFly products={products} onAdd={(p) => addToCart(p.id)} />`,
} satisfies Meta;
