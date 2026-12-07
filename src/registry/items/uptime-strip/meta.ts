import type { Meta } from "../../types";

export default {
  name: "Uptime Strip",
  category: "components",
  description: "A status-page uptime strip: one bar per day, green, amber or red by how that day went, with the overall percentage above. Hover a bar, or focus the strip and use the arrow keys, to read the day and its incident note.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "title", type: "string", default: "API", description: "Service name." },
    { name: "good", type: "number", min: 99, max: 100, step: 0.05, default: 99.9, description: "Percent at or above which a day is green." },
    { name: "fair", type: "number", min: 90, max: 99.5, step: 0.5, default: 98, description: "Percent at or above which a day is amber." },
    { name: "days", type: "node", description: "Array of { label, uptime (number | null), note? }, oldest first." },
  ],
  usage: `<UptimeStrip title="API" days={[{ label: "Sep 8", uptime: 100 }, { label: "Sep 9", uptime: 96.4, note: "Outage, 52 min" }]} />`,
} satisfies Meta;
