"use client";

import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { useId, useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";

export interface PayCardValues {
  number: string;
  name: string;
  expiry: string;
  cvc: string;
  brand: Brand;
}

export interface PayCardProps {
  /** Button label, e.g. "Pay $24.00". */
  submitLabel?: string;
  /** Called with the card details once every field is valid. */
  onSubmit?: (values: PayCardValues) => void | Promise<void>;
  className?: string;
}

type Brand = "visa" | "mastercard" | "amex" | "discover" | "card";
type Field = "number" | "name" | "expiry" | "cvc";

const BRANDS: Record<Brand, { label: string; bg: string }> = {
  visa: { label: "VISA", bg: "linear-gradient(135deg,#1e3a8a,#2563eb 55%,#38bdf8)" },
  mastercard: { label: "mastercard", bg: "linear-gradient(135deg,#1c1917,#7c2d12 55%,#ea580c)" },
  amex: { label: "AMEX", bg: "linear-gradient(135deg,#065f46,#0d9488 55%,#5eead4)" },
  discover: { label: "DISCOVER", bg: "linear-gradient(135deg,#3f3f46,#a16207 60%,#facc15)" },
  card: { label: "", bg: "linear-gradient(135deg,#1a1f14,#3f5a12 60%,#84cc16)" },
};

const brandOf = (n: string): Brand =>
  /^4/.test(n) ? "visa" : /^(5[1-5]|2[2-7])/.test(n) ? "mastercard" : /^3[47]/.test(n) ? "amex" : /^6(011|5)/.test(n) ? "discover" : "card";

// Standard card checksum.
const luhn = (n: string) => {
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i]);
    if (i % 2) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return n.length >= 12 && sum % 10 === 0;
};

const group = (digits: string, brand: Brand) => {
  const sizes = brand === "amex" ? [4, 6, 5] : [4, 4, 4, 4];
  const out: string[] = [];
  let i = 0;
  for (const s of sizes) {
    out.push(digits.slice(i, i + s));
    i += s;
  }
  return out;
};

/**
 * A card payment form with a live card preview: digits slide onto the card as you type, the
 * brand and colors switch as soon as they are known, a frame glides to the field you're on,
 * and the card flips over for the security code. Checks the number and expiry before paying.
 */
