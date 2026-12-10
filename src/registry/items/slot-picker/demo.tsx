"use client";

import { SlotPicker } from "./slot-picker";

const times = ["9:00", "9:30", "10:30", "11:00", "1:00", "2:30", "3:00", "4:00", "4:30"];

const days = [
  { id: "mon", weekday: "Mon", date: "14", slots: times, taken: ["9:00", "9:30", "11:00", "2:30"] },
  { id: "tue", weekday: "Tue", date: "15", slots: times, taken: ["10:30", "4:00"] },
  { id: "wed", weekday: "Wed", date: "16", slots: times, taken: times },
  { id: "thu", weekday: "Thu", date: "17", slots: times, taken: ["9:00", "1:00", "3:00", "4:30"] },
  { id: "fri", weekday: "Fri", date: "18", slots: times.slice(0, 6), taken: ["9:30"] },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(22rem,90vw)]">
      <SlotPicker days={days} title="30 min intro call with Ana" {...p} />
    </div>
  );
}
