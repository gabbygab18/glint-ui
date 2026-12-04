"use client";

import { TrackPlayer } from "./track-player";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(24rem,90vw)]">
      <TrackPlayer title="Midnight Lime" artist="The Glints" duration={94} {...p} />
    </div>
  );
}
