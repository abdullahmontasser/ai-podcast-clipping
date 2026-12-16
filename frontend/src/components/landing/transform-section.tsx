"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Scissors } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface ExtractedMoment {
  id: string;
  index: string;
  timeRange: string;
  duration: string;
  title: string;
  quote: string;
  speaker: string;
  image: string;
  startPercent: number;
  widthPercent: number;
}

const EXTRACTED_MOMENTS: ExtractedMoment[] = [
  {
    id: "m1",
    index: "01",
    timeRange: "04:12 – 04:48",
    duration: "0:36",
    title: "The First 10 Episodes",
    quote: "Nobody watches episode one—you build the muscle in public.",
    speaker: "Host A",
    image: "/images/host-a-portrait.jpg",
    startPercent: 7,
    widthPercent: 11,
  },
  {
    id: "m2",
    index: "02",
    timeRange: "12:14 – 12:52",
    duration: "0:38",
    title: "The Consistency Trap",
    quote: "Most shows don't fail from bad ideas; they quit too early.",
    speaker: "Host B",
    image: "/images/host-b-portrait.jpg",
    startPercent: 25,
    widthPercent: 13,
  },
  {
    id: "m3",
    index: "03",
    timeRange: "24:08 – 24:54",
    duration: "0:46",
    title: "Why Audio Comes First",
    quote: "Viewers forgive simple lighting, never muddy audio.",
    speaker: "Host A",
    image: "/images/host-a-portrait.jpg",
    startPercent: 46,
    widthPercent: 15,
  },
  {
    id: "m4",
    index: "04",
    timeRange: "41:30 – 42:22",
    duration: "0:52",
    title: "Framing the Debate",
    quote: "The camera has to follow whoever holds the room.",
    speaker: "Host B",
    image: "/images/host-b-portrait.jpg",
    startPercent: 72,
    widthPercent: 14,
  },
];

const WAVEFORM_BARS = [
  28, 44, 62, 34, 78, 92, 56, 40, 84, 70, 32, 50, 88, 96, 64, 42, 74, 60, 30,
  48, 86, 72, 54, 90, 68, 36, 58, 82, 46, 76, 94, 62, 38, 66, 80, 52, 44, 70,
  88, 56, 34, 60, 74, 48, 82, 64, 40, 54,
];

