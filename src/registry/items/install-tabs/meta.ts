import type { Meta } from "../../types";

export default {
  name: "Install Tabs",
  category: "components",
  description: "An install command with a tab per package manager. Switching tabs keeps the words the commands share in place and only swaps the ones that differ, so the package name stays put while pnpm becomes bun. One click copies it.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "pkg", type: "string", default: "motion lucide-react", description: "Package(s) to install." },
    { name: "dev", type: "boolean", default: false, description: "Install as a dev dependency." },
    { name: "defaultManager", type: "select", options: ["npm", "pnpm", "yarn", "bun"], default: "npm", description: "Tab shown first." },
    { name: "commands", type: "node", description: "Your own command per manager: { npm?, pnpm?, yarn?, bun? }." },
  ],
  usage: `<InstallTabs pkg="motion" />

<InstallTabs commands={{ npm: "npx my-cli init", pnpm: "pnpm dlx my-cli init", yarn: "yarn dlx my-cli init", bun: "bunx my-cli init" }} />`,
} satisfies Meta;
