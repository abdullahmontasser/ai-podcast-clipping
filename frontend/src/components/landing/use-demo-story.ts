"use client";

import { useEffect, useRef, useState } from "react";
import { DEMO_MOMENTS } from "./demo-moments";
import { useStoryScroll } from "./use-story-scroll";

export const STORY_CHAPTERS = [
  {
    title: "Find the moment.",
    label: "Discover",
    description:
      "A full conversation. A few moments that deserve their own audience.",
  },
  {
    title: "Follow the voice.",
    label: "Reframe",
    description:
      "The conversation moves. The frame follows the speaker, not the empty space.",
  },
  {
    title: "Make every word land.",
    label: "Caption",
    description:
      "One focused vertical cut. Captions that carry the story, even with the sound off.",
  },
];

export function useDemoStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const scroll = useStoryScroll();
  const { progress } = scroll;
  const [selectedId, setSelectedId] = useState(DEMO_MOMENTS[0]!.id);
  const [speakerOverride, setSpeakerOverride] = useState<
    "hostA" | "hostB" | null
  >(null);
  const [original, setOriginal] = useState(false);
  const moment =
    DEMO_MOMENTS.find((item) => item.id === selectedId) ?? DEMO_MOMENTS[0]!;
  const chapter = progress < 34 ? 0 : progress < 68 ? 1 : 2;
  const visualProgress = scroll.reducedMotion
    ? [0, 50, 84][chapter]!
    : progress;
  const speaker = speakerOverride ?? moment.speaker;
  const wordIndex = Math.min(
    moment.words.length - 1,
    Math.floor((Math.max(0, progress - 74) / 26) * moment.words.length),
  );

  function seek(value: number) {
    setOriginal(false);
    scroll.seek(value);
  }

  function selectMoment(id: string) {
    if (!DEMO_MOMENTS.some((item) => item.id === id)) return;
    setSelectedId(id);
    setSpeakerOverride(null);
    setOriginal(false);
    window.history.replaceState(window.history.state, "", `#${id}`);
  }

  useEffect(() => {
    function followLink() {
      const id = window.location.hash.slice(1);
      if (!DEMO_MOMENTS.some((item) => item.id === id)) return;
      setSelectedId(id);
      setSpeakerOverride(null);
      setOriginal(false);
      sectionRef.current?.scrollIntoView({ block: "start" });
    }
    followLink();
    window.addEventListener("hashchange", followLink);
    return () => window.removeEventListener("hashchange", followLink);
  }, []);

  return {
    ...scroll,
    sectionRef,
    chapter,
    visualProgress,
    moment,
    wordIndex,
    speaker,
    original,
    seek,
    selectMoment,
    setSpeaker: (speaker: "hostA" | "hostB") => {
      setSpeakerOverride(speaker);
      if (chapter === 0) scroll.seek(50);
    },
    setOriginal,
  };
}