export function TransformSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string>(EXTRACTED_MOMENTS[1]!.id);
  const activeMoment =
    EXTRACTED_MOMENTS.find((m) => m.id === activeId) ?? EXTRACTED_MOMENTS[0]!;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set("[data-tr-reveal]", { opacity: 1, y: 0 });
        return;
      }

      gsap.from("[data-tr-reveal]", {
        y: 18,
        duration: 0.55,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="surface-light relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div data-tr-reveal className="lg:col-span-7">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#283A14]">
              Episode-to-Clip Extraction
            </span>
            <h2 className="mt-3 text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-[3.5rem]">
              58 minutes in.
              <br />
              Vertical stories out.
            </h2>
          </div>

          <p
            data-tr-reveal
            className="lg:col-span-5 text-base leading-relaxed text-[#45474D]"
          >
            WhisperX aligns every spoken word to its exact millisecond. Gemini
            reads the transcript to isolate self-contained Q&amp;A and story
            arcs—automatically slicing one long recording into ready-to-reframe
            clips.
          </p>
        </div>

        {/* Full-Episode Waveform & Moment Extraction Strip */}
        <div data-tr-reveal className="mt-14">
          <div className="flex items-center justify-between font-mono text-[11px] text-[#45474D]">
            <span className="inline-flex items-center gap-2 font-semibold text-[#111215]">
              <Scissors className="h-3.5 w-3.5 text-[#283A14]" />
              FULL EPISODE TIMELINE · 58:27
            </span>
            <span>SELECT A HIGHLIGHTED SEGMENT</span>
          </div>

          {/* Interactive Waveform Track */}
          <div className="relative mt-3 rounded-xl border border-black/12 bg-white p-4 shadow-xs sm:p-6">
            <div
              aria-hidden="true"
              className="flex h-20 items-center justify-between gap-[3px]"
            >
              {WAVEFORM_BARS.map((height, idx) => {
                const barPercent = (idx / WAVEFORM_BARS.length) * 100;
                const isInsideActive =
                  barPercent >= activeMoment.startPercent &&
                  barPercent <=
                    activeMoment.startPercent + activeMoment.widthPercent;
                return (
                  <span
                    key={idx}
                    className={`flex-1 rounded-full transition-colors duration-300 ${
                      isInsideActive ? "bg-[#283A14]" : "bg-black/15"
                    }`}
                    style={{ height: `${height}%` }}
                  />
                );
              })}
            </div>

            {/* Segment Markers */}
            <div className="relative mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {EXTRACTED_MOMENTS.map((moment) => {
                const isSelected = moment.id === activeMoment.id;
                return (
                  <button
                    key={moment.id}
                    type="button"
                    onClick={() => setActiveId(moment.id)}
                    aria-pressed={isSelected}
                    className={`rounded-lg border p-3.5 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#283A14] ${
                      isSelected
                        ? "border-[#283A14] bg-[#283A14] text-white shadow-md"
                        : "border-black/10 bg-[#FAF9F5] text-[#111215] hover:border-black/30"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span
                        className={
                          isSelected ? "text-[#C8F36B]" : "text-[#45474D]"
                        }
                      >
                        CLIP {moment.index} · {moment.timeRange}
                      </span>
                      <span className="font-semibold">{moment.duration}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold leading-snug">
                      {moment.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Coordinated Clip Reveal Stage */}
        <div
          data-tr-reveal
          className="mt-12 grid items-center gap-8 lg:grid-cols-12"
        >
          {/* Left: Selected Moment Metadata */}
          <div className="lg:col-span-5 space-y-4">
            <div className="font-mono text-xs uppercase tracking-widest text-[#283A14]">
              Clip {activeMoment.index} · {activeMoment.speaker}
            </div>
            <blockquote className="text-2xl font-bold leading-snug tracking-tight text-[#111215] sm:text-3xl">
              &ldquo;{activeMoment.quote}&rdquo;
            </blockquote>
            <p className="font-mono text-xs text-[#45474D]">
              Sentence-aligned boundaries · {activeMoment.timeRange} (
              {activeMoment.duration})
            </p>
          </div>

          {/* Right: Centered 9:16 Output Frames */}
          <div className="lg:col-span-7 flex items-center justify-center gap-4">
            {EXTRACTED_MOMENTS.slice(0, 3).map((moment, idx) => {
              const displayMoment = idx === 1 ? activeMoment : moment;
              const isCenter = idx === 1;
              return (
                <div
                  key={`${moment.id}-${idx}`}
                  className={`relative aspect-[9/16] overflow-hidden rounded-xl border bg-[#17191D] transition-all duration-300 ${
                    isCenter
                      ? "z-20 w-48 border-[#283A14] shadow-xl sm:w-52"
                      : "hidden sm:block z-10 w-36 border-black/15 opacity-80 shadow-sm md:w-40"
                  }`}
                >
                  <Image
                    src={displayMoment.image}
                    alt={`${displayMoment.title} 9:16 clip`}
                    fill
                    sizes="(max-width: 640px) 192px, 210px"
                    className="object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/25"
                  />
                  <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between font-mono text-[9px] text-[#F2F1ED]">
                    <span className="rounded-xs bg-black/75 px-1.5 py-0.5 text-[#C8F36B]">
                      9:16
                    </span>
                    <span className="rounded-xs bg-black/75 px-1.5 py-0.5">
                      {displayMoment.duration}
                    </span>
                  </div>
                  <div className="absolute inset-x-2.5 bottom-3">
                    <p className="truncate text-xs font-semibold text-[#F2F1ED]">
                      {displayMoment.title}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
