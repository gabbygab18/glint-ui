import type { Meta } from "../../types";

export default {
  name: "Dial Field",
  category: "components",
  description: "A phone number field with a country picker. Digits fall into the country's usual spacing as you type, pasting a full +44 number switches the country by itself, and a check pops in once the number is complete. The picker searches by name, code or dial prefix.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "label", type: "string", default: "Phone", description: "Field label." },
    { name: "defaultCountry", type: "select", options: ["US", "CA", "GB", "PH", "AU", "IN", "JP", "DE", "FR", "ES", "BR", "MX", "SG", "KR", "NG", "ZA"], default: "PH", description: "Country picked at first." },
    { name: "countries", type: "node", description: "Your own list of { code, name, dial, mask } (# marks a digit)." },
    { name: "onChange", type: "node", description: '(e164, country) => void. e164 is "" until the number is complete.' },
  ],
  usage: `<DialField defaultCountry="PH" onChange={(phone) => setForm({ ...form, phone })} />`,
} satisfies Meta;
