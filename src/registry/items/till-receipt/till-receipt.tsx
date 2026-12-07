"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface ReceiptItem {
  name: string;
  price: number;
  qty?: number;
}

export interface TillReceiptProps {
  items: ReceiptItem[];
  /** Shop name printed at the top. */
  title?: string;
  /** Order label under the title. */
  order?: string;
  currency?: string;
  /** Tax as a fraction, e.g. 0.08 for 8%. */
  taxRate?: number;
  /** Seconds between printed lines. */
  lineDelay?: number;
  /** Start printing shortly after it mounts. */
  autoPrint?: boolean;
  /** Called after the receipt is torn off. */
  onTear?: () => void;
  className?: string;
}

type Line = { key: string; kind: "title" | "muted" | "rule" | "row" | "total" | "barcode"; left?: string; right?: string };

const PAPER = "#fffdf6";
// Zigzag torn edge: a row of downward teeth.
const TEETH = `M0 0H100V0${Array.from({ length: 25 }, (_, i) => `L${100 - i * 4 - 2} 4L${100 - i * 4 - 4} 0`).join("")}Z`;

/**
 * An order card with a little till: press Print and the receipt feeds out of the slot one line
 * at a time (items, tax, total, barcode). Tear it off and it drops away, ready to print again.
 */
export function TillReceipt({
  items,
  title = "Glint Café",
  order = "Order #0427",
  currency = "$",
  taxRate = 0.08,
  lineDelay = 0.22,
  autoPrint = false,
  onTear,
  className,
}: TillReceiptProps) {
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<"idle" | "printing" | "done">("idle");
  const [sheet, setSheet] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearInterval(timer.current), []);

  const money = (n: number) => `${currency}${n.toFixed(2)}`;
  const subtotal = items.reduce((s, i) => s + i.price * (i.qty ?? 1), 0);
  const tax = subtotal * taxRate;
  const lines: Line[] = [
    { key: "t", kind: "title", left: title },
    { key: "o", kind: "muted", left: order },
    { key: "r1", kind: "rule" },
    ...items.map((i, n) => ({ key: `i${n}`, kind: "row" as const, left: `${i.qty ?? 1}× ${i.name}`, right: money(i.price * (i.qty ?? 1)) })),
    { key: "r2", kind: "rule" },
    { key: "s", kind: "row", left: "Subtotal", right: money(subtotal) },
    { key: "x", kind: "row", left: `Tax ${Math.round(taxRate * 100)}%`, right: money(tax) },
    { key: "T", kind: "total", left: "Total", right: money(subtotal + tax) },
    { key: "b", kind: "barcode" },
    { key: "ty", kind: "muted", left: "Thank you, come again!" },
  ];

  const print = () => {
    window.clearInterval(timer.current);
    setSheet((s) => s + 1);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(lines.length);
      setPhase("done");
      return;
    }
    setShown(0);
    setPhase("printing");
    let n = 0;
    timer.current = window.setInterval(() => {
      n += 1;
      setShown(n);
      if (n >= lines.length) {
        window.clearInterval(timer.current);
        setPhase("done");
      }
    }, lineDelay * 1000);
  };

  useEffect(() => {
    if (!autoPrint) return;
    const t = window.setTimeout(print, 500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPrint]);

  const tear = () => {
    setPhase("idle");
    setShown(0);
    onTear?.();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-72", className)}>
        <div className="relative z-10 rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-xs text-muted-foreground">
                {items.length} item{items.length === 1 ? "" : "s"} · {money(subtotal + tax)}
              </p>
            </div>
            {phase === "done" ? (
              <button
                type="button"
                onClick={tear}
                className="h-9 rounded-full border border-border px-4 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Tear off
              </button>
            ) : (
              <button
                type="button"
                onClick={print}
                disabled={phase === "printing"}
                className="h-9 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              >
                {phase === "printing" ? "Printing…" : "Print"}
              </button>
            )}
          </div>
          {/* The slot the paper feeds out of. */}
          <div className="absolute inset-x-6 -bottom-1.5 h-3 rounded-full bg-foreground/85 shadow-inner" aria-hidden />
        </div>

        <div className="relative mx-auto w-[calc(100%-4rem)]" aria-live="polite">
          <AnimatePresence>
            {phase !== "idle" && (
              <motion.div
                key={sheet}
                className="origin-top"
                exit={{ y: 140, rotate: -7, opacity: 0, transition: { duration: 0.55, ease: [0.55, 0, 0.8, 0.4] } }}
              >
                <div className="px-4 pt-3 font-mono text-[11px] leading-5 text-neutral-800 shadow-md" style={{ background: PAPER }}>
                  <AnimatePresence initial={false}>
                    {lines.slice(0, shown).map((l) => (
                      <motion.div
                        key={l.key}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        transition={{ duration: lineDelay * 0.9, ease: "linear" }}
                        className="overflow-hidden"
                      >
                        <ReceiptLine line={l} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  <div className="h-2" />
                </div>
                <svg viewBox="0 0 100 4" preserveAspectRatio="none" className="block h-2 w-full" aria-hidden>
                  <path d={TEETH} fill={PAPER} />
                </svg>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}

function ReceiptLine({ line: l }: { line: Line }) {
  if (l.kind === "rule") return <div className="my-1.5 border-t border-dashed border-neutral-400" />;
  if (l.kind === "barcode")
    return (
      <div
        className="mx-auto my-2 h-8 w-4/5"
        style={{ background: "repeating-linear-gradient(90deg,#262626 0 2px,transparent 2px 3px,#262626 3px 4px,transparent 4px 7px,#262626 7px 10px,transparent 10px 12px)" }}
        aria-label="Barcode"
        role="img"
      />
    );
  if (l.kind === "title") return <p className="text-center text-sm font-bold uppercase tracking-widest">{l.left}</p>;
  if (l.kind === "muted") return <p className="text-center text-neutral-500">{l.left}</p>;
  return (
    <p className={cn("flex justify-between gap-3", l.kind === "total" && "mt-1 text-xs font-bold")}>
      <span className="truncate">{l.left}</span>
      <span className="tabular-nums">{l.right}</span>
    </p>
  );
}
