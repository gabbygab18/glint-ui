"use client";

import { ShoveNav } from "./shove-nav";

const groups = [
  {
    title: "Product",
    links: [
      { label: "Invoices", href: "#invoices", hint: "Send and track" },
      { label: "Payroll", href: "#payroll", hint: "Pay your team" },
      { label: "Reports", href: "#reports", hint: "Live numbers" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Guides", href: "#guides", hint: "Step by step" },
      { label: "Changelog", href: "#changelog", hint: "What's new" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Careers", href: "#careers", hint: "We're hiring" },
    ],
  },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <ShoveNav groups={groups} logo={<span>ledger</span>} {...p} className="absolute inset-0">
      <div className="px-6 py-10 sm:px-10">
        <p className="text-sm text-muted-foreground">Q3 overview</p>
        <h3 className="mt-1 text-3xl font-semibold tracking-tight text-foreground">$48,210 paid out</h3>
        <div className="mt-6 flex h-32 items-end gap-2">
          {[38, 52, 44, 70, 58, 82, 64, 90, 76, 96].map((h, i) => (
            <span key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-lime-400/30 to-lime-300" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
    </ShoveNav>
  );
}
