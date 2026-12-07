"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface MentionPerson {
  id: string;
  name: string;
  handle?: string;
}

export interface AtMentionProps {
  people: MentionPerson[];
  defaultValue?: string;
  placeholder?: string;
  rows?: number;
  /** Called with the text and the ids of everyone mentioned in it. */
  onChange?: (value: string, mentionIds: string[]) => void;
  label?: string;
  className?: string;
}

// The textarea and the highlight layer behind it must wrap text identically.
const TEXT = "px-3.5 py-3 text-sm leading-6 whitespace-pre-wrap break-words";
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * A message box with @mentions. Type @ and a list of people pops up right at the caret, filtered
 * as you type; arrows and Enter (or a click) insert them, and mentions get a soft highlight.
 */
export function AtMention({ people, defaultValue = "", placeholder = "Write a message… type @ to mention", rows = 4, onChange, label = "Message", className }: AtMentionProps) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const [trig, setTrig] = useState<{ start: number; query: string; x: number; y: number } | null>(null);
  const [active, setActive] = useState(0);
  const area = useRef<HTMLTextAreaElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLDivElement>(null);

  const pattern = useMemo(
    () => (people.length ? new RegExp(`@(${[...people].sort((a, b) => b.name.length - a.name.length).map((p) => escape(p.name)).join("|")})`, "g") : null),
    [people],
  );

  const matches = trig
    ? people.filter((p) => `${p.name} ${p.handle ?? ""}`.toLowerCase().includes(trig.query.toLowerCase())).slice(0, 6)
    : [];
  const open = matches.length > 0;

  const mentioned = (text: string) => {
    const names = new Set([...(pattern ? text.matchAll(pattern) : [])].map((m) => m[1]));
    return people.filter((p) => names.has(p.name)).map((p) => p.id);
  };

  // Find an "@query" right before the caret and measure where it sits, using a hidden copy
  // of the text that wraps exactly like the textarea.
  const detect = (el: HTMLTextAreaElement) => {
    const caret = el.selectionStart;
    const m = /(^|\s)@([\p{L}\d._-]{0,24})$/u.exec(el.value.slice(0, caret));
    if (!m || !measure.current) return setTrig(null);
    const start = caret - m[2].length - 1;
    const box = measure.current;
    box.textContent = el.value.slice(0, start);
    const mark = document.createElement("span");
    mark.textContent = "@";
    box.appendChild(mark);
    setTrig({ start, query: m[2], x: mark.offsetLeft, y: mark.offsetTop + mark.offsetHeight - el.scrollTop });
    setActive(0);
  };

  const update = (next: string) => {
    setValue(next);
    onChange?.(next, mentioned(next));
  };

  const pick = (p: MentionPerson) => {
    const el = area.current;
    if (!el || !trig) return;
    const end = el.selectionStart;
    const insert = `@${p.name} `;
    update(value.slice(0, trig.start) + insert + value.slice(end));
    setTrig(null);
    const caret = trig.start + insert.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(caret, caret);
    });
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!open) return;
    if (e.key === "ArrowDown") setActive((a) => (a + 1) % matches.length);
    else if (e.key === "ArrowUp") setActive((a) => (a - 1 + matches.length) % matches.length);
    else if (e.key === "Enter" || e.key === "Tab") pick(matches[active]);
    else if (e.key === "Escape") setTrig(null);
    else return;
    e.preventDefault();
  };

  // Highlight layer: the same text, transparent, with mentions marked.
  const parts: { text: string; mention: boolean }[] = [];
  if (pattern) {
    let last = 0;
    for (const m of value.matchAll(pattern)) {
      parts.push({ text: value.slice(last, m.index), mention: false }, { text: m[0], mention: true });
      last = m.index! + m[0].length;
    }
    parts.push({ text: value.slice(last), mention: false });
  } else parts.push({ text: value, mention: false });

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("relative w-full rounded-2xl border border-border bg-background focus-within:ring-2 focus-within:ring-ring", className)}>
        <div ref={shadow} className={cn("pointer-events-none absolute inset-0 overflow-hidden text-transparent", TEXT)} aria-hidden>
          {parts.map((p, i) => (p.mention ? <mark key={i} className="rounded-md bg-primary/30 text-transparent">{p.text}</mark> : <span key={i}>{p.text}</span>))}
          {"​"}
        </div>
        <div ref={measure} className={cn("pointer-events-none invisible absolute inset-0 overflow-hidden", TEXT)} aria-hidden />
        <textarea
          ref={area}
          rows={rows}
          value={value}
          placeholder={placeholder}
          aria-label={label}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open ? `${id}-${matches[active]?.id}` : undefined}
          onChange={(e) => {
            update(e.target.value);
            detect(e.target);
          }}
          onKeyDown={onKey}
          onClick={(e) => detect(e.currentTarget)}
          onBlur={() => setTrig(null)}
          onScroll={(e) => {
            if (shadow.current) shadow.current.scrollTop = e.currentTarget.scrollTop;
          }}
          className={cn("relative block w-full resize-none bg-transparent text-foreground outline-none placeholder:text-muted-foreground", TEXT)}
        />

        <AnimatePresence>
          {open && trig && (
            <motion.ul
              id={`${id}-list`}
              role="listbox"
              aria-label="People"
              className="absolute z-20 w-56 overflow-hidden rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-2xl"
              style={{ left: `min(${trig.x}px, calc(100% - 14rem))`, top: trig.y + 6 }}
              initial={{ opacity: 0, y: -4, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.1 } }}
              transition={{ type: "spring", bounce: 0.2, duration: 0.3 }}
            >
              {matches.map((p, i) => (
                <li
                  key={p.id}
                  id={`${id}-${p.id}`}
                  role="option"
                  aria-selected={i === active}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => pick(p)}
                  onPointerEnter={() => setActive(i)}
                  className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm", i === active && "bg-muted")}
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#d9ff6b,#38bdf8)] text-[10px] font-bold text-black/75" aria-hidden>
                    {p.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{p.name}</span>
                    {p.handle && <span className="block truncate text-xs text-muted-foreground">@{p.handle}</span>}
                  </span>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
