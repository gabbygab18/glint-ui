"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface DialCountry {
  /** ISO code, e.g. "PH". */
  code: string;
  name: string;
  dial: string;
  /** # marks a digit, e.g. "### ### ####". */
  mask: string;
}

export const DIAL_COUNTRIES: DialCountry[] = [
  { code: "US", name: "United States", dial: "1", mask: "(###) ###-####" },
  { code: "CA", name: "Canada", dial: "1", mask: "(###) ###-####" },
  { code: "GB", name: "United Kingdom", dial: "44", mask: "#### ######" },
  { code: "PH", name: "Philippines", dial: "63", mask: "### ### ####" },
  { code: "AU", name: "Australia", dial: "61", mask: "### ### ###" },
  { code: "IN", name: "India", dial: "91", mask: "#####-#####" },
  { code: "JP", name: "Japan", dial: "81", mask: "##-####-####" },
  { code: "DE", name: "Germany", dial: "49", mask: "### ########" },
  { code: "FR", name: "France", dial: "33", mask: "# ## ## ## ##" },
  { code: "ES", name: "Spain", dial: "34", mask: "### ### ###" },
  { code: "BR", name: "Brazil", dial: "55", mask: "(##) #####-####" },
  { code: "MX", name: "Mexico", dial: "52", mask: "## #### ####" },
  { code: "SG", name: "Singapore", dial: "65", mask: "#### ####" },
  { code: "KR", name: "South Korea", dial: "82", mask: "##-####-####" },
  { code: "NG", name: "Nigeria", dial: "234", mask: "### ### ####" },
  { code: "ZA", name: "South Africa", dial: "27", mask: "## ### ####" },
];

export interface DialFieldProps {
  label?: string;
  defaultCountry?: string;
  countries?: DialCountry[];
  /** Called with the number in +<country><digits> form once complete, or "" while incomplete. */
  onChange?: (e164: string, country: DialCountry) => void;
  className?: string;
}

const slots = (mask: string) => mask.split("").filter((c) => c === "#").length;
const format = (digits: string, mask: string) => {
  let out = "";
  let k = 0;
  for (const ch of mask) {
    if (k >= digits.length) break;
    if (ch === "#") out += digits[k++];
    else out += ch;
  }
  return out;
};

/**
 * A phone number field with a country picker. Digits fall into the country's usual spacing as
 * you type, pasting a full "+44 …" number switches the country by itself, and a check pops in
 * when the number is complete. The picker searches by name, code or dial prefix.
 */
