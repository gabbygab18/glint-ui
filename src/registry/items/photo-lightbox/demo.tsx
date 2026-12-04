"use client";

import { demoImages } from "../../demo-kit";
import { PhotoLightbox } from "./photo-lightbox";

const names = ["Dunes", "Harbor", "Canopy", "Tide", "Summit", "Glacier"];
const photos = demoImages(names.length, 1200, 900).map((src, i) => ({ src, alt: names[i] }));

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(34rem,90vw)]">
      <PhotoLightbox photos={photos} {...p} />
    </div>
  );
}