export function PayCard({ submitLabel = "Pay", onSubmit, className }: PayCardProps) {
  const id = useId();
  const [v, setV] = useState({ number: "", name: "", expiry: "", cvc: "" });
  const [focus, setFocus] = useState<Field | null>(null);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [busy, setBusy] = useState(false);
  const brand = brandOf(v.number);
  const cvcLen = brand === "amex" ? 4 : 3;
  const numLen = brand === "amex" ? 15 : 16;

  const [mm, yy] = [Number(v.expiry.slice(0, 2)), Number(v.expiry.slice(3, 5))];
  const expiryOk = (() => {
    if (!/^\d{2}\/\d{2}$/.test(v.expiry) || mm < 1 || mm > 12) return false;
    const now = new Date();
    const y = now.getFullYear() % 100;
    return yy > y || (yy === y && mm >= now.getMonth() + 1);
  })();
  const errors: Record<Field, string | null> = {
    number: v.number.length === numLen && luhn(v.number) ? null : "Enter a valid card number",
    name: v.name.trim().length > 1 ? null : "Enter the name on the card",
    expiry: expiryOk ? null : "Enter a future date as MM/YY",
    cvc: v.cvc.length === cvcLen ? null : `Enter the ${cvcLen}-digit code`,
  };
  const valid = Object.values(errors).every((e) => !e);

  const set = (f: Field, raw: string) => {
    let next = raw;
    if (f === "number") next = raw.replace(/\D/g, "").slice(0, brandOf(raw.replace(/\D/g, "")) === "amex" ? 15 : 16);
    if (f === "cvc") next = raw.replace(/\D/g, "").slice(0, 4);
    if (f === "expiry") {
      const d = raw.replace(/\D/g, "").slice(0, 4);
      next = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
    }
    if (f === "name") next = raw.toUpperCase().slice(0, 26);
    setV((s) => ({ ...s, [f]: next }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ number: true, name: true, expiry: true, cvc: true });
    if (!valid) return;
    setBusy(true);
    try {
      await onSubmit?.({ ...v, brand });
    } finally {
      setBusy(false);
    }
  };

  const groups = group(v.number.padEnd(numLen, "•"), brand);
  const flipped = focus === "cvc";
  const frame = (f: Field) => focus === f && <motion.span layoutId="pay-frame" className="absolute -inset-1.5 rounded-lg border-2 border-white/70" transition={{ type: "spring", bounce: 0.2, duration: 0.4 }} />;

  const input = (f: Field, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => {
    const err = touched[f] && errors[f];
    return (
      <label className="block text-xs font-medium text-muted-foreground">
        {label}
        <input
          {...props}
          value={f === "number" ? group(v.number, brand).filter(Boolean).join(" ") : v[f]}
          onChange={(e) => set(f, e.target.value)}
          onFocus={() => setFocus(f)}
          onBlur={() => {
            setFocus(null);
            setTouched((t) => ({ ...t, [f]: true }));
          }}
          aria-invalid={!!err}
          aria-describedby={err ? `${id}-${f}` : undefined}
          className={cn(
            "mt-1 h-10 w-full rounded-xl border bg-background px-3 font-mono text-sm text-foreground outline-none transition-colors focus:ring-2 focus:ring-ring",
            err ? "border-destructive" : "border-border",
          )}
        />
        {err && (
          <span id={`${id}-${f}`} className="mt-1 block text-[11px] text-destructive">
            {errors[f]}
          </span>
        )}
      </label>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <form onSubmit={submit} noValidate className={cn("w-full max-w-sm", className)}>
        <div className="mx-auto mb-6 aspect-[1.586] w-full max-w-[20rem] [perspective:1000px]" aria-hidden>
          <motion.div className="relative size-full [transform-style:preserve-3d]" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: "spring", bounce: 0.15, duration: 0.7 }}>
            <LayoutGroup id={id}>
              {/* Front */}
              <motion.div
                className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl p-5 font-mono text-white shadow-2xl [backface-visibility:hidden]"
                animate={{ background: BRANDS[brand].bg }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-start justify-between">
                  <span className="h-7 w-10 rounded-md bg-[linear-gradient(135deg,#fde68a,#d4a017)] opacity-90" />
                  <AnimatePresence mode="wait">
                    <motion.span key={brand} className="text-base font-bold italic tracking-wider" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                      {BRANDS[brand].label}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div className="relative flex gap-3 text-lg tracking-widest">
                  {frame("number")}
                  {groups.map((g, gi) => (
                    <span key={gi} className="flex">
                      {[...g].map((ch, ci) => (
                        <AnimatePresence key={ci} mode="popLayout" initial={false}>
                          <motion.span key={ch} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: ch === "•" ? 0.55 : 1 }} exit={{ y: 10, opacity: 0 }} transition={{ duration: 0.18 }}>
                            {ch}
                          </motion.span>
                        </AnimatePresence>
                      ))}
                    </span>
                  ))}
                </div>
                <div className="flex items-end justify-between gap-4 text-xs">
                  <div className="relative min-w-0">
                    {frame("name")}
                    <p className="text-[9px] uppercase opacity-60">Card holder</p>
                    <p className="truncate text-sm">{v.name || "YOUR NAME"}</p>
                  </div>
                  <div className="relative shrink-0">
                    {frame("expiry")}
                    <p className="text-[9px] uppercase opacity-60">Expires</p>
                    <p className="text-sm">{v.expiry || "MM/YY"}</p>
                  </div>
                </div>
              </motion.div>
              {/* Back */}
              <motion.div
                className="absolute inset-0 overflow-hidden rounded-2xl text-white shadow-2xl [backface-visibility:hidden] [transform:rotateY(180deg)]"
                animate={{ background: BRANDS[brand].bg }}
              >
                <div className="mt-6 h-10 bg-black/80" />
                <div className="mx-5 mt-5 flex items-center gap-3">
                  <div className="h-9 flex-1 rounded bg-white/85" />
                  <div className="relative rounded bg-white px-3 py-1.5 font-mono text-sm text-black">
                    {frame("cvc")}
                    {v.cvc.padEnd(cvcLen, "•")}
                  </div>
                </div>
              </motion.div>
            </LayoutGroup>
          </motion.div>
        </div>

        <div className="space-y-3">
          {input("number", "Card number", { inputMode: "numeric", autoComplete: "cc-number", placeholder: "1234 5678 9012 3456" })}
          {input("name", "Name on card", { autoComplete: "cc-name", placeholder: "Rio Santos" })}
          <div className="grid grid-cols-2 gap-3">
            {input("expiry", "Expiry", { inputMode: "numeric", autoComplete: "cc-exp", placeholder: "MM/YY" })}
            {input("cvc", "Security code", { inputMode: "numeric", autoComplete: "cc-csc", placeholder: brand === "amex" ? "1234" : "123" })}
          </div>
          <button
            type="submit"
            disabled={busy}
            className={cn(
              "mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              valid ? "bg-primary text-primary-foreground hover:opacity-90" : "bg-muted text-muted-foreground",
            )}
          >
            {busy ? <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-label="Processing" /> : (
              <>
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
                {submitLabel}
              </>
            )}
          </button>
        </div>
      </form>
    </MotionConfig>
  );
}
