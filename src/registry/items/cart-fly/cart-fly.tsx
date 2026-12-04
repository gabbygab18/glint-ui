"use client";

import { AnimatePresence, MotionConfig, motion, useAnimate } from "motion/react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface CartProduct {
  id: string;
  name: string;
  price: string;
  image: string;
}

export interface CartFlyProps {
  products: CartProduct[];
  /** Called once the product lands in the cart. */
  onAdd?: (product: CartProduct) => void;
  /** Seconds the flight takes. */
  duration?: number;
  /** How high the flight arcs above its straight path, in pixels. */
  arc?: number;
  className?: string;
}

type Flight = { key: number; product: CartProduct; x: number; y: number; dx: number; dy: number; size: number };

/**
 * A product grid where "Add to cart" sends a copy of the product photo flying along an arc
 * into the cart icon. When it lands the cart bumps and the count pops up by one.
 */
export function CartFly({ products, onAdd, duration = 0.75, arc = 90, className }: CartFlyProps) {
  const root = useRef<HTMLDivElement>(null);
  const images = useRef<Record<string, HTMLImageElement | null>>({});
  const [cart, bump] = useAnimate<HTMLButtonElement>();
  const [count, setCount] = useState(0);
  const [flights, setFlights] = useState<Flight[]>([]);
  const seq = useRef(0);

  const add = (product: CartProduct) => {
    const img = images.current[product.id];
    const box = root.current?.getBoundingClientRect();
    if (!img || !box || !cart.current) return;
    const from = img.getBoundingClientRect();
    const to = cart.current.getBoundingClientRect();
    const size = Math.min(from.width, from.height, 96);
    const x = from.left - box.left + (from.width - size) / 2;
    const y = from.top - box.top + (from.height - size) / 2;
    const flight = {
      key: ++seq.current,
      product,
      x,
      y,
      size,
      dx: to.left - box.left + to.width / 2 - (x + size / 2),
      dy: to.top - box.top + to.height / 2 - (y + size / 2),
    };
    setFlights((f) => [...f, flight]);
  };

  const land = (flight: Flight) => {
    setFlights((f) => f.filter((x) => x.key !== flight.key));
    setCount((c) => c + 1);
    if (cart.current) bump(cart.current, { scale: [1, 1.25, 0.92, 1], rotate: [0, -10, 6, 0] }, { duration: 0.45 });
    onAdd?.(flight.product);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root} className={cn("relative w-full", className)}>
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-lg font-semibold text-foreground">Shop</p>
          <button
            ref={cart}
            type="button"
            aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
            className="relative grid size-11 place-items-center rounded-full border border-border bg-card text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M6 7h15l-1.5 8.5a2 2 0 0 1-2 1.5H9.1a2 2 0 0 1-2-1.6L5 3H2.5" />
              <circle cx="9.5" cy="20.5" r="1.3" />
              <circle cx="17.5" cy="20.5" r="1.3" />
            </svg>
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={count}
                  className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground ring-2 ring-background"
                  initial={{ scale: 0.3, y: -6 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: "spring", bounce: 0.6, duration: 0.45 }}
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>

        <ul className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-3">
          {products.map((p) => (
            <li key={p.id} className="overflow-hidden rounded-2xl border border-border bg-card text-card-foreground">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={(el) => {
                  images.current[p.id] = el;
                }}
                src={p.image}
                alt=""
                loading="lazy"
                className="aspect-square w-full bg-muted object-cover"
              />
              <div className="p-3">
                <p className="truncate text-sm font-medium">{p.name}</p>
                <p className="text-sm text-muted-foreground">{p.price}</p>
                <button
                  type="button"
                  onClick={() => add(p)}
                  aria-label={`Add ${p.name} to cart`}
                  className="mt-2 h-8 w-full rounded-full bg-primary text-xs font-semibold text-primary-foreground transition-transform hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Add to cart
                </button>
              </div>
            </li>
          ))}
        </ul>

        {flights.map((f) => (
           
          <motion.img
            key={f.key}
            src={f.product.image}
            alt=""
            aria-hidden
            className="pointer-events-none absolute z-50 rounded-xl object-cover shadow-xl ring-2 ring-background"
            style={{ left: f.x, top: f.y, width: f.size, height: f.size }}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: f.dx, y: [0, Math.min(0, f.dy) - arc, f.dy], scale: [1, 0.7, 0.18], opacity: [1, 1, 0.6] }}
            transition={{
              x: { duration, ease: [0.4, 0, 0.6, 1] },
              y: { duration, times: [0, 0.4, 1], ease: ["easeOut", "easeIn"] },
              scale: { duration, times: [0, 0.4, 1] },
              opacity: { duration, times: [0, 0.8, 1] },
            }}
            onAnimationComplete={() => land(f)}
          />
        ))}
      </div>
    </MotionConfig>
  );
}
