"use client";

import { Title } from "../../demo-kit";
import { SlantMenu } from "./slant-menu";

const items = [
  { label: "Work", href: "#work" },
  { label: "Studio", href: "#studio" },
  { label: "Process", href: "#process" },
  { label: "Contact", href: "#contact" },
];
const socials = [
  { label: "Instagram", href: "#instagram" },
  { label: "Behance", href: "#behance" },
  { label: "Email", href: "#email" },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <Title>Open the menu</Title>
      <SlantMenu items={items} socials={socials} logo={<span>north/</span>} {...p} position="absolute" />
    </>
  );
}
