"use client";

import { demoImages, Title } from "../../demo-kit";
import { CurtainDrop } from "./curtain-drop";

const [a, b, c, d] = demoImages(4, 480, 360);
const items = [
  { label: "Coastline", href: "#coastline", description: "Homes a short walk from the water.", image: a },
  { label: "Woodland", href: "#woodland", description: "Cabins and lodges among the trees.", image: b },
  { label: "Old Town", href: "#old-town", description: "Apartments on quiet cobbled streets.", image: c },
  { label: "Skyline", href: "#skyline", description: "High floors with long views.", image: d },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <Title>Open the menu</Title>
      <CurtainDrop items={items} logo={<span>harbor&amp;co</span>} {...p} position="absolute" />
    </>
  );
}