export function DialField({ label = "Phone", defaultCountry = "US", countries = DIAL_COUNTRIES, onChange, className }: DialFieldProps) {
  const [country, setCountry] = useState(() => countries.find((c) => c.code === defaultCountry) ?? countries[0]);
  const [digits, setDigits] = useState("");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const max = slots(country.mask);
  const done = digits.length === max;
  const q = query.trim().toLowerCase().replace(/^\+/, "");
  const list = countries.filter((c) => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q || c.dial.startsWith(q));

  const emit = (d: string, c: DialCountry) => onChange?.(d.length === slots(c.mask) ? `+${c.dial}${d}` : "", c);

  const type = (raw: string) => {
    let c = country;
    let d = raw.replace(/\D/g, "");
    // A pasted international number picks its own country (longest dial prefix wins).
    if (raw.trim().startsWith("+")) {
      const hit = [...countries].sort((a, b) => b.dial.length - a.dial.length).find((x) => d.startsWith(x.dial));
      if (hit) {
        if (hit.dial !== c.dial) c = hit;
        d = d.slice(hit.dial.length);
      }
    }
    d = d.slice(0, slots(c.mask));
    setCountry(c);
    setDigits(d);
    emit(d, c);
  };

  const choose = (c: DialCountry) => {
    setCountry(c);
    const d = digits.slice(0, slots(c.mask));
    setDigits(d);
    emit(d, c);
    setOpen(false);
    setQuery("");
    requestAnimationFrame(() => input.current?.focus());
  };

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${id}-c${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  const onSearchKey = (e: KeyboardEvent) => {
    const last = list.length - 1;
    const move = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last }[e.key];
    if (move !== undefined) setActive(move);
    else if (e.key === "Enter" && list[active]) choose(list[active]);
    else if (e.key === "Escape") {
      setOpen(false);
      trigger.current?.focus();
    } else return;
    e.preventDefault();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root} className={cn("relative w-full", className)}>
        <label htmlFor={`${id}-in`} className="mb-1.5 block text-xs font-medium text-muted-foreground">
          {label}
        </label>
        <div className={cn("flex h-11 items-center rounded-xl border bg-background transition-colors focus-within:ring-2 focus-within:ring-ring", done ? "border-emerald-500/60" : "border-border")}>
          <button
            ref={trigger}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-label={`Country: ${country.name} +${country.dial}`}
            onClick={() => {
              setActive(0);
              setOpen((o) => !o);
            }}
            className="flex h-full shrink-0 items-center gap-1.5 rounded-l-xl border-r border-border pl-3 pr-2 text-sm hover:bg-muted focus-visible:outline-none"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={country.code}
                className="rounded bg-foreground/10 px-1 py-0.5 font-mono text-[10px] font-bold"
                initial={{ y: -12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 12, opacity: 0 }}
              >
                {country.code}
              </motion.span>
            </AnimatePresence>
            <span className="tabular-nums text-muted-foreground">+{country.dial}</span>
            <motion.svg viewBox="0 0 24 24" className="size-3.5 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden animate={{ rotate: open ? 180 : 0 }}>
              <path d="M8 10l4 4 4-4" />
            </motion.svg>
          </button>
          <input
            ref={input}
            id={`${id}-in`}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={format(digits, country.mask)}
            placeholder={country.mask.replace(/#/g, "0")}
            onChange={(e) => type(e.target.value)}
            onPaste={(e) => {
              const t = e.clipboardData.getData("text");
              if (t.trim().startsWith("+")) {
                e.preventDefault();
                type(t);
              }
            }}
            className="h-full min-w-0 flex-1 bg-transparent px-3 font-mono text-sm tabular-nums outline-none placeholder:text-muted-foreground/50"
          />
          <AnimatePresence>
            {done && (
              <motion.span
                className="mr-3 grid size-5 shrink-0 place-items-center rounded-full bg-emerald-500 text-white"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", bounce: 0.5, duration: 0.4 }}
                aria-hidden
              >
                <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <p className="sr-only" aria-live="polite">
          {done ? `Number complete: +${country.dial} ${format(digits, country.mask)}` : ""}
        </p>

        <AnimatePresence>
          {open && (
            <motion.div
              className="absolute left-0 top-full z-30 mt-2 w-full origin-top overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl"
              initial={{ opacity: 0, scale: 0.96, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -6, transition: { duration: 0.12 } }}
              transition={{ type: "spring", bounce: 0.15, duration: 0.3 }}
            >
              <input
                autoFocus
                role="combobox"
                aria-expanded
                aria-controls={`${id}-list`}
                aria-activedescendant={list[active] ? `${id}-c${active}` : undefined}
                aria-label="Search countries"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onSearchKey}
                placeholder="Search country or +code"
                className="h-10 w-full border-b border-border bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
              />
              <ul id={`${id}-list`} role="listbox" aria-label="Countries" className="max-h-56 overflow-y-auto p-1">
                {list.map((c, i) => (
                  <li
                    key={c.code}
                    id={`${id}-c${i}`}
                    role="option"
                    aria-selected={c.code === country.code}
                    onPointerMove={() => setActive(i)}
                    onClick={() => choose(c)}
                    className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm", i === active && "bg-muted")}
                  >
                    <span className="w-7 rounded bg-foreground/10 py-0.5 text-center font-mono text-[10px] font-bold">{c.code}</span>
                    <span className="flex-1 truncate">{c.name}</span>
                    <span className="tabular-nums text-muted-foreground">+{c.dial}</span>
                  </li>
                ))}
                {list.length === 0 && <li className="px-2.5 py-3 text-center text-sm text-muted-foreground">No match</li>}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
