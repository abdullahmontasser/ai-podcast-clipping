"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Play, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface StoryClip {
  id: string;
  index: string;
  title: string;
  topic: string;
  duration: string;
  aspectLabel: string;
  speaker: string;
  hookScore: string;
  image: string;
  imageClass: string;
  accentColor: string;
  accentBadge: string;
  caption: string[];
  highlightWord: number;
  layoutClass: string;
  aspectClass: string;
}

const STORY_CLIPS: StoryClip[] = [
  {
    id: "clip-1",
    index: "01",
    title: "The Consistency Trap",
    topic: "Creator Growth",
    duration: "0:38",
    aspectLabel: "9:16 HERO",
    speaker: "Host A · Active Face Lock",
    hookScore: "98 HOOK",
    image: "/images/host-a-portrait.jpg",
    imageClass: "object-cover object-[50%_16%]",
    accentColor: "#C8F36B",
    accentBadge: "border-[#C8F36B]/50 bg-[#C8F36B]/15 text-[#C8F36B]",
    caption: ["Consistency", "beats", "viral", "luck."],
    highlightWord: 0,
    layoutClass: "lg:col-span-5 lg:row-span-2",
    aspectClass: "aspect-[9/14] sm:aspect-[9/13] lg:h-full lg:min-h-[520px]",
  },
  {
    id: "clip-2",
    index: "02",
    title: "Two-Host Dynamics",
    topic: "Studio Debate",
    duration: "0:55",
    aspectLabel: "16:10 WIDE REFRAME",
    speaker: "Dual Speaker · Auto Switch",
    hookScore: "96 HOOK",
    image: "/images/podcast-wide.jpg",
    imageClass: "object-cover object-center",
    accentColor: "#38BDF8",
    accentBadge: "border-[#38BDF8]/50 bg-[#38BDF8]/15 text-[#7DD3FC]",
    caption: ["One", "episode,", "multiple", "stories."],
    highlightWord: 2,
    layoutClass: "lg:col-span-7",
    aspectClass: "aspect-[16/10] sm:aspect-[16/9]",
  },
  {
    id: "clip-3",
    index: "03",
    title: "Why Audio Comes First",
    topic: "Production",
    duration: "0:46",
    aspectLabel: "4:5 CUT",
    speaker: "Host B · WhisperX Sync",
    hookScore: "94 HOOK",
    image: "/images/host-b-portrait.jpg",
    imageClass: "object-cover object-[50%_20%] scale-[1.06]",
    accentColor: "#A78BFA",
    accentBadge: "border-[#A78BFA]/50 bg-[#A78BFA]/15 text-[#C4B5FD]",
    caption: ["Clean", "audio", "holds", "attention."],
    highlightWord: 1,
    layoutClass: "lg:col-span-4",
    aspectClass: "aspect-[4/5] sm:aspect-[5/6]",
  },
  {
    id: "clip-4",
    index: "04",
    title: "The 45-Second Hook",
    topic: "Storytelling",
    duration: "0:44",
    aspectLabel: "1:1 STORY",
    speaker: "Founder Interview · Gemini Arc",
    hookScore: "97 HOOK",
    image: "/images/story-04-founder-interview.png",
    imageClass: "object-cover object-[58%_36%]",
    accentColor: "#F59E0B",
    accentBadge: "border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#FCD34D]",
    caption: ["Start", "with", "the", "sharpest", "question."],
    highlightWord: 3,
    layoutClass: "lg:col-span-3",
    aspectClass: "aspect-[4/5] sm:aspect-square lg:aspect-auto lg:h-full",
  },
];

interface StoryCardProps {
  clip: StoryClip;
  isActive: boolean;
  onSelect: (id: string) => void;
}

