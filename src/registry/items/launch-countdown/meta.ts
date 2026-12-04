import type { Meta } from "../../types";

export default {
  name: "Launch Countdown",
  category: "widgets",
  description: "A countdown to a date in day, hour, minute and second tiles whose digits roll as they change. Server-safe: it starts ticking in the browser, then shows a done message at zero.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "doneText", type: "string", default: "We're live!", description: "Shown at zero." },
    { name: "target", type: "node", description: "Date, timestamp in ms, or date string." },
    { name: "onDone", type: "node", description: "() => void, called once at zero." },
  ],
  usage: `<LaunchCountdown target="2027-01-15T09:00:00Z" onDone={() => router.refresh()} />`,
} satisfies Meta;
