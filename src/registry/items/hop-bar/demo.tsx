"use client";

import { NavIcon } from "../../demo-kit";
import { HopBar } from "./hop-bar";

const items = [
  { id: "home", label: "Home", icon: <NavIcon name="home" /> },
  { id: "search", label: "Search", icon: <NavIcon name="search" /> },
  { id: "saved", label: "Saved", icon: <NavIcon name="heart" /> },
  { id: "inbox", label: "Inbox", icon: <NavIcon name="chat" /> },
  { id: "me", label: "Me", icon: <NavIcon name="user" /> },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="grid w-full max-w-md place-items-center gap-6 px-4">
      <HopBar items={items} {...p} className="w-full" />
      <p className="text-sm text-muted-foreground">Pick a tab far away for a bigger hop</p>
    </div>
  );
}
