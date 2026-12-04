import type { Meta } from "../../types";

export default {
  name: "Passcode Pad",
  category: "components",
  description: "A lock-screen keypad: each digit pops a dot full, a wrong code shakes the row and clears it, the right one turns the dots green. Works with taps or the keyboard, and the check can be async.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "length", type: "number", min: 3, max: 8, step: 1, default: 4, description: "Number of digits." },
    { name: "title", type: "string", default: "Enter passcode", description: "Heading above the dots." },
    { name: "keyboard", type: "boolean", default: true, description: "Accept digits and Backspace from the keyboard." },
    { name: "onComplete", type: "node", description: "(code) => boolean | Promise<boolean>. True unlocks." },
  ],
  usage: `<PasscodePad onComplete={(code) => verifyPin(code)} />`,
} satisfies Meta;
