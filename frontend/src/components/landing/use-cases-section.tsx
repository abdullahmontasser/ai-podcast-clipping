"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

interface UseCaseItem {
  id: string;
  index: string;
  audience: string;
  headline: string;
  description: string;
  benefits: string[];
  image: string;
  imageAlt: string;
  imageAspect: string;
  imagePosition: string;
}

const USE_CASES: UseCaseItem[] = [
  {
    id: "podcasters",
    index: "01",
    audience: "Podcasters",
    headline: "Turn full episodes into a week of vertical clips.",
    description:
      "Upload your recorded episode once and get speaker-focused 9:16 highlights ready for Reels, Shorts, and TikTok without opening a timeline editor.",
    benefits: [
      "Extracts complete question-and-answer moments",
      "Follows multi-host conversations automatically",
      "Burns in readable captions for sound-off feeds",
    ],
    image: "/images/podcast-wide.jpg",
    imageAlt: "Two podcast hosts recording in a studio",
    imageAspect: "aspect-[16/10]",
    imagePosition: "object-center",
  },
  {
    id: "creators",
    index: "02",
    audience: "Content Creators",
    headline: "Publish consistent short-form stories from long videos.",
    description:
      "Focus on recording authentic interviews and deep-dive conversations while AI handles timestamping, reframing, and caption synchronization.",
    benefits: [
      "Up to 5 vertical clips per processing run",
      "1080 × 1920 portrait output ready to post",
      "Consistent typography across every clip",
    ],
    image: "/images/host-a-portrait.jpg",
    imageAlt: "Creator speaking in a vertical 9:16 frame",
    imageAspect: "aspect-[4/5]",
    imagePosition: "object-[50%_18%]",
  },
  {
    id: "editors",
    index: "03",
    audience: "Video Editors",
    headline: "Skip repetitive rough cuts and manual crop keyframes.",
    description:
      "Offload the first pass of transcription, highlight discovery, and speaker tracking to an asynchronous GPU pipeline, then download clean MP4s.",
    benefits: [
      "Word-level WhisperX transcript alignment",
      "Automated active speaker reframing",
      "Direct S3 upload and downloadable MP4 outputs",
    ],
    image: "/images/host-b-portrait.jpg",
    imageAlt: "Close-up vertical framing of a podcast speaker",
    imageAspect: "aspect-[4/5]",
    imagePosition: "object-[50%_22%]",
  },
  {
    id: "marketing",
    index: "04",
    audience: "Marketing Teams",
    headline: "Repurpose webinars, panels, and executive talks.",
    description:
      "Transform long-form company conversations and founder interviews into shareable vertical clips for social distribution.",
    benefits: [
      "Clean blurred-background fallback for wide shots",
      "No manual subtitle timing required",
      "Simple browser-based upload and download workflow",
    ],
    image: "/images/story-04-founder-interview.png",
    imageAlt: "Founder sharing a story during a podcast interview",
    imageAspect: "aspect-[4/5]",
    imagePosition: "object-[58%_36%]",
  },
];

export function UseCasesSection() {
  const [selectedId, setSelectedId] = useState<string>(USE_CASES[0]!.id);
  const current = USE_CASES.find((u) => u.id === selectedId) ?? USE_CASES[0]!;

  return (
    <section
      id="use-cases"
      className="surface-dark relative py-24 md:py-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C8F36B]">
            Built for Storytellers
          </span>
          <h2 className="mt-3 text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-5xl">
            Designed for the people behind the mic.
          </h2>
        </div>

        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Editorial Role Index */}
          <div className="lg:col-span-5 divide-y divide-white/12 border-y border-white/12">
            {USE_CASES.map((item) => {
              const isSelected = item.id === current.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-pressed={isSelected}
                  className={`group flex w-full items-center justify-between py-6 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B] ${
                    isSelected
                      ? "text-[#F2F1ED]"
                      : "text-[#8E9097] hover:text-[#F2F1ED]"
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`font-mono text-xs font-bold ${
                        isSelected ? "text-[#C8F36B]" : "text-[#8E9097]"
                      }`}
                    >
                      {item.index}
                    </span>
                    <span className="text-2xl font-bold tracking-tight sm:text-[1.65rem]">
                      {item.audience}
                    </span>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 transition-transform duration-200 ${
                      isSelected
                        ? "translate-x-0 text-[#C8F36B]"
                        : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Editorial Spread (No enclosing box) */}
          <div className="lg:col-span-7 grid gap-8 sm:grid-cols-12 sm:items-center">
            <div className="sm:col-span-7 space-y-5">
              <span className="inline-block font-mono text-xs font-semibold uppercase tracking-widest text-[#C8F36B]">
                {current.index} · {current.audience}
              </span>
              <h3 className="text-2xl font-bold leading-snug tracking-tight text-[#F2F1ED] sm:text-3xl">
                {current.headline}
              </h3>
              <p className="text-sm leading-relaxed text-[#B0B2B8]">
                {current.description}
              </p>

              <ul className="space-y-2.5 pt-1 text-xs text-[#E2E3E7]">
                {current.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8F36B]" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C8F36B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B] rounded-xs"
                >
                  Try it with your next episode
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="sm:col-span-5">
              <div
                className={`group relative w-full overflow-hidden rounded-xl border border-white/15 bg-[#14161A] shadow-xl ${current.imageAspect}`}
              >
                <Image
                  src={current.image}
                  alt={current.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, 280px"
                  className={`object-cover ${current.imagePosition} transition-transform duration-700 ease-out group-hover:scale-[1.035]`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090C]/75 via-transparent to-[#08090C]/10"
                />
                <span className="absolute bottom-4 left-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-white/90">
                  {current.index} · {current.audience}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
