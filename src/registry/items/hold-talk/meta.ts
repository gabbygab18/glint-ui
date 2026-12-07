import type { Meta } from "../../types";

export default {
  name: "Hold Talk",
  category: "micro-interactions",
  description: "Push-to-talk for voice notes. Hold the button (or Space) to record and watch the live level, slide left to cancel, let go to send. Uses the microphone when allowed and simulates the meter otherwise.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "mic", type: "boolean", default: true, description: "Use the real microphone (asks permission on first hold)." },
    { name: "minDuration", type: "number", min: 0, max: 2, step: 0.1, default: 0.5, description: "Shorter holds are ignored, in seconds." },
    { name: "maxDuration", type: "number", min: 5, max: 120, step: 5, default: 60, description: "Stops by itself after this many seconds." },
    { name: "cancelDistance", type: "number", min: 40, max: 200, step: 10, default: 90, description: "How far to slide left to cancel." },
    { name: "onSend", type: "node", description: "({ duration, audio? }) => void; audio is a Blob when the mic was used." },
  ],
  usage: `<HoldTalk onSend={({ duration, audio }) => upload(audio, duration)} />`,
} satisfies Meta;
