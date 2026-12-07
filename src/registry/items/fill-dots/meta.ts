import type { Meta } from "../../types";

export default {
  name: "Fill Dots",
  category: "micro-interactions",
  description: "Carousel dots where the current dot stretches into a pill that fills up while its slide plays, then hands over to the next. Hover or focus pauses the fill; click any dot to jump.",
  dependencies: ["motion"],
  isNew: true,
  props: [
    { name: "duration", type: "number", min: 1, max: 10, step: 0.5, default: 4, description: "Seconds per slide." },
    { name: "autoplay", type: "boolean", default: true, description: "Move on by itself." },
    { name: "pauseOnHover", type: "boolean", default: true, description: "Pause while hovered or focused." },
    { name: "count", type: "node", description: "Number of slides." },
    { name: "index", type: "node", description: "Controlled current slide." },
    { name: "onIndexChange", type: "node", description: "(index) => void." },
  ],
  usage: `const [i, setI] = useState(0);

<FillDots count={slides.length} index={i} onIndexChange={setI} duration={5} />`,
} satisfies Meta;
