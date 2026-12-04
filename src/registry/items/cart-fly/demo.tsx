"use client";

import { demoImages } from "../../demo-kit";
import { CartFly } from "./cart-fly";

const items = [
  { id: "studio", name: "Studio Print", price: "$18" },
  { id: "desert", name: "Desert Print", price: "$24" },
  { id: "coast", name: "Coast Print", price: "$30" },
];
const images = demoImages(9, 400, 400);
const products = items.map((p, i) => ({ ...p, image: images[i + 6] }));

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(30rem,90vw)] rounded-3xl border border-border bg-background/60 p-5">
      <CartFly products={products} {...p} />
    </div>
  );
}
