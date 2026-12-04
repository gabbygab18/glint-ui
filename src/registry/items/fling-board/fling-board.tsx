"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface FlingItem {
  id: string;
  /** Shown in the card's header, which is also the drag handle. */
  title: string;
  content: ReactNode;
}

export interface FlingBoardProps {
  items: FlingItem[];
  /** Cards fall to the floor and stack there. Turning it off gives them a little float. */
  gravity?: boolean;
  /** How much speed a wall hit keeps, 0 to 1. */
  bounce?: number;
  /** How quickly a thrown card slows down, 0 (never) to 1 (at once). */
  friction?: number;
  className?: string;
}

type Body = { x: number; y: number; vx: number; vy: number; w: number; h: number; held: boolean; trail: [number, number, number][] };

const GRAVITY = 2400; // px/s²

/**
 * A board of control cards you can grab by the header and throw: they glide, bounce off the
 * walls and settle, and with gravity on they drop to the floor. The controls inside stay usable.
 * The loop only runs while something moves and writes transforms directly, not React state.
 * Arrow keys on a header move that card; reduced motion drops cards where you let go.
 */
export function FlingBoard({ items, gravity = false, bounce = 0.55, friction = 0.12, className }: FlingBoardProps) {
  const board = useRef<HTMLDivElement>(null);
  const cards = useRef(new Map<string, HTMLDivElement>());
  const bodies = useRef(new Map<string, Body>());
  const settings = useRef({ gravity, bounce, friction });
  // The physics loop reads the latest settings from this ref.
  useEffect(() => {
    settings.current = { gravity, bounce, friction };
  }, [gravity, bounce, friction]);
  const wake = useRef<() => void>(() => {});
  const order = useRef<string[]>([]);

  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = 0;

    const place = (id: string) => {
      const b = bodies.current.get(id);
      const node = cards.current.get(id);
      if (b && node) node.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
    };

    // First layout: cards spread across the board in rows.
    const W0 = el.clientWidth;
    let cx = 16;
    let cy = 16;
    let rowH = 0;
    for (const item of items) {
      const node = cards.current.get(item.id);
      if (!node) continue;
      const w = node.offsetWidth;
      const h = node.offsetHeight;
      if (cx + w > W0 - 16 && cx > 16) {
        cx = 16;
        cy += rowH + 16;
        rowH = 0;
      }
      bodies.current.set(item.id, { x: cx, y: cy, vx: 0, vy: 0, w, h, held: false, trail: [] });
      cx += w + 16;
      rowH = Math.max(rowH, h);
      place(item.id);
    }

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      const W = el.clientWidth;
      const H = el.clientHeight;
      const { gravity: g, bounce: k, friction: f } = settings.current;
      const drag = Math.pow(1 - f, dt * 10); // frame-rate independent slowdown
      let moving = false;

      const list = [...bodies.current.values()];
      const supported = new Set<Body>();

      for (const b of list) {
        if (b.held) continue;
        if (g) b.vy += GRAVITY * dt;
        b.vx *= drag;
        if (!g) b.vy *= drag;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }

      // Cards push each other apart along the shallower overlap, so they pile up instead of
      // passing through. A held card acts like a wall. A card resting on another counts as
      // supported, which lets the loop go to sleep once a pile settles.
      // ponytail: checks every pair, fine for the handful of cards a board holds; use a grid
      // or sweep-and-prune if a board ever carries dozens.
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const a = list[i];
            const c = list[j];
            const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x);
            const oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
            if (ox <= 0 || oy <= 0 || (a.held && c.held)) continue;
            const share = a.held ? [0, 1] : c.held ? [1, 0] : [0.5, 0.5];
            if (oy < ox) {
              const [top, bottom] = a.y < c.y ? [a, c] : [c, a];
              const [st, sb] = top === a ? share : [share[1], share[0]];
              top.y -= oy * st;
              bottom.y += oy * sb;
              if (!top.held) top.vy = Math.min(top.vy, bottom.vy) * (g ? 0 : k);
              if (!bottom.held && !g) bottom.vy = Math.max(bottom.vy, 0) * k;
              supported.add(top);
            } else {
              const [left, right] = a.x < c.x ? [a, c] : [c, a];
              const [sl, sr] = left === a ? share : [share[1], share[0]];
              left.x -= ox * sl;
              right.x += ox * sr;
              const v = (left.vx + right.vx) / 2;
              if (!left.held) left.vx = Math.min(left.vx, v) * k;
              if (!right.held) right.vx = Math.max(right.vx, v) * k;
            }
          }
        }
      }

      for (const [id, b] of bodies.current) {
        if (b.held) {
          moving = true;
          continue;
        }
        if (b.x < 0) [b.x, b.vx] = [0, -b.vx * k];
        if (b.x + b.w > W) [b.x, b.vx] = [W - b.w, -b.vx * k];
        if (b.y < 0) [b.y, b.vy] = [0, -b.vy * k];
        const floor = H - b.h;
        if (b.y >= floor) {
          b.y = floor;
          b.vy = Math.abs(b.vy) < 120 ? 0 : -b.vy * k;
          supported.add(b);
        }
        // Anything sitting on the floor or a pile slides to a stop quickly.
        if (g && supported.has(b)) b.vx *= Math.pow(0.02, dt);
        const resting = Math.hypot(b.vx, b.vy) < 8 && (!g || supported.has(b));
        if (resting) b.vx = b.vy = 0;
        else moving = true;
        place(id);
      }
      raf = moving ? requestAnimationFrame(step) : 0;
    };

    wake.current = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    // Reduced motion: gravity just sets cards on the floor, no fall.
    if (reduce) {
      wake.current = () => {
        const H = el.clientHeight;
        for (const [id, b] of bodies.current) {
          b.vx = b.vy = 0;
          if (settings.current.gravity) b.y = H - b.h;
          place(id);
        }
      };
    }

    const ro = new ResizeObserver(() => wake.current());
    ro.observe(el);
    wake.current();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
    // Layout runs once per set of items; physics settings are read through a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.map((i) => i.id).join("|")]);

  // Gravity switched off: a small upward pop so the cards float back into the room.
  // Not on first mount, only when gravity actually changes from on to off.
  const hadGravity = useRef(gravity);
  useEffect(() => {
    const switchedOff = hadGravity.current && !gravity;
    hadGravity.current = gravity;
    if (switchedOff && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let i = 0;
      for (const b of bodies.current.values()) {
        b.vy -= 380 + (i % 3) * 90;
        b.vx += (i % 2 ? 1 : -1) * 60;
        i++;
      }
    }
    wake.current();
  }, [gravity]);

  const bringToFront = (id: string) => {
    order.current = [...order.current.filter((x) => x !== id), id];
    order.current.forEach((x, z) => {
      const node = cards.current.get(x);
      if (node) node.style.zIndex = String(z + 1);
    });
  };

  const grab = (id: string) => (e: PointerEvent<HTMLDivElement>) => {
    const b = bodies.current.get(id);
    const el = board.current;
    if (!b || !el) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    bringToFront(id);
    const box = el.getBoundingClientRect();
    const ox = e.clientX - box.left - b.x;
    const oy = e.clientY - box.top - b.y;
    b.held = true;
    b.vx = b.vy = 0;
    b.trail = [[e.clientX, e.clientY, performance.now()]];
    wake.current();

    const move = (ev: globalThis.PointerEvent) => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      b.x = Math.max(0, Math.min(W - b.w, ev.clientX - box.left - ox));
      b.y = Math.max(0, Math.min(H - b.h, ev.clientY - box.top - oy));
      b.trail.push([ev.clientX, ev.clientY, performance.now()]);
      if (b.trail.length > 6) b.trail.shift();
      const node = cards.current.get(id);
      if (node) node.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
    };
    const up = () => {
      // Throw speed from the last ~100ms of pointer movement.
      const t = b.trail;
      const a = t[0];
      const z = t[t.length - 1];
      const span = (z[2] - a[2]) / 1000;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (span > 0 && !reduce) {
        b.vx = Math.max(-3000, Math.min(3000, (z[0] - a[0]) / span));
        b.vy = Math.max(-3000, Math.min(3000, (z[1] - a[1]) / span));
      }
      b.held = false;
      wake.current();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const nudge = (id: string) => (e: KeyboardEvent<HTMLDivElement>) => {
    const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    const b = bodies.current.get(id);
    const el = board.current;
    if (!d || !b || !el) return;
    e.preventDefault();
    b.x = Math.max(0, Math.min(el.clientWidth - b.w, b.x + d[0]));
    b.y = Math.max(0, Math.min(el.clientHeight - b.h, b.y + d[1]));
    b.vx = b.vy = 0;
    bringToFront(id);
    const node = cards.current.get(id);
    if (node) node.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
    wake.current();
  };

  return (
    <div ref={board} className={cn("relative h-96 w-full touch-none overflow-hidden rounded-3xl", className)}>
      {items.map((item) => (
        <div
          key={item.id}
          ref={(node) => {
            if (node) cards.current.set(item.id, node);
            else cards.current.delete(item.id);
          }}
          className="absolute left-0 top-0 w-max rounded-2xl border border-border bg-card text-card-foreground shadow-xl will-change-transform"
        >
          <div
            role="button"
            tabIndex={0}
            aria-roledescription="movable card"
            aria-label={`Move ${item.title}. Drag to throw, or use the arrow keys.`}
            onPointerDown={grab(item.id)}
            onKeyDown={nudge(item.id)}
            className="flex cursor-grab items-center justify-between gap-6 rounded-t-2xl px-3.5 pb-1 pt-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:cursor-grabbing"
          >
            {item.title}
            <span aria-hidden className="grid grid-cols-3 gap-[2px]">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} className="size-[3px] rounded-full bg-current opacity-60" />
              ))}
            </span>
          </div>
          <div className="px-3.5 pb-3.5 pt-1">{item.content}</div>
        </div>
      ))}
    </div>
  );
}
