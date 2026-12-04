import type { Meta } from "../../types";

export default {
  name: "Tap Tone",
  category: "micro-interactions",
  description: "Soft interface sounds made in the browser (no audio files): taps, ticks and on/off chirps from a useTapTone hook, plus a speaker toggle. Muted until the visitor turns it on, and remembered.",
  isNew: true,
  props: [
    { name: "volume", type: "number", min: 0.01, max: 0.4, step: 0.01, default: 0.08, description: "Loudness, 0 to 1." },
  ],
  usage: `const { play } = useTapTone();

<TapTone />
<button onClick={() => { save(); play("tap"); }}>Save</button>`,
} satisfies Meta;
