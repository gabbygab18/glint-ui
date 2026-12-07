"use client";

import { LayoutGroup, MotionConfig, motion, useMotionValue } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { cn } from "@/lib/utils";

export interface BoardLane {
  id: string;
  title: string;
}

export interface BoardCard {
  id: string;
  title: string;
  /** Lane id the card starts in. */
  lane: string;
  tag?: string;
}

export interface LaneBoardProps {
  lanes: BoardLane[];
  cards: BoardCard[];
  /** Called after a card is dropped or moved with the keyboard. */
  onMove?: (cardId: string, laneId: string, index: number) => void;
  className?: string;
}

type Order = Record<string, string[]>;
type Drag = { id: string; ox: number; oy: number; w: number; h: number };

/**
 * A small kanban board. Drag a card and it lifts and tilts while the other cards make room;
 * drop it and it settles into the gap. Keyboard: focus a card, then Left/Right moves it between
 * lanes and Up/Down reorders it.
 */
export function LaneBoard({ lanes, cards, onMove, className }: LaneBoardProps) {
  const group = useId();
  const byId = useMemo(() => Object.fromEntries(cards.map((c) => [c.id, c])), [cards]);
  const [order, setOrder] = useState<Order>(() => Object.fromEntries(lanes.map((l) => [l.id, cards.filter((c) => c.lane === l.id).map((c) => c.id)])));
  const [drag, setDrag] = useState<Drag | null>(null);
  const [said, setSaid] = useState("");
  const board = useRef<HTMLDivElement>(null);
  const columns = useRef<Record<string, HTMLDivElement | null>>({});
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const target = useRef<{ lane: string; index: number } | null>(null);
  const focusAfter = useRef<string | null>(null);

  // Keep keyboard focus on a card after it moves to another lane (it re-mounts there).
  useEffect(() => {
    const id = focusAfter.current;
    if (!id) return;
    focusAfter.current = null;
    board.current?.querySelector<HTMLElement>(`[data-card="${id}"]`)?.focus();
  }, [order]);

  const place = (o: Order, id: string, lane: string, index: number): Order => {
    const from = Object.keys(o).find((k) => o[k].includes(id));
    if (!from) return o;
    const next = { ...o, [from]: o[from].filter((c) => c !== id) };
    const list = [...next[lane]];
    list.splice(Math.max(0, Math.min(index, list.length)), 0, id);
    if (from === lane && o[from].indexOf(id) === list.indexOf(id)) return o;
    return { ...next, [lane]: list };
  };

  const laneTitle = (id: string) => lanes.find((l) => l.id === id)?.title ?? id;

  const start = (e: ReactPointerEvent<HTMLButtonElement>, id: string) => {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    const sx = e.clientX;
    const sy = e.clientY;
    let dragging = false;
    let off = { ox: 0, oy: 0 };

    const move = (ev: PointerEvent) => {
      const b = board.current!.getBoundingClientRect();
      if (!dragging) {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
        dragging = true;
        const r = el.getBoundingClientRect();
        const ox = sx - r.left;
        const oy = sy - r.top;
        x.set(r.left - b.left);
        y.set(r.top - b.top);
        off = { ox, oy };
        setDrag({ id, ox, oy, w: r.width, h: r.height });
        target.current = null;
      }
      x.set(ev.clientX - b.left - off.ox);
      y.set(ev.clientY - b.top - off.oy);

      // Which lane is under the pointer (or the nearest one), and where in it.
      let lane = lanes[0].id;
      let best = Infinity;
      for (const l of lanes) {
        const r = columns.current[l.id]?.getBoundingClientRect();
        if (!r) continue;
        const d = ev.clientX < r.left ? r.left - ev.clientX : ev.clientX > r.right ? ev.clientX - r.right : 0;
        if (d < best) [best, lane] = [d, l.id];
      }
      const others = [...(columns.current[lane]?.querySelectorAll<HTMLElement>("[data-card]") ?? [])].filter((n) => n.dataset.card !== id);
      const index = others.filter((n) => {
        const r = n.getBoundingClientRect();
        return r.top + r.height / 2 < ev.clientY;
      }).length;
      target.current = { lane, index };
      setOrder((o) => place(o, id, lane, index));
    };

    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (!dragging) return;
      setDrag(null);
      if (target.current) onMove?.(id, target.current.lane, target.current.index);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const onKey = (e: KeyboardEvent, id: string) => {
    const lane = Object.keys(order).find((k) => order[k].includes(id))!;
    const li = lanes.findIndex((l) => l.id === lane);
    const idx = order[lane].indexOf(id);
    let to: { lane: string; index: number } | null = null;
    if (e.key === "ArrowRight" && li < lanes.length - 1) to = { lane: lanes[li + 1].id, index: idx };
    else if (e.key === "ArrowLeft" && li > 0) to = { lane: lanes[li - 1].id, index: idx };
    else if (e.key === "ArrowUp" && idx > 0) to = { lane, index: idx - 1 };
    else if (e.key === "ArrowDown" && idx < order[lane].length - 1) to = { lane, index: idx + 1 };
    if (!to) return;
    e.preventDefault();
    const dest = to;
    focusAfter.current = id;
    setOrder((o) => place(o, id, dest.lane, dest.index));
    const index = Math.min(dest.index, order[dest.lane].length - (dest.lane === lane ? 1 : 0));
    setSaid(`${byId[id].title} moved to ${laneTitle(dest.lane)}, position ${index + 1}.`);
    onMove?.(id, dest.lane, index);
  };

  const spring = { type: "spring", bounce: 0.18, duration: 0.45 } as const;

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={group}>
        <div ref={board} className={cn("relative grid select-none gap-3", className)} style={{ gridTemplateColumns: `repeat(${lanes.length}, minmax(0, 1fr))` }}>
          {lanes.map((lane) => (
            <div
              key={lane.id}
              ref={(el) => {
                columns.current[lane.id] = el;
              }}
              className="flex min-h-48 flex-col rounded-2xl bg-muted/60 p-2"
            >
              <p className="flex items-center justify-between px-2 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {lane.title}
                <span className="rounded-full bg-background px-1.5 py-0.5 text-[10px] tabular-nums">{order[lane.id].length}</span>
              </p>
              <ul className="flex flex-1 flex-col gap-2" aria-label={lane.title}>
                {order[lane.id].map((id) =>
                  drag?.id === id ? (
                    <motion.li
                      key={`slot-${id}`}
                      layout
                      transition={spring}
                      className="rounded-xl border-2 border-dashed border-primary/50 bg-primary/5"
                      style={{ height: drag.h }}
                      aria-hidden
                    />
                  ) : (
                    <motion.li key={id} layout layoutId={id} transition={spring}>
                      <button
                        type="button"
                        data-card={id}
                        onPointerDown={(e) => start(e, id)}
                        onKeyDown={(e) => onKey(e, id)}
                        aria-roledescription="draggable card"
                        aria-describedby={`${group}-help`}
                        className="w-full cursor-grab touch-none rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Face card={byId[id]} />
                      </button>
                    </motion.li>
                  ),
                )}
              </ul>
            </div>
          ))}

          {drag && (
            <motion.div
              layoutId={drag.id}
              className="pointer-events-none absolute left-0 top-0 z-50 cursor-grabbing"
              style={{ x, y, width: drag.w }}
              initial={{ rotate: 0, scale: 1 }}
              animate={{ rotate: 2.5, scale: 1.04 }}
              transition={spring}
            >
              <Face card={byId[drag.id]} lifted />
            </motion.div>
          )}
        </div>
        <p id={`${group}-help`} className="sr-only">
          Use the arrow keys to move this card between lanes and up or down.
        </p>
        <p className="sr-only" aria-live="polite">
          {said}
        </p>
      </LayoutGroup>
    </MotionConfig>
  );
}

function Face({ card, lifted }: { card: BoardCard; lifted?: boolean }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-3 text-card-foreground shadow-sm", lifted && "shadow-2xl ring-1 ring-primary/40")}>
      <p className="text-sm font-medium leading-snug">{card.title}</p>
      {card.tag && <span className="mt-2 inline-block rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-foreground">{card.tag}</span>}
    </div>
  );
}
