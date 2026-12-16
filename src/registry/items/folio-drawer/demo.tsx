"use client";

import { FolioDrawer } from "./folio-drawer";

const items = [
  { label: "Projects", href: "#projects", note: "Selected work for small brands and big ideas, 2019 to now." },
  { label: "Studio", href: "#studio", note: "Six people, one long table, too many plants." },
  { label: "Journal", href: "#journal", note: "Notes on type, print and slow websites." },
  { label: "Shop", href: "#shop", note: "Prints and a few books we made." },
  { label: "Contact", href: "#contact", note: "New work, old friends, coffee." },
];

export default function Demo(p: Record<string, unknown>) {
  const right = p.side === "right";
  return (
    <div className="relative h-[28rem] w-full overflow-hidden">
      <div className={`flex items-center justify-between p-6 ${right ? "flex-row-reverse" : ""}`}>
        <FolioDrawer items={items} footer="12 Rue des Arts, Lyon" {...p} position="absolute" />
        <span className="font-serif text-xl tracking-tight text-foreground">Maison Verre</span>
      </div>
      <p className="mt-24 text-center font-serif text-2xl italic text-muted-foreground">Open the index</p>
    </div>
  );
}
