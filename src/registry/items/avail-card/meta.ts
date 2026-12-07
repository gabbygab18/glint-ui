import type { Meta } from "../../types";

export default {
  name: "Avail Card",
  category: "components",
  description: "A \"hire me\" card with a pulsing availability dot, your local time ticking live in your time zone, and an email button that copies the address and flips to a drawn check.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "name", type: "string", default: "Rio Santos", description: "Your name." },
    { name: "role", type: "string", default: "Product designer & front-end dev", description: "Line under the name." },
    { name: "available", type: "boolean", default: true, description: "Open for work, or booked." },
    { name: "timeZone", type: "select", options: ["Asia/Manila", "Europe/London", "America/New_York", "America/Los_Angeles", "UTC"], default: "Asia/Manila", description: "IANA time zone for the clock." },
    { name: "place", type: "string", default: "Manila", description: "Place name next to the clock." },
    { name: "email", type: "string", default: "rio@example.com", description: "Address the button copies." },
    { name: "cta", type: "string", default: "Book a call", description: "Main button label." },
    { name: "href", type: "node", description: "Where the main button links. Hidden when empty." },
    { name: "avatar", type: "node", description: "Photo URL; initials when empty." },
  ],
  usage: `<AvailCard name="Rio Santos" role="Designer" timeZone="Asia/Manila" place="Manila" email="rio@example.com" href="/book" />`,
} satisfies Meta;
