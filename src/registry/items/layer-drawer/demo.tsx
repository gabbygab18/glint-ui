"use client";

import { LayerDrawer, type LayerDrawerItem } from "./layer-drawer";

const leaf = (label: string, hint?: string): LayerDrawerItem => ({ label, hint, href: `#${label.toLowerCase().replace(/\s+/g, "-")}` });

const items: LayerDrawerItem[] = [
  {
    label: "Women",
    hint: "New season, shoes, outerwear",
    children: [
      { label: "Shoes", hint: "Sneakers, boots, sandals", children: [leaf("Sneakers", "128 styles"), leaf("Boots", "64 styles"), leaf("Sandals", "41 styles"), leaf("Loafers", "22 styles")] },
      { label: "Outerwear", hint: "Coats and jackets", children: [leaf("Trench coats"), leaf("Puffers"), leaf("Denim jackets")] },
      leaf("Knitwear"),
      leaf("Accessories"),
    ],
  },
  {
    label: "Men",
    hint: "Essentials, tailoring, shoes",
    children: [
      { label: "Tailoring", children: [leaf("Suits"), leaf("Blazers"), leaf("Trousers")] },
      leaf("T-shirts"),
      leaf("Shoes"),
    ],
  },
  { label: "Home", hint: "Linen, ceramics, lighting", children: [leaf("Bedding"), leaf("Tableware"), leaf("Lamps")] },
  leaf("Gift cards"),
  leaf("Stores"),
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="relative h-[26rem] w-full overflow-hidden">
      <div className="flex items-center justify-between p-5">
        <span className="text-lg font-semibold tracking-tight text-foreground">atelier</span>
        <LayerDrawer items={items} {...p} position="absolute" />
      </div>
      <p className="mt-20 text-center text-sm text-muted-foreground">Open the menu, then go two levels deep</p>
    </div>
  );
}
