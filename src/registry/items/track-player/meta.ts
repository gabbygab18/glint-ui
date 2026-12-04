import type { Meta } from "../../types";

export default {
  name: "Track Player",
  category: "components",
  description: "A compact music player. The disc spins while it plays, play/pause morphs between shapes, and you click or drag the waveform to seek (arrow keys work too). Without an audio file it runs a silent timer.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "title", type: "string", default: "Midnight Lime", description: "Track title." },
    { name: "artist", type: "string", default: "The Glints", description: "Artist line." },
    { name: "duration", type: "number", min: 10, max: 300, step: 5, default: 94, description: "Length in seconds when there is no src." },
    { name: "bars", type: "number", min: 16, max: 80, step: 4, default: 48, description: "Number of waveform bars." },
    { name: "src", type: "node", description: "Audio file URL. Its own length replaces duration." },
    { name: "cover", type: "node", description: "Artwork inside the disc." },
  ],
  usage: `<TrackPlayer title="Midnight Lime" artist="The Glints" src="/audio/track.mp3" />`,
} satisfies Meta;
