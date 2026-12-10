"use client";

import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface MorphSelectProps {
  options: string[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}

/**
 * A select whose button grows into the menu: the box stretches open around the options and the
 * chosen label glides into its row, then everything folds back into the button when you pick.
 * Arrow keys, Home/End, type-to-jump, Enter to pick, Escape to close.
 */
export function MorphSelect({ options, value: valueProp, defaultValue, onChange, label, placeholder = "Choose…", className }: MorphSelectProps) {
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const show = () => {
    setActive(Math.max(0, options.indexOf(value ?? "")));
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) requestAnimationFrame(() => trigger.current?.focus());
  };
  const pick = (v: string) => {
    setInner(v);
    onChange?.(v);
    close();
  };

  // Focus the list once it exists; close on a click anywhere else.
  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${id}-o${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  const onListKey = (e: KeyboardEvent) => {
    const last = options.length - 1;
    const move = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last }[e.key];
    if (move !== undefined) setActive(move);
    else if (e.key === "Enter" || e.key === " ") pick(options[active]);
    else if (e.key === "Tab") return close(false);
    else if (e.key === "Escape") close();
    else if (e.key.length === 1) {
      // Jump to the next option starting with the typed letter.
      const k = e.key.toLowerCase();
      const order = [...options.slice(active + 1), ...options.slice(0, active + 1)];
      const hit = order.find((o) => o.toLowerCase().startsWith(k));
      if (hit) setActive(options.indexOf(hit));
      else return;
    } else return;
    e.preventDefault();
  };

  const chevron = (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 10l4 4 4-4" />
    </svg>
  );
  const text = (v: string | undefined) => (
    <motion.span layoutId={`${id}-label`} layout="position" className={cn("truncate", !v && "text-muted-foreground")}>
      {v ?? placeholder}
    </motion.span>
  );

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", bounce: 0.18, duration: 0.42 }}>
      <LayoutGroup id={id}>
        <div className={cn("w-full", className)}>
          {label && (
            <p id={`${id}-l`} className="mb-1.5 text-xs font-medium text-muted-foreground">
              {label}
            </p>
          )}
          <div ref={root} className="relative h-11">
            {!open ? (
              <motion.button
                ref={trigger}
                type="button"
                layoutId={`${id}-shell`}
                aria-haspopup="listbox"
                aria-expanded={false}
                aria-labelledby={label ? `${id}-l ${id}-t` : undefined}
                id={`${id}-t`}
                onClick={show}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    show();
                  }
                }}
                className="absolute inset-x-0 top-0 flex h-11 items-center justify-between gap-2 border border-border bg-background px-3.5 text-left text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                style={{ borderRadius: 14 }}
              >
                {text(value)}
                {chevron}
              </motion.button>
            ) : (
              <motion.div
                layoutId={`${id}-shell`}
                className="absolute inset-x-0 top-0 z-30 overflow-hidden border border-border bg-popover text-popover-foreground shadow-2xl"
                style={{ borderRadius: 18 }}
              >
                <div className="flex h-11 items-center justify-between gap-2 px-3.5 text-sm font-medium">
                  <span className="truncate text-xs text-muted-foreground">{label ?? placeholder}</span>
                  <span className="rotate-180">{chevron}</span>
                </div>
                <ul
                  ref={list}
                  role="listbox"
                  tabIndex={0}
                  aria-labelledby={label ? `${id}-l` : undefined}
                  aria-label={label ? undefined : placeholder}
                  aria-activedescendant={`${id}-o${active}`}
                  onKeyDown={onListKey}
                  className="max-h-64 overflow-y-auto px-1.5 pb-1.5 focus:outline-none"
                >
                  {options.map((o, i) => (
                    <li
                      key={o}
                      id={`${id}-o${i}`}
                      role="option"
                      aria-selected={o === value}
                      onPointerMove={() => setActive(i)}
                      onClick={() => pick(o)}
                      className={cn("relative flex h-9 cursor-pointer items-center justify-between rounded-[10px] px-2.5 text-sm", i === active && "bg-muted")}
                    >
                      {o === value ? (
                        text(o)
                      ) : (
                        <motion.span className="truncate" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.04 + Math.min(i, 8) * 0.02 } }}>
                          {o}
                        </motion.span>
                      )}
                      <AnimatePresence>
                        {o === value && (
                          <motion.svg viewBox="0 0 24 24" className="size-4 text-primary" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}>
                            <path d="M5 12.5l4.5 4.5L19 7.5" />
                          </motion.svg>
                        )}
                      </AnimatePresence>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </div>
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
