import type { Meta } from "../../types";

export default {
  name: "Seat Map",
  category: "components",
  description: "A cinema seat picker. Tap seats and they pop into your picks, sold seats are crossed out, the rows nearest the screen cost more, and a running total lists your seats as removable chips. Picking past the limit shakes. Arrow keys walk the room.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "rows", type: "number", min: 4, max: 12, step: 1, default: 8, description: "Number of rows." },
    { name: "seatsPerRow", type: "number", min: 6, max: 14, step: 1, default: 10, description: "Seats in each row." },
    { name: "aisleAfter", type: "number", min: 0, max: 10, step: 1, default: 5, description: "Aisle gap after this seat (0 for none)." },
    { name: "maxSeats", type: "number", min: 1, max: 10, step: 1, default: 6, description: "Most seats one person can pick." },
    { name: "price", type: "number", min: 5, max: 30, step: 1, default: 12, description: "Normal seat price." },
    { name: "premiumRows", type: "number", min: 0, max: 4, step: 1, default: 2, description: "Front rows at the premium price." },
    { name: "premiumPrice", type: "number", min: 5, max: 40, step: 1, default: 18, description: "Premium seat price." },
    { name: "currency", type: "string", default: "$", description: "Currency symbol." },
    { name: "taken", type: "node", description: 'Sold seat ids, e.g. ["C4", "C5"].' },
    { name: "onChange", type: "node", description: "(seats, total) => void." },
  ],
  usage: `<SeatMap taken={soldSeats} premiumRows={2} onChange={(seats, total) => setCart({ seats, total })} />`,
} satisfies Meta;
