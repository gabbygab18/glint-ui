"use client";

import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

type Emoji = { e: string; name: string };

// A compact starter set: "emoji name and search words", separated by ";".
const RAW: [string, string, string][] = [
  ["smileys", "😀", "😀 grinning happy;😄 smile joy;😂 tears of joy laugh;🥹 holding back tears;😊 blush;😍 heart eyes love;🤩 star struck;😎 cool sunglasses;🤔 thinking;😴 sleeping;😅 sweat relief;😭 crying sob;😡 angry;🥳 party face celebrate;🤯 mind blown;😇 halo angel"],
  ["people", "👋", "👋 wave hello;👍 thumbs up yes;👎 thumbs down no;👏 clap applause;🙌 raised hands hooray;🙏 pray thanks please;💪 strong muscle;✌️ peace victory;🤝 handshake deal;👀 eyes look;🫶 heart hands;🤞 fingers crossed luck;👌 ok perfect;🫡 salute;🧠 brain smart;🤷 shrug"],
  ["nature", "🌿", "🌿 herb leaf plant;🌸 blossom flower;🌻 sunflower;🌵 cactus;🍀 clover luck;🌙 moon night;⭐ star;🌈 rainbow;🔥 fire lit;❄️ snow cold;🌊 wave ocean;🐶 dog puppy;🐱 cat kitty;🦊 fox;🐝 bee;🦋 butterfly"],
  ["food", "🍕", "🍕 pizza;🍔 burger;🌮 taco;🍣 sushi;🍜 noodles ramen;🍩 donut;🍪 cookie;🎂 cake birthday;🍓 strawberry;🥑 avocado;🍋 lemon lime;☕ coffee;🍵 tea matcha;🧋 boba bubble tea;🍺 beer;🥂 cheers toast"],
  ["activity", "⚽", "⚽ soccer football;🏀 basketball;🎾 tennis;🎮 game controller;🎯 target bullseye;🎨 art palette;🎸 guitar music;🎧 headphones;🏆 trophy win;🥇 gold medal first;🎉 party popper tada;🎁 gift present;🚀 rocket launch ship;✈️ plane travel;🏖️ beach vacation;🧘 yoga calm"],
  ["objects", "💡", "💡 idea bulb;💻 laptop computer;📱 phone mobile;⌨️ keyboard;🖱️ mouse;📦 package box;📌 pin;📎 paperclip;🔒 lock secure;🔑 key;🛠️ tools fix;⚙️ gear settings;📈 chart up growth;🗓️ calendar date;✏️ pencil edit;📚 books read"],
  ["symbols", "❤️", "❤️ red heart love;💚 green heart;💜 purple heart;✨ sparkles glint;⚡ zap lightning fast;✅ check done;❌ cross no;⚠️ warning;❓ question;💯 hundred perfect;🔔 bell notify;♻️ recycle;➕ plus add;➖ minus;🆕 new;🔝 top"],
];

const LABELS: Record<string, string> = { recent: "Recent", smileys: "Smileys", people: "People", nature: "Nature", food: "Food", activity: "Activity", objects: "Objects", symbols: "Symbols" };

const CATS = RAW.map(([id, icon, list]) => ({
  id,
  icon,
  items: list.split(";").map((s) => {
    const [e, ...words] = s.split(" ");
    return { e, name: words.join(" ") };
  }),
}));

export interface EmojiTrayProps {
  onPick?: (emoji: string) => void;
  /** Emoji per row. */
  columns?: number;
  /** How many recent picks to remember. */
  recentLimit?: number;
  className?: string;
}

/**
 * A compact emoji picker: search by name, jump between categories with a sliding tab marker,
 * see a big preview of what you're on, and find your recent picks at the top. Arrow keys move
 * through the grid from the search box; Enter picks.
 */
