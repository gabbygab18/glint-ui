import type { Meta } from "../../types";

export default {
  name: "Slot Picker",
  category: "components",
  description: "A booking picker with a strip of days and that day's open times. Switching days slides the times in from the side you moved toward, picking a time grows a confirm bar with your choice, and confirming folds it all into a booked summary.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "title", type: "string", default: "30 min intro call with Ana", description: "What is being booked." },
    { name: "confirmLabel", type: "string", default: "Confirm", description: "Confirm button label." },
    { name: "days", type: "node", description: "Array of { id, weekday, date, slots, taken? }." },
    { name: "onConfirm", type: "node", description: "(day, slot) => void." },
  ],
  usage: `<SlotPicker
  title="30 min intro call"
  days={[
    { id: "mon", weekday: "Mon", date: "14", slots: ["9:00", "10:30", "2:00"], taken: ["9:00"] },
    { id: "tue", weekday: "Tue", date: "15", slots: ["9:00", "10:30", "2:00"] },
  ]}
  onConfirm={(day, slot) => book(day.id, slot)}
/>`,
} satisfies Meta;
