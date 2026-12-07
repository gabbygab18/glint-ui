"use client";

import { UptimeStrip } from "./uptime-strip";

// Fixed sample data: dates in UTC so server and browser print the same labels.
const incidents: Record<number, [number, string]> = {
  12: [99.2, "Slow builds for 40 min"],
  31: [96.4, "API outage, 52 min"],
  32: [99.6, "Follow-up deploy"],
  58: [98.7, "CDN errors in one region"],
  77: [99.95, "Brief DNS blip"],
};
const days = Array.from({ length: 90 }, (_, i) => {
  const label = new Date(Date.UTC(2026, 8, 8 + i)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  if (i < 4) return { label, uptime: null };
  const [uptime, note] = incidents[i] ?? [100, undefined];
  return { label, uptime, note };
});

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(34rem,92vw)] space-y-6 rounded-3xl border border-border bg-card p-6 pt-8 shadow-xl">
      <UptimeStrip days={days} title="API" {...p} />
      <UptimeStrip days={days.map((d, i) => (i === 31 ? { ...d, uptime: 99.98, note: undefined } : d))} {...p} title="Dashboard" />
    </div>
  );
}
