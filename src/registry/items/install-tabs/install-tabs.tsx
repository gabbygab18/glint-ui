"use client";

import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

const MANAGERS = ["npm", "pnpm", "yarn", "bun"] as const;
type Manager = (typeof MANAGERS)[number];

export interface InstallTabsProps {
  /** Package(s) to install, e.g. "motion" or "motion lucide-react". */
  pkg?: string;
  /** Install as a dev dependency. */
  dev?: boolean;
  /** Write your own command per manager instead (e.g. for `dlx` / `npx`). */
  commands?: Partial<Record<Manager, string>>;
  defaultManager?: Manager;
  className?: string;
}

const build = (m: Manager, pkg: string, dev: boolean) =>
  m === "npm" ? `npm install ${dev ? "-D " : ""}${pkg}` : `${m} add ${dev ? "-D " : ""}${pkg}`;

/**
 * An install command with a tab per package manager. Switching tabs keeps the words the commands
 * share in place and only swaps the ones that differ, so `add motion` stays put while `pnpm`
 * becomes `bun`. One click copies the command; the icon turns into a check.
 */
export function InstallTabs({ pkg = "motion", dev = false, commands, defaultManager = "npm", className }: InstallTabsProps) {
  const [m, setM] = useState<Manager>(defaultManager);
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const id = useId();
  const cmd = commands?.[m] ?? build(m, pkg, dev);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Words keyed by text plus how many times that word came before, so shared words keep their identity.
  const seen: Record<string, number> = {};
  const words = cmd.split(" ").map((w) => {
    seen[w] = (seen[w] ?? 0) + 1;
    return { w, key: `${w}#${seen[w]}` };
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked (e.g. insecure page): leave the text selectable instead.
    }
  };

  const onTabKey = (e: KeyboardEvent) => {
    const k = MANAGERS.indexOf(m);
    const next = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: MANAGERS.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const n = MANAGERS[(next + MANAGERS.length) % MANAGERS.length];
    setM(n);
    document.getElementById(`${id}-${n}`)?.focus();
  };

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}>
      <LayoutGroup id={id}>
        <div className={cn("w-full overflow-hidden rounded-2xl border border-border bg-zinc-950 text-zinc-100 shadow-xl", className)}>
          <div role="tablist" aria-label="Package manager" onKeyDown={onTabKey} className="flex gap-1 border-b border-white/10 px-2 pt-2">
            {MANAGERS.map((x) => (
              <button
                key={x}
                id={`${id}-${x}`}
                type="button"
                role="tab"
                aria-selected={m === x}
                aria-controls={`${id}-panel`}
                tabIndex={m === x ? 0 : -1}
                onClick={() => setM(x)}
                className={cn(
                  "relative px-3 pb-2 pt-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  m === x ? "text-white" : "text-zinc-500 hover:text-zinc-300",
                )}
              >
                {x}
                {m === x && <motion.span layoutId="it-line" className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-[var(--primary)]" />}
              </button>
            ))}
          </div>
          <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${m}`} className="flex items-center gap-3 px-4 py-3.5">
            <span className="select-none font-mono text-sm text-zinc-500" aria-hidden>
              $
            </span>
            <code className="flex min-w-0 flex-1 flex-wrap gap-x-[0.6ch] overflow-hidden font-mono text-sm">
              <AnimatePresence mode="popLayout" initial={false}>
                {words.map(({ w, key }) => (
                  <motion.span
                    key={key}
                    layout="position"
                    className={cn(w === pkg || pkg.split(" ").includes(w) ? "text-[var(--primary)]" : w.startsWith("-") ? "text-zinc-400" : "text-zinc-100")}
                    initial={{ opacity: 0, y: -10, filter: "blur(3px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: 10, filter: "blur(3px)" }}
                  >
                    {w}
                  </motion.span>
                ))}
              </AnimatePresence>
            </code>
            <button
              type="button"
              onClick={copy}
              aria-label={copied ? "Copied" : "Copy command"}
              className="relative grid size-8 shrink-0 place-items-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.svg
                  key={copied ? "ok" : "copy"}
                  viewBox="0 0 24 24"
                  className={cn("size-4", copied && "text-emerald-400")}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                  initial={{ scale: 0.4, opacity: 0, rotate: -30 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.4, opacity: 0, rotate: 30 }}
                >
                  {copied ? (
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  ) : (
                    <>
                      <rect x="8" y="8" width="12" height="12" rx="2.5" />
                      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
                    </>
                  )}
                </motion.svg>
              </AnimatePresence>
            </button>
            <span className="sr-only" aria-live="polite">
              {copied ? "Command copied" : ""}
            </span>
          </div>
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
