"use client";

import { NavIcon } from "../../demo-kit";
import { NotchBar } from "./notch-bar";

const items = [
  { id: "home", label: "Home", icon: <NavIcon name="home" /> },
  { id: "explore", label: "Explore", icon: <NavIcon name="compass" /> },
  { id: "shop", label: "Shop", icon: <NavIcon name="bag" /> },
  { id: "alerts", label: "Alerts", icon: <NavIcon name="bell" /> },
  { id: "me", label: "Me", icon: <NavIcon name="user" /> },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="grid w-full max-w-sm place-items-center gap-8 px-4">
      <NotchBar items={items} {...p} />
      <p className="text-sm text-muted-foreground">Pick a tab</p>
    </div>
  );
}
