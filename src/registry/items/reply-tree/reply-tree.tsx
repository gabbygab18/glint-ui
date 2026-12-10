"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";

export interface ReplyNode {
  id: string;
  author: string;
  time: string;
  text: string;
  votes?: number;
  replies?: ReplyNode[];
}

export interface ReplyTreeProps {
  comments: ReplyNode[];
  /** Name used for replies written here. */
  you?: string;
  /** Deepest level that still shows a Reply button. */
  maxDepth?: number;
  onReply?: (parentId: string, text: string) => void;
  className?: string;
}

const count = (n: ReplyNode): number => (n.replies ?? []).reduce((s, r) => s + 1 + count(r), 0);
const addTo = (list: ReplyNode[], parent: string, reply: ReplyNode): ReplyNode[] =>
  list.map((n) => (n.id === parent ? { ...n, replies: [...(n.replies ?? []), reply] } : { ...n, replies: n.replies && addTo(n.replies, parent, reply) }));

const hue = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

/**
 * A threaded discussion. Click the line beside a reply to fold its whole branch into a
 * "3 more replies" pill, vote with a count that rolls, and reply in place: the box opens under
 * the comment and your reply slides into the thread with a brief highlight.
 */
export function ReplyTree({ comments, you = "You", maxDepth = 3, onReply, className }: ReplyTreeProps) {
  const [tree, setTree] = useState(comments);
  const [folded, setFolded] = useState<string[]>([]);
  const [voted, setVoted] = useState<Record<string, 1 | -1>>({});
  const [replying, setReplying] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const uid = useId();
  const seq = useRef(0);

  const send = (parent: string, text: string) => {
    seq.current += 1;
    const reply: ReplyNode = { id: `${uid}-r${seq.current}`, author: you, time: "now", text, votes: 0 };
    setTree((t) => addTo(t, parent, reply));
    setFolded((f) => f.filter((x) => x !== parent));
    setReplying(null);
    setFresh(reply.id);
    window.setTimeout(() => setFresh((f) => (f === reply.id ? null : f)), 1400);
    setVoted((v) => ({ ...v, [reply.id]: 1 }));
    onReply?.(parent, text);
  };

  const vote = (id: string, dir: 1 | -1) =>
    setVoted((v) => {
      const next = { ...v };
      if (next[id] === dir) delete next[id];
      else next[id] = dir;
      return next;
    });

  const render = (n: ReplyNode, depth: number) => {
    const isFolded = folded.includes(n.id);
    const kids = n.replies ?? [];
    const mine = voted[n.id] ?? 0;
    const score = (n.votes ?? 0) + mine;
    return (
      <motion.li
        key={n.id}
        layout="position"
        initial={n.id === fresh ? { opacity: 0, y: -8 } : false}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <article
          className={cn("relative rounded-xl px-2 py-1.5 transition-colors duration-1000", n.id === fresh && "bg-primary/10")}
        >
          <header className="flex items-center gap-2 text-xs">
            <span className="grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold text-black" style={{ background: `hsl(${hue(n.author)} 70% 72%)` }} aria-hidden>
              {n.author.slice(0, 1)}
            </span>
            <span className="font-semibold">{n.author}</span>
            <span className="text-muted-foreground">· {n.time}</span>
          </header>
          <p className="mt-1 pl-8 text-sm leading-relaxed">{n.text}</p>
          <div className="mt-1 flex items-center gap-1 pl-7 text-xs text-muted-foreground">
            <button type="button" aria-label="Upvote" aria-pressed={mine === 1} onClick={() => vote(n.id, 1)} className={cn("grid size-6 place-items-center rounded-md hover:bg-muted", mine === 1 && "text-primary")}>
              <svg viewBox="0 0 24 24" className="size-3.5" fill={mine === 1 ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinejoin="round" aria-hidden>
                <path d="M12 4l8 9h-5v7H9v-7H4z" />
              </svg>
            </button>
            <span className="relative inline-flex h-4 min-w-5 justify-center overflow-hidden font-semibold tabular-nums text-foreground" aria-label={`${score} points`}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={score} initial={{ y: mine >= 0 ? 10 : -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: mine >= 0 ? -10 : 10, opacity: 0 }} transition={{ duration: 0.18 }}>
                  {score}
                </motion.span>
              </AnimatePresence>
            </span>
            <button type="button" aria-label="Downvote" aria-pressed={mine === -1} onClick={() => vote(n.id, -1)} className={cn("grid size-6 place-items-center rounded-md hover:bg-muted", mine === -1 && "text-rose-400")}>
              <svg viewBox="0 0 24 24" className="size-3.5 rotate-180" fill={mine === -1 ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinejoin="round" aria-hidden>
                <path d="M12 4l8 9h-5v7H9v-7H4z" />
              </svg>
            </button>
            {depth < maxDepth && (
              <button
                type="button"
                aria-expanded={replying === n.id}
                onClick={() => setReplying((r) => (r === n.id ? null : n.id))}
                className="ml-1 rounded-md px-2 py-1 font-medium hover:bg-muted hover:text-foreground"
              >
                Reply
              </button>
            )}
          </div>
          <AnimatePresence initial={false}>
            {replying === n.id && <Composer key="c" to={n.author} onCancel={() => setReplying(null)} onSend={(t) => send(n.id, t)} />}
          </AnimatePresence>
        </article>

        {kids.length > 0 && (
          <div className="relative pl-5">
            <button
              type="button"
              aria-label={`${isFolded ? "Show" : "Hide"} ${count(n)} replies to ${n.author}`}
              aria-expanded={!isFolded}
              onClick={() => setFolded((f) => (isFolded ? f.filter((x) => x !== n.id) : [...f, n.id]))}
              className="group absolute bottom-2 left-2.5 top-0 w-3 -translate-x-1/2"
            >
              <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-border transition-colors group-hover:bg-primary group-focus-visible:bg-primary" />
            </button>
            <AnimatePresence initial={false} mode="popLayout">
              {isFolded ? (
                <motion.button
                  key="pill"
                  type="button"
                  onClick={() => setFolded((f) => f.filter((x) => x !== n.id))}
                  className="my-1 ml-1 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  {count(n)} more {count(n) === 1 ? "reply" : "replies"}
                </motion.button>
              ) : (
                <motion.ul
                  key="kids"
                  className="overflow-hidden"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                >
                  {kids.map((k) => render(k, depth + 1))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        )}
      </motion.li>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <ul className={cn("w-full space-y-1", className)}>{tree.map((n) => render(n, 0))}</ul>
    </MotionConfig>
  );
}

function Composer({ to, onSend, onCancel }: { to: string; onSend: (text: string) => void; onCancel: () => void }) {
  const [text, setText] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => box.current?.focus(), []);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim()) onSend(text.trim());
  };
  return (
    <motion.form
      onSubmit={submit}
      className="overflow-hidden pl-8"
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ type: "spring", bounce: 0, duration: 0.35 }}
    >
      <div className="pb-1 pt-2">
        <textarea
          ref={box}
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") onCancel();
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(e);
          }}
          placeholder={`Reply to ${to}…`}
          aria-label={`Reply to ${to}`}
          className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <div className="mt-1.5 flex justify-end gap-2 text-xs">
          <button type="button" onClick={onCancel} className="rounded-lg px-3 py-1.5 font-medium text-muted-foreground hover:bg-muted">
            Cancel
          </button>
          <button type="submit" disabled={!text.trim()} className="rounded-lg bg-primary px-3 py-1.5 font-semibold text-primary-foreground disabled:opacity-40">
            Reply
          </button>
        </div>
      </div>
    </motion.form>
  );
}
