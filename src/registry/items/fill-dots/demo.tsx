"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { FillDots } from "./fill-dots";

const slides = [
  { title: "Copy, paste, own it", tint: "from-lime-300 to-emerald-500" },
  { title: "Motion that respects you", tint: "from-sky-300 to-indigo-500" },
  { title: "Tokens, not hard-coded colors", tint: "from-fuchsia-300 to-violet-600" },
  { title: "Keyboard first", tint: "from-amber-200 to-orange-500" },
];

export default function Demo(p: Record<string, unknown>) {
  const [i, setI] = useState(0);
  return (
    <div className="w-[min(30rem,90vw)]">
      <div className="relative aspect-[16/9] overflow-hidden rounded-3xl">
        <AnimatePresence initial={false}>
          <motion.div
            key={i}
            className={`absolute inset-0 flex items-end bg-gradient-to-br p-6 ${slides[i].tint}`}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="font-display text-2xl font-bold text-black/85">{slides[i].title}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-4 flex justify-center">
        <FillDots count={slides.length} index={i} onIndexChange={setI} {...p} />
      </div>
    </div>
  );
}
