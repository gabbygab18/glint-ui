"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { HoldTalk, type VoiceClip } from "./hold-talk";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

export default function Demo(p: Record<string, unknown>) {
  const [clips, setClips] = useState<(VoiceClip & { id: number; url?: string })[]>([{ id: 0, duration: 4 }]);
  return (
    <div className="flex h-[22rem] w-[min(26rem,92vw)] flex-col justify-end gap-3 rounded-3xl border border-border bg-card/60 p-4">
      <ul className="flex flex-col items-end gap-2 overflow-y-auto">
        <AnimatePresence initial={false}>
          {clips.map((c) => (
            <motion.li
              key={c.id}
              layout
              initial={{ opacity: 0, scale: 0.8, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="flex items-center gap-2 rounded-2xl rounded-br-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground"
            >
              {c.url ? (
                <audio src={c.url} controls className="h-8 max-w-52" />
              ) : (
                <>
                  <span className="flex h-4 items-center gap-[2px]" aria-hidden>
                    {[5, 9, 6, 12, 8, 14, 7, 10, 5, 11, 6, 8].map((h, i) => (
                      <span key={i} className="w-[3px] rounded-full bg-current opacity-70" style={{ height: h }} />
                    ))}
                  </span>
                  {fmt(c.duration)}
                </>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <HoldTalk
        onSend={(clip) => setClips((cs) => [...cs, { ...clip, id: Date.now(), url: clip.audio ? URL.createObjectURL(clip.audio) : undefined }])}
        {...p}
      />
    </div>
  );
}
