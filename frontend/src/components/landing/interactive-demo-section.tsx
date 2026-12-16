"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play, RefreshCw } from "lucide-react";

interface DemoMoment {
  id: string;
  title: string;
  timestamp: string;
  duration: string;
  speaker: "hostA" | "hostB";
  speakerLabel: string;
  words: string[];
}

const DEMO_MOMENTS: DemoMoment[] = [
  {
    id: "moment-1",
    title: "The Consistency Trap",
    timestamp: "12:14 – 12:52",
    duration: "0:38",
    speaker: "hostA",
    speakerLabel: "Host A · Left Frame",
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
    speakerLabel: "Host B · Right Frame",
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
    speakerLabel: "Host A · Left Frame",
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

export function InteractiveDemoSection() {
  const [selectedId, setSelectedId] = useState<string>(DEMO_MOMENTS[0]!.id);
  const [speakerOverride, setSpeakerOverride] = useState<
    "hostA" | "hostB" | null
  >(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [wordIndex, setWordIndex] = useState(0);

  const activeMoment =
    DEMO_MOMENTS.find((m) => m.id === selectedId) ?? DEMO_MOMENTS[0]!;
  const activeSpeaker = speakerOverride ?? activeMoment.speaker;
  const cropLeft = activeSpeaker === "hostA" ? 10 : 56;

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !isPlaying) return;

    const timer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % activeMoment.words.length);
    }, 480);

    return () => window.clearInterval(timer);
  }, [isPlaying, activeMoment.words.length]);

  const handleSelectMoment = (moment: DemoMoment) => {
    setSelectedId(moment.id);
    setSpeakerOverride(null);
    setWordIndex(0);
  };

  const progressPercent = Math.round(
    ((wordIndex + 1) / activeMoment.words.length) * 100,
  );

  return (
    <section
      id="demo"
      className="surface-light relative py-24 md:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#283A14]">
              Interactive Studio Console
            </span>
            <h2 className="mt-3 text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-5xl">
              See the intelligence in action.
            </h2>
          </div>
          <p className="lg:col-span-5 text-base leading-relaxed text-[#45474D]">
            Select a story moment, click any word in the transcript, or switch
            the active speaker to inspect how 16:9 footage reframes into 9:16
            in real time.
          </p>
        </div>

        {/* Split Studio Console */}
        <div className="mt-14 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: 16:9 Broadcast Monitor + Transcript */}
          <div className="lg:col-span-8 space-y-5">
            {/* 16:9 Source Monitor */}
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-black/15 bg-[#17191D] shadow-xl">
              <Image
                src="/images/podcast-wide.jpg"
                alt="Podcast studio 16:9 source preview with active speaker reticle"
                fill
                sizes="(max-width: 1024px) 100vw, 64vw"
                className="object-cover"
              />

              {/* Moving 9:16 Active Speaker Crop Reticle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-4 bottom-12 w-[34%] rounded-sm border-2 border-[#C8F36B] bg-[#C8F36B]/8 shadow-[0_0_0_9999px_rgba(12,13,15,0.45)] transition-all duration-500 ease-out"
                style={{ left: `${cropLeft}%` }}
              >
                <span className="absolute -top-2.5 left-2 rounded-xs bg-[#C8F36B] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#0C0D0F]">
                  {activeSpeaker === "hostA" ? "HOST A · ACTIVE" : "HOST B · ACTIVE"}
                </span>
              </div>

              {/* Monitor Bottom Bar */}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 py-3 font-mono text-[11px] text-[#F2F1ED]">
                <span>16:9 SOURCE · {activeMoment.timestamp}</span>
                <span className="text-[#C8F36B]">CROP X: {cropLeft}%</span>
              </div>
            </div>

            {/* Transport & Moment Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-y border-black/12 py-3.5">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#111215] px-4 py-2 text-xs font-semibold text-[#F2F1ED] transition-colors hover:bg-[#272A30] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#283A14]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5 text-[#C8F36B]" />
                      Pause preview
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current text-[#C8F36B]" />
                      Play preview
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSpeakerOverride(
                      activeSpeaker === "hostA" ? "hostB" : "hostA",
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#111215] transition-colors hover:border-[#283A14] hover:text-[#283A14] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#283A14]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Switch speaker
                </button>
              </div>

              <div className="flex items-center gap-3 font-mono text-[11px] text-[#45474D]">
                <span>CLIP {activeMoment.duration}</span>
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-black/10">
                  <div
                    className="h-full bg-[#283A14] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Moment Selector */}
            <div className="grid gap-2.5 sm:grid-cols-3">
              {DEMO_MOMENTS.map((moment, idx) => {
                const isSelected = moment.id === activeMoment.id;
                return (
                  <button
                    key={moment.id}
                    type="button"
                    onClick={() => handleSelectMoment(moment)}
                    aria-pressed={isSelected}
                    className={`rounded-lg border p-3.5 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#283A14] ${
                      isSelected
                        ? "border-[#283A14] bg-[#283A14] text-white shadow-sm"
                        : "border-black/10 bg-white text-[#111215] hover:border-black/30"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span
                        className={
                          isSelected ? "text-[#C8F36B]" : "text-[#45474D]"
                        }
                      >
                        MOMENT 0{idx + 1}
                      </span>
                      <span>{moment.duration}</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold">{moment.title}</p>
                  </button>
                );
              })}
            </div>

            {/* Word-Level Transcript Strip */}
            <div className="border-t border-black/12 pt-4">
              <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#45474D]">
                <span>Word-Level Transcript (Click any word)</span>
                <span>{activeMoment.speakerLabel}</span>
              </div>
              <p className="flex flex-wrap gap-1.5 text-sm leading-relaxed">
                {activeMoment.words.map((word, idx) => {
                  const isCurrent = idx === wordIndex;
                  return (
                    <button
                      key={`${activeMoment.id}-${idx}`}
                      type="button"
                      onClick={() => setWordIndex(idx)}
                      className={`rounded-xs px-1.5 py-0.5 font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#283A14] ${
                        isCurrent
                          ? "bg-[#283A14] text-white"
                          : "text-[#45474D] hover:bg-black/8 hover:text-[#111215]"
                      }`}
                    >
                      {word}
                    </button>
                  );
                })}
              </p>
            </div>
          </div>

          {/* Right: Elevated Obsidian 9:16 Vertical Output */}
          <div className="lg:col-span-4 flex flex-col items-center rounded-2xl bg-[#0C0D0F] p-6 text-[#F2F1ED] shadow-2xl">
            <div className="mb-4 flex w-full items-center justify-between font-mono text-[11px] text-[#B0B2B8]">
              <span>9:16 OUTPUT</span>
              <span className="text-[#C8F36B]">1080 × 1920</span>
            </div>

            <div className="relative aspect-[9/16] w-full max-w-[260px] overflow-hidden rounded-xl border-2 border-[#C8F36B]/85 bg-[#17191D] shadow-2xl">
              <Image
                src={
                  activeSpeaker === "hostA"
                    ? "/images/host-a-portrait.jpg"
                    : "/images/host-b-portrait.jpg"
                }
                alt={`Reframed 9:16 preview focusing on ${
                  activeSpeaker === "hostA" ? "Host A" : "Host B"
                }`}
                fill
                sizes="260px"
                className="object-cover object-top transition-all duration-300"
              />

              <div className="absolute top-3 left-3 rounded-xs bg-black/80 px-2 py-0.5 font-mono text-[10px] text-[#C8F36B]">
                {activeSpeaker === "hostA" ? "HOST A" : "HOST B"}
              </div>
              <div className="absolute top-3 right-3 rounded-xs bg-black/80 px-2 py-0.5 font-mono text-[10px] text-[#F2F1ED]">
                {activeMoment.duration}
              </div>

              {/* Burned-in Caption Simulation */}
              <div className="absolute inset-x-3 bottom-12 text-center">
                <div className="inline-flex flex-wrap justify-center gap-1 rounded-md bg-black/80 px-2.5 py-2 backdrop-blur-xs">
                  {activeMoment.words
                    .slice(
                      Math.max(0, wordIndex - 2),
                      Math.min(activeMoment.words.length, wordIndex + 3),
                    )
                    .map((word, idx) => {
                      const actualIndex = Math.max(0, wordIndex - 2) + idx;
                      const isCurrent = actualIndex === wordIndex;
                      return (
                        <span
                          key={`${actualIndex}-${word}`}
                          className={`rounded-xs px-1 py-0.5 text-xs font-extrabold uppercase tracking-tight transition-colors ${
                            isCurrent
                              ? "bg-[#C8F36B] text-[#0C0D0F]"
                              : "text-[#F2F1ED]"
                          }`}
                        >
                          {word}
                        </span>
                      );
                    })}
                </div>
              </div>

              {/* Mini Player Bar */}
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-black/90 px-3 py-2.5 font-mono text-[10px] text-[#F2F1ED]">
                <Play className="h-2.5 w-2.5 shrink-0 fill-current text-[#C8F36B]" />
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full bg-[#C8F36B] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span>9:16</span>
              </div>
            </div>

            <p className="mt-4 text-center font-mono text-[11px] text-[#B0B2B8]">
              Illustrative crop &amp; caption preview
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
