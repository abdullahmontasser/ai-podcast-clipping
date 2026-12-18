export interface DemoMoment {
  id: string;
  title: string;
  timestamp: string;
  duration: string;
  speaker: "hostA" | "hostB";
  words: string[];
}

export const DEMO_MOMENTS: DemoMoment[] = [
  {
    id: "moment-1",
    title: "The Consistency Trap",
    timestamp: "12:14 – 12:52",
    duration: "0:38",
    speaker: "hostA",
    words: [
      "Most",
      "podcasts",
      "don't",
      "fail",
      "from",
      "bad",
      "ideas—",
      "they",
      "quit",
      "before",
      "consistency",
      "compounds.",
    ],
  },
  {
    id: "moment-2",
    title: "Why Audio Comes First",
    timestamp: "24:08 – 24:54",
    duration: "0:46",
    speaker: "hostB",
    words: [
      "Viewers",
      "forgive",
      "simple",
      "lighting,",
      "but",
      "they",
      "scroll",
      "past",
      "muddy",
      "audio",
      "in",
      "seconds.",
    ],
  },
  {
    id: "moment-3",
    title: "Framing the Debate",
    timestamp: "41:30 – 42:22",
    duration: "0:52",
    speaker: "hostA",
    words: [
      "When",
      "two",
      "hosts",
      "disagree,",
      "the",
      "camera",
      "has",
      "to",
      "follow",
      "whoever",
      "holds",
      "the",
      "room.",
    ],
  },
];