const StoryCard = memo(function StoryCard({
  clip,
  isActive,
  onSelect,
}: StoryCardProps) {
  return (
    <div data-gallery-card className={`${clip.layoutClass} min-w-0`}>
      <button
        type="button"
        onClick={() => onSelect(clip.id)}
        onMouseEnter={() => onSelect(clip.id)}
        aria-pressed={isActive}
        className={`group relative block w-full overflow-hidden rounded-2xl border bg-[#14161B] text-left transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B] ${
          clip.aspectClass
        } ${
          isActive
            ? "border-[#C8F36B] shadow-[0_28px_70px_-18px_rgba(200,243,107,0.22)]"
            : "border-white/12 opacity-85 hover:opacity-100 hover:border-white/30"
        }`}
      >
        <Image
          src={clip.image}
          alt={`${clip.title} — ${clip.aspectLabel} generated clip`}
          fill
          sizes="(max-width: 1024px) 100vw, 45vw"
          className={`${clip.imageClass} transition-transform duration-700 ease-out group-hover:scale-[1.04]`}
        />

        {/* Cinematic Gradient Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090C]/95 via-[#08090C]/20 to-[#08090C]/45"
        />

        {/* Subtle Speaker Detection Reticle on Wide / Hero frames */}
        {clip.id === "clip-2" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden sm:block"
          >
            <div className="absolute top-[22%] left-[22%] h-[42%] w-[18%] rounded-md border border-[#C8F36B]/75 bg-[#C8F36B]/5 transition-transform duration-500 group-hover:scale-105">
              <span className="absolute -top-4 left-0 rounded-xs bg-[#C8F36B] px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#0C0D0F]">
                ACTIVE 98%
              </span>
            </div>
            <div className="absolute top-[25%] right-[24%] h-[38%] w-[16%] rounded-md border border-[#38BDF8]/50 bg-[#38BDF8]/5" />
          </div>
        )}

        {/* Top Telemetry Bar */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2 font-mono text-[10px]">
          <span className="rounded-md bg-black/75 px-2.5 py-1 text-[#F2F1ED] backdrop-blur-xs">
            #{clip.index} · {clip.aspectLabel}
          </span>
          <span
            className={`rounded-md border px-2 py-0.5 font-semibold backdrop-blur-xs ${clip.accentBadge}`}
          >
            {clip.duration}
          </span>
        </div>

        {/* Center Play Trigger */}
        <span
          aria-hidden="true"
          className={`absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-all duration-300 ${
            isActive
              ? "scale-105 border-[#C8F36B] bg-[#C8F36B] text-[#0C0D0F] shadow-[0_0_24px_rgba(200,243,107,0.45)]"
              : "border-white/30 bg-black/70 text-[#F2F1ED] group-hover:scale-105 group-hover:border-[#C8F36B]"
          }`}
        >
          <Play className="h-4 w-4 translate-x-0.5 fill-current" />
        </span>

        {/* Bottom Caption + Title */}
        <div className="absolute inset-x-4 bottom-4 space-y-2.5">
          {/* Burned-in Word Caption */}
          <div className="inline-flex flex-wrap gap-1 rounded-lg border border-white/10 bg-black/80 px-2.5 py-1.5 backdrop-blur-xs">
            {clip.caption.map((word, wIdx) => (
              <span
                key={`${clip.id}-${wIdx}`}
                className={`rounded-xs px-1 py-0.5 text-[11px] font-extrabold uppercase tracking-tight transition-colors ${
                  wIdx === clip.highlightWord
                    ? "bg-[#C8F36B] text-[#0C0D0F]"
                    : "text-[#F2F1ED]"
                }`}
              >
                {word}
              </span>
            ))}
          </div>

          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-[#F2F1ED] sm:text-lg">
                {clip.title}
              </p>
              <p className="truncate font-mono text-[10px] text-[#B0B2B8]">
                {clip.speaker}
              </p>
            </div>
            <span className="shrink-0 font-mono text-[10px] font-semibold text-[#C8F36B]">
              {clip.hookScore}
            </span>
          </div>
        </div>
      </button>
    </div>
  );
});

export function ClipsGallerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeClipId, setActiveClipId] = useState<string>(STORY_CLIPS[0]!.id);

  const activeClip =
    STORY_CLIPS.find((c) => c.id === activeClipId) ?? STORY_CLIPS[0]!;

  const handleSelectClip = useCallback((id: string) => {
    setActiveClipId(id);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set("[data-gallery-card]", { opacity: 1, y: 0 });
        return;
      }

      gsap.from("[data-gallery-card]", {
        y: 20,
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
      ref={sectionRef}
      className="surface-dark relative overflow-hidden py-24 md:py-32"
    >
      {/* Subtle atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_18%_35%,rgba(200,243,107,0.06),transparent_70%),radial-gradient(ellipse_50%_45%_at_85%_70%,rgba(167,139,250,0.06),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Top Bar + Active Story Readout */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C8F36B]">
              Generated Clips Showcase
            </span>
            <h2 className="mt-3 text-4xl font-bold leading-[1.0] tracking-[-0.03em] sm:text-5xl">
              One episode.{" "}
              <span className="text-[#C8F36B]">Multiple stories.</span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-white/12 bg-[#13151B]/90 p-4 backdrop-blur-xs transition-all duration-300">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#C8F36B]">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3" />
                  STORY {activeClip.index} / 04 ·{" "}
                  {activeClip.topic.toUpperCase()}
                </span>
                <span>{activeClip.duration}</span>
              </div>
              <p className="mt-1.5 text-lg font-bold text-[#F2F1ED]">
                {activeClip.title}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[#9A9CA2]">
                {activeClip.speaker} · 1080×1920 + Burned-in captions
              </p>
            </div>
          </div>
        </div>

        {/* Asymmetric Editorial Bento Grid */}
        <div className="mt-12 grid gap-5 lg:grid-cols-12 lg:grid-rows-2">
          {STORY_CLIPS.map((clip) => (
            <StoryCard
              key={clip.id}
              clip={clip}
              isActive={clip.id === activeClipId}
              onSelect={handleSelectClip}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
