"use client";

import { SeatMap } from "./seat-map";

const taken = ["A3", "A4", "B7", "C1", "C2", "D5", "D6", "E4", "E5", "E6", "F9", "G2", "G3", "H8"];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(26rem,94vw)]">
      <SeatMap taken={taken} premiumRows={2} {...p} />
    </div>
  );
}