export function EmojiTray({ onPick, columns = 8, recentLimit = 8, className }: EmojiTrayProps) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<Emoji[]>([]);
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState<Emoji | null>(null);
  const [tab, setTab] = useState(CATS[0].id);
  const [popped, setPopped] = useState<{ e: string; n: number } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      const hits = CATS.flatMap((c) => c.items).filter((x) => x.name.includes(q));
      return [{ id: "results", items: hits }];
    }
    return [...(recent.length ? [{ id: "recent", items: recent }] : []), ...CATS.map((c) => ({ id: c.id, items: c.items }))];
  }, [query, recent]);
  const flat = sections.flatMap((s) => s.items);
  const current = hover ?? flat[active] ?? null;

  // Keep the keyboard-selected emoji visible, scrolling only the grid (never the page).
  useEffect(() => {
    const box = scroller.current;
    const el = box?.querySelector<HTMLElement>(`[data-i="${active}"]`);
    if (!box || !el) return;
    const top = el.offsetTop - 28;
    const bottom = el.offsetTop + el.offsetHeight;
    if (top < box.scrollTop) box.scrollTop = top;
    else if (bottom > box.scrollTop + box.clientHeight) box.scrollTop = bottom - box.clientHeight;
  }, [active]);

  const pick = (x: Emoji) => {
    onPick?.(x.e);
    setRecent((r) => [x, ...r.filter((y) => y.e !== x.e)].slice(0, recentLimit));
    setPopped((p) => ({ e: x.e, n: (p?.n ?? 0) + 1 }));
  };

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns }[e.key];
    if (step) setActive((a) => Math.max(0, Math.min(flat.length - 1, a + step)));
    else if (e.key === "Enter" && flat[active]) pick(flat[active]);
    else return;
    setHover(null);
    e.preventDefault();
  };

  const jump = (cat: string) => {
    setQuery("");
    const el = scroller.current?.querySelector<HTMLElement>(`[data-section="${cat}"]`);
    if (el && scroller.current) scroller.current.scrollTo({ top: el.offsetTop - 4, behavior: "smooth" });
  };

  const onScroll = () => {
    const box = scroller.current;
    if (!box || query) return;
    let cur = CATS[0].id;
    box.querySelectorAll<HTMLElement>("[data-section]").forEach((s) => {
      if (s.offsetTop - box.scrollTop <= 24 && s.dataset.section !== "recent") cur = s.dataset.section!;
    });
    setTab(cur);
  };

  const starts = sections.map((_, si) => sections.slice(0, si).reduce((n, x) => n + x.items.length, 0));

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl", className)}>
        <div className="p-2.5 pb-0">
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKey}
            placeholder="Search emoji"
            aria-label="Search emoji"
            role="combobox"
            aria-expanded
            aria-controls={`${id}-grid`}
            aria-activedescendant={flat[active] ? `${id}-${active}` : undefined}
            className="h-9 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <LayoutGroup id={id}>
            <div className="mt-2 flex justify-between" role="tablist" aria-label="Categories">
              {CATS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={!query && tab === c.id}
                  aria-label={LABELS[c.id]}
                  onClick={() => jump(c.id)}
                  className="relative grid size-9 place-items-center rounded-lg text-lg grayscale-[60%] transition hover:grayscale-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-selected:grayscale-0"
                >
                  {c.icon}
                  {!query && tab === c.id && <motion.span layoutId="emoji-tab" className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full bg-primary" transition={{ type: "spring", bounce: 0.2, duration: 0.35 }} />}
                </button>
              ))}
            </div>
          </LayoutGroup>
        </div>

        <div ref={scroller} onScroll={onScroll} id={`${id}-grid`} role="listbox" aria-label="Emoji" className="relative mt-1 h-56 overflow-y-auto border-t border-border px-2.5 pb-2">
          {flat.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No emoji for “{query}”</p>}
          {sections.map((s, si) => (
            <div key={s.id} data-section={s.id} role="group" aria-label={s.id === "results" ? "Results" : LABELS[s.id]}>
              {s.items.length > 0 && <p className="sticky top-0 z-10 bg-popover/95 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground backdrop-blur">{s.id === "results" ? `${s.items.length} results` : LABELS[s.id]}</p>}
              <div className="grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
                {s.items.map((x, k) => {
                  const i = starts[si] + k;
                  return (
                    <motion.button
                      key={`${s.id}-${x.e}`}
                      layout={s.id === "recent"}
                      type="button"
                      id={`${id}-${i}`}
                      data-i={i}
                      role="option"
                      aria-selected={i === active}
                      aria-label={x.name.split(" ")[0]}
                      tabIndex={-1}
                      onClick={() => pick(x)}
                      onPointerEnter={() => setHover(x)}
                      onPointerLeave={() => setHover(null)}
                      whileHover={{ scale: 1.25 }}
                      whileTap={{ scale: 0.9 }}
                      className={cn("grid aspect-square place-items-center rounded-lg text-[22px] leading-none", i === active && !hover && "bg-muted ring-1 ring-primary/50")}
                    >
                      {x.e}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex h-12 items-center gap-3 border-t border-border px-3">
          <motion.span key={popped?.n ?? 0} className="text-2xl" initial={popped ? { scale: 1.6, rotate: -10 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", bounce: 0.6, duration: 0.45 }} aria-hidden>
            {current?.e ?? "✨"}
          </motion.span>
          <p className="truncate text-sm text-muted-foreground">{current ? `:${current.name.split(" ").slice(0, 2).join("_")}:` : "Pick an emoji"}</p>
        </div>
      </div>
    </MotionConfig>
  );
}
