"use client";

import { useId } from "react";
import { ReadMore } from "./read-more";

export default function Demo(p: Record<string, unknown>) {
  const id = `m${useId().replace(/[^\w-]/g, "")}`;
  return (
    <article className="w-[min(26rem,90vw)] rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-xl">
      <div className="mb-3 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-primary/15 text-primary">
          {/* Filled compass from the Glint icon set. */}
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
            <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
              <rect width="24" height="24" fill="#fff" />
              <path d="m15.5 8.5-2 5-5 2 2-5Z" fill="none" stroke="#000" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </mask>
            <path mask={`url(#${id})`} d="M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0Z" fill="currentColor" stroke="currentColor" strokeWidth={2} />
          </svg>
        </span>
        <div>
          <p className="text-sm font-semibold">Field notes: the north ridge</p>
          <p className="text-xs text-muted-foreground">6 min read</p>
        </div>
      </div>
      <ReadMore {...p} className="text-sm text-muted-foreground">
        <p>
          We left the hut before sunrise, while the ridge was still a dark line against a paler sky. The first hour is mostly switchbacks through dwarf pine, and the trail
          markers are easy to miss in the dark, so we went slowly and counted cairns.
        </p>
        <p className="mt-3">
          By the saddle the wind had picked up. We stopped behind a boulder to swap layers and eat, and watched the cloud pour over the far side of the valley like slow
          water. From there the path narrows to a single track with a long drop on the left, and it is worth taking the time to place each step.
        </p>
        <p className="mt-3">
          The summit itself is unremarkable: a pile of stones and a dented tin box with a notebook inside. We added our names under a family from Graz who had come up the
          day before, then turned around while the weather still held.
        </p>
      </ReadMore>
    </article>
  );
}
