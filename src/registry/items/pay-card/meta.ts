import type { Meta } from "../../types";

export default {
  name: "Pay Card",
  category: "components",
  description: "A card payment form with a live card preview. Digits slide onto the card as you type, brand and colors switch as soon as they're known, a frame glides to the field you're on, and the card flips over for the security code. Checks the number and expiry first.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "submitLabel", type: "string", default: "Pay $24.00", description: "Button label." },
    { name: "onSubmit", type: "node", description: "({ number, name, expiry, cvc, brand }) => void | Promise; runs only when every field is valid." },
  ],
  usage: `<PayCard submitLabel="Pay $24.00" onSubmit={(card) => tokenizeWithYourProvider(card)} />`,
} satisfies Meta;
